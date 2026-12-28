export type Lang = 'en' | 'fa';

/* ================= BALLET TYPES ================= */

export interface BalletImage {
  src: string;
  width: number;
  height: number;
}

export interface BalletNameLine {
  lang: string;
  values: string[];
}

export interface BalletLine {
  text: string;
  evidenceMark: string;
  citation: string;
  fallback: boolean;
}

export interface BalletVariant {
  scopeName: string;
  scopeKind: string;
  form: string;
  nameInScope: string;
  historical: boolean;
  lines: BalletLine[];
}

export interface BalletFigure {
  number: number;
  label: string;
  caption: string;
  technicalNote: string;
  schoolNote: string;
  scopeName: string;
  footnote: string;
  image: BalletImage;
}

export interface BalletRelated {
  id: string;
  name: string;
  categoryName: string;
  type: string;
}

export interface BalletEntryLocale {
  name: string;
  canonicalName: string;
  gloss: string;
  categoryName: string;
  subcategory: string;
  layerName: string;
  layerBasis: string;
  shortDefinition: string;
  names: BalletNameLine[];
  definition: BalletLine[];
  execution: BalletLine[];
  teaching: BalletLine[];
  schoolSummary: BalletLine[];
  variants: BalletVariant[];
  historical: BalletLine[];
  figures: BalletFigure[];
  related: BalletRelated[];
  bookMarkdown: string;
}

export interface BalletEntry {
  id: string;
  bookOrder: number;
  categoryId: string;
  figureCount: number;
  variantCount: number;
  thumbnail: BalletImage | null;
  searchTerms: string[];
  en: BalletEntryLocale;
  fa: BalletEntryLocale;
}

export interface BalletCategory {
  id: string;
  name: { en: string; fa: string };
  count: number;
}

export interface BalletDataset {
  releaseId: string;
  categories: BalletCategory[];
  entries: BalletEntry[];
}

/* ================= CONTEMPORARY TYPES ================= */

export interface TextPart {
  text: string;
  bold?: boolean;
  italic?: boolean;
  link?: string;
}

export interface ContentBlock {
  kind: string;
  id?: string;
  parts: TextPart[];
}

export interface ContemEntryLocale {
  title: string;
  shortTitle: string;
  description: string;
  minutes: number;
  blocks: ContentBlock[];
}

export interface ContemEntry {
  id: string;
  kind: 'chapter' | 'artist' | 'practice' | 'term' | 'reference';
  related: string[];
  fa: ContemEntryLocale;
  en: ContemEntryLocale;
}

export interface ContemPathLocale {
  title: string;
  subtitle: string;
  description: string;
  tag: string;
  origin: string;
}

export interface ContemPath {
  id: string;
  icon: string;
  entries: string[];
  fa: ContemPathLocale;
  en: ContemPathLocale;
}

export interface ContemGlossary {
  id: string;
  aliases: string[];
  meaningFa: string;
}

export interface ContemLibraryDataset {
  entries: ContemEntry[];
  routes: ContemPath[];
  glossary: ContemGlossary[];
}

export interface MovementTerm {
  term: string;
  en: string;
  meaning: string;
}

export interface MovementLocale {
  title: string;
  original?: string;
  context?: string;
  imageKey?: string;
  caption?: string;
  seeAlso?: string;
  blocks: ContentBlock[];
  terms?: MovementTerm[];
}

export interface MovementEntry {
  id: string;
  part: string;
  number: number;
  image: string;
  thumb: string;
  seeEntry: string;
  fa: MovementLocale;
  en: MovementLocale;
}

export interface MovementPartLocale {
  title: string;
  short: string;
  intro: ContentBlock[];
}

export interface MovementPart {
  id: string;
  fa: MovementPartLocale;
  en: MovementPartLocale;
}

export interface ContemDictionaryDataset {
  parts: MovementPart[];
  entries: MovementEntry[];
}
