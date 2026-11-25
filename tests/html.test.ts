import { describe, expect, it } from 'vitest';

import { displayTags, editionKeyFromTags, groupEditions } from '@/lib/article';
import { decodeEntities, htmlToBlocks } from '@/lib/html';
import type { Article } from '@/api/types';

describe('htmlToBlocks', () => {
  it('converts CMS HTML into native blocks', () => {
    const blocks = htmlToBlocks(
      '<p>La Côte d&rsquo;Ivoire envisage <strong>un durcissement</strong>.</p>\n<h2>Enjeux</h2><ul><li>TVA</li><li>Redevance</li></ul><blockquote>Citation</blockquote>',
    );
    expect(blocks).toEqual([
      { type: 'paragraph', text: 'La Côte d’Ivoire envisage un durcissement.' },
      { type: 'heading', text: 'Enjeux' },
      { type: 'list', ordered: false, items: ['TVA', 'Redevance'] },
      { type: 'quote', text: 'Citation' },
    ]);
  });

  it('drops scripts and keeps plain text articles working', () => {
    expect(htmlToBlocks('<p>A</p><script>alert(1)</script>')).toEqual([{ type: 'paragraph', text: 'A' }]);
    expect(htmlToBlocks('Premier.\n\nSecond.')).toEqual([
      { type: 'paragraph', text: 'Premier.' },
      { type: 'paragraph', text: 'Second.' },
    ]);
  });

  it('decodes numeric and named entities', () => {
    expect(decodeEntities('6&nbsp;% &#8364; &#x2019; &amp;')).toBe('6 % € ’ &');
  });
});

describe('editions from newsroom tags', () => {
  it('reads both tag formats used in production', () => {
    expect(editionKeyFromTags('Côte d’Ivoire, Édition du 25 novembre 2026')).toBe('2026-11-25');
    expect(editionKeyFromTags('edition-2026-10-28-dix-actualites, Maroc')).toBe('2026-10-28');
    expect(editionKeyFromTags('Édition du 1er février 2027')).toBe('2027-02-01');
    expect(editionKeyFromTags('Sénégal, pétrole')).toBeNull();
  });

  it('uses the tag even when the article was published the evening before', () => {
    const a: Article = {
      id: 1, categoryId: 9, featured: false, published: true, language: 'fr',
      tags: 'RDC, Édition du 25 novembre 2026',
      publishedAt: '2026-11-24T22:04:04.362Z', createdAt: '2026-11-24T22:04:04.362Z', updatedAt: '2026-11-24T22:04:04.362Z',
    };
    expect(groupEditions([a])[0].key).toBe('2026-11-25');
  });

  it('hides internal edition tags from readers', () => {
    expect(displayTags('RDC, Édition du 25 novembre 2026, edition-2026-10-28-dix-actualites:rdc-cobalt, cobalt')).toEqual(['RDC', 'cobalt']);
  });
});

describe('figures', () => {
  it('extracts images with captions and keeps them out of paragraph text', () => {
    const blocks = htmlToBlocks('<p>Texte.</p>\n<figure><img src="/manus-storage/a.jpg" alt="x"><figcaption>Légende</figcaption></figure><h2>Titre</h2>');
    expect(blocks).toEqual([
      { type: 'paragraph', text: 'Texte.' },
      { type: 'image', src: '/manus-storage/a.jpg', caption: 'Légende' },
      { type: 'heading', text: 'Titre' },
    ]);
  });
});
