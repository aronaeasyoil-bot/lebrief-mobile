/**
 * Minimal, dependency-free conversion of the article HTML stored by the CMS
 * (<p>, <h2>, <h3>, <ul>/<ol>/<li>, <blockquote>, <br>, inline tags) into
 * blocks rendered with native text components. Plain text (older articles)
 * is split into paragraphs on blank lines.
 */
export type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'image'; src: string; caption?: string };

const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“',
  laquo: '«', raquo: '»', hellip: '…', ndash: '–', mdash: '—', euro: '€', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç',
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[code.toLowerCase()] ?? m;
  });
}

function inlineText(html: string): string {
  return decodeEntities(
    html
      .replace(/<figure\b[\s\S]*?<\/figure>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/[ \t\r\f\v]+/g, ' ')
      .replace(/ *\n */g, '\n'),
  ).trim();
}

export function looksLikeHtml(s: string): boolean {
  return /<\/?(p|h[1-6]|ul|ol|li|br|div|blockquote|strong|em)\b/i.test(s);
}

export function htmlToBlocks(input: string): Block[] {
  if (!input?.trim()) return [];
  if (!looksLikeHtml(input)) {
    return input
      .replace(/\r\n/g, '\n')
      .split(/\n{2,}/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((text) => ({ type: 'paragraph' as const, text }));
  }
  const html = input.replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, '');
  const blocks: Block[] = [];
  const re = /<(h[1-6]|p|blockquote|ul|ol|div|figure)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let last = 0;
  let m: RegExpExecArray | null;
  const pushLoose = (chunk: string) => {
    const t = inlineText(chunk);
    if (t) blocks.push({ type: 'paragraph', text: t });
  };
  while ((m = re.exec(html))) {
    pushLoose(html.slice(last, m.index));
    last = re.lastIndex;
    const tag = m[1].toLowerCase();
    const inner = m[2];
    if (tag === 'figure') {
      const src = /<img\b[^>]*\bsrc=["']([^"']+)["']/i.exec(inner)?.[1];
      const caption = /<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i.exec(inner)?.[1];
      if (src) blocks.push({ type: 'image', src: decodeEntities(src), caption: caption ? inlineText(caption) : undefined });
      continue;
    }
    if (tag === 'ul' || tag === 'ol') {
      const items = [...inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((x) => inlineText(x[1])).filter(Boolean);
      if (items.length) blocks.push({ type: 'list', ordered: tag === 'ol', items });
    } else {
      const text = inlineText(inner);
      if (!text) continue;
      if (tag.startsWith('h')) blocks.push({ type: 'heading', text });
      else if (tag === 'blockquote') blocks.push({ type: 'quote', text });
      else blocks.push({ type: 'paragraph', text });
    }
  }
  pushLoose(html.slice(last));
  return blocks;
}

export function blocksToPlainText(blocks: Block[]): string {
  return blocks
    .map((b) => (b.type === 'list' ? b.items.join(' ') : b.type === 'image' ? '' : b.text))
    .join('\n');
}
