import type { Article } from '@/api/types';
import { localized, parseTags } from './article';

/**
 * The website does not store a "country" field on articles. Countries are
 * detected from tags, then from the title, so filters work with existing
 * content. When a dedicated field is added to the CMS, read it here first.
 */
export interface Country {
  code: string;
  name: string;
  region: Region;
  aliases: string[];
}

export type Region =
  | "Afrique de l'Ouest"
  | 'Afrique centrale'
  | "Afrique de l'Est"
  | 'Afrique australe'
  | 'Afrique du Nord'
  | 'Moyen-Orient'
  | 'International';

export const REGIONS: Region[] = [
  "Afrique de l'Ouest",
  'Afrique centrale',
  "Afrique de l'Est",
  'Afrique australe',
  'Afrique du Nord',
  'Moyen-Orient',
];

const c = (code: string, name: string, region: Region, aliases: string[] = []): Country => ({
  code,
  name,
  region,
  aliases: [name, ...aliases],
});

export const COUNTRIES: Country[] = [
  c('SN', 'Sénégal', "Afrique de l'Ouest", ['Senegal', 'sénégalais', 'Dakar']),
  c('CI', "Côte d'Ivoire", "Afrique de l'Ouest", ['Cote d’Ivoire', "Cote d'Ivoire", 'Ivory Coast', 'ivoirien', 'Abidjan']),
  c('NG', 'Nigeria', "Afrique de l'Ouest", ['Nigéria', 'nigérian', 'nigerian', 'Lagos', 'Abuja']),
  c('GH', 'Ghana', "Afrique de l'Ouest", ['ghanéen']),
  c('ML', 'Mali', "Afrique de l'Ouest", ['malien', 'Bamako']),
  c('BF', 'Burkina Faso', "Afrique de l'Ouest", ['burkinabè']),
  c('NE', 'Niger', "Afrique de l'Ouest", ['nigérien', 'Niamey']),
  c('GN', 'Guinée', "Afrique de l'Ouest", ['Guinea', 'guinéen', 'Conakry', 'Simandou']),
  c('MR', 'Mauritanie', "Afrique de l'Ouest", ['Mauritania', 'mauritanien', 'Nouakchott']),
  c('BJ', 'Bénin', "Afrique de l'Ouest", ['Benin', 'béninois', 'Cotonou']),
  c('TG', 'Togo', "Afrique de l'Ouest", ['togolais', 'Lomé']),
  c('LR', 'Liberia', "Afrique de l'Ouest"),
  c('SL', 'Sierra Leone', "Afrique de l'Ouest"),
  c('GM', 'Gambie', "Afrique de l'Ouest", ['Gambia']),
  c('CM', 'Cameroun', 'Afrique centrale', ['Cameroon', 'camerounais', 'Douala', 'Yaoundé']),
  c('GA', 'Gabon', 'Afrique centrale', ['gabonais', 'Libreville']),
  c('CG', 'Congo', 'Afrique centrale', ['Congo-Brazzaville', 'Brazzaville']),
  c('CD', 'RD Congo', 'Afrique centrale', ['RDC', 'DRC', 'République démocratique du Congo', 'Kinshasa', 'Katanga']),
  c('TD', 'Tchad', 'Afrique centrale', ['Chad', 'tchadien', "N'Djamena"]),
  c('GQ', 'Guinée équatoriale', 'Afrique centrale', ['Equatorial Guinea', 'Malabo']),
  c('CF', 'Centrafrique', 'Afrique centrale', ['Central African Republic']),
  c('AO', 'Angola', 'Afrique australe', ['angolais', 'Luanda', 'Sonangol']),
  c('ZA', 'Afrique du Sud', 'Afrique australe', ['South Africa', 'sud-africain', 'Johannesburg', 'Eskom']),
  c('MZ', 'Mozambique', 'Afrique australe', ['mozambicain', 'Maputo']),
  c('NA', 'Namibie', 'Afrique australe', ['Namibia', 'namibien']),
  c('BW', 'Botswana', 'Afrique australe'),
  c('ZM', 'Zambie', 'Afrique australe', ['Zambia', 'zambien']),
  c('ZW', 'Zimbabwe', 'Afrique australe'),
  c('MG', 'Madagascar', 'Afrique australe', ['malgache']),
  c('KE', 'Kenya', "Afrique de l'Est", ['kényan', 'Nairobi']),
  c('TZ', 'Tanzanie', "Afrique de l'Est", ['Tanzania', 'tanzanien']),
  c('UG', 'Ouganda', "Afrique de l'Est", ['Uganda', 'ougandais']),
  c('ET', 'Éthiopie', "Afrique de l'Est", ['Ethiopia', 'Ethiopie', 'éthiopien']),
  c('RW', 'Rwanda', "Afrique de l'Est", ['rwandais']),
  c('SS', 'Soudan du Sud', "Afrique de l'Est", ['South Sudan']),
  c('SD', 'Soudan', "Afrique de l'Est", ['Sudan']),
  c('DJ', 'Djibouti', "Afrique de l'Est"),
  c('MA', 'Maroc', 'Afrique du Nord', ['Morocco', 'marocain', 'Rabat', 'Casablanca', 'OCP']),
  c('DZ', 'Algérie', 'Afrique du Nord', ['Algeria', 'Algerie', 'algérien', 'Sonatrach', 'Alger']),
  c('TN', 'Tunisie', 'Afrique du Nord', ['Tunisia', 'tunisien']),
  c('LY', 'Libye', 'Afrique du Nord', ['Libya', 'libyen']),
  c('EG', 'Égypte', 'Afrique du Nord', ['Egypt', 'Egypte', 'égyptien', 'Le Caire']),
  c('AE', 'Émirats arabes unis', 'Moyen-Orient', ['UAE', 'EAU', 'Emirats', 'Dubaï', 'Dubai', 'Abu Dhabi', 'ADNOC']),
  c('SA', 'Arabie saoudite', 'Moyen-Orient', ['Saudi Arabia', 'saoudien', 'Aramco', 'Riyad']),
  c('QA', 'Qatar', 'Moyen-Orient', ['qatari', 'Doha']),
  c('OM', 'Oman', 'Moyen-Orient', ['omanais']),
  c('KW', 'Koweït', 'Moyen-Orient', ['Kuwait', 'Koweit']),
  c('IQ', 'Irak', 'Moyen-Orient', ['Iraq', 'irakien']),
  c('IR', 'Iran', 'Moyen-Orient', ['iranien']),
];

function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, "'")
    .toLowerCase();
}

const matchers = COUNTRIES.map((country) => ({
  country,
  patterns: country.aliases.map(
    (a) => new RegExp(`(^|[^a-z])${normalize(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`),
  ),
}));

const cache = new Map<number, Country[]>();

export function detectCountries(article: Article): Country[] {
  const hit = cache.get(article.id);
  if (hit) return hit;
  const fromTags = normalize(parseTags(article.tags).join(' | '));
  const fromTitle = normalize(`${localized(article, 'title')} ${localized(article, 'excerpt')}`);
  const found: Country[] = [];
  for (const { country, patterns } of matchers) {
    if (patterns.some((p) => p.test(fromTags) || p.test(fromTitle))) found.push(country);
  }
  // "Niger" also matches inside "Nigeria" only with word boundaries, which the regex handles;
  // but "Guinée" would match "Guinée équatoriale": keep the more specific one.
  const result = found.filter(
    (cn) => !(cn.code === 'GN' && found.some((o) => o.code === 'GQ')) && !(cn.code === 'CG' && found.some((o) => o.code === 'CD')),
  );
  cache.set(article.id, result);
  return result;
}

export function primaryCountry(article: Article): Country | undefined {
  return detectCountries(article)[0];
}
