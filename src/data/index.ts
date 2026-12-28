import balletRaw from './ballet.json';
import contemLibRaw from './contemporary-library.json';
import contemDicRaw from './contemporary-dictionary.json';
import {
  BalletCategory,
  BalletDataset,
  BalletEntry,
  ContemDictionaryDataset,
  ContemEntry,
  ContemLibraryDataset,
  ContemPath,
  MovementEntry,
  MovementPart,
} from '../types/content';

export const balletData = balletRaw as BalletDataset;
export const contemLibrary = contemLibRaw as ContemLibraryDataset;
export const contemDictionary = contemDicRaw as ContemDictionaryDataset;

export const balletById = new Map<string, BalletEntry>(
  balletData.entries.map((e) => [e.id, e]),
);

export const balletCategoryById = new Map<string, BalletCategory>(
  balletData.categories.map((c) => [c.id, c]),
);

export const contemEntryById = new Map<string, ContemEntry>(
  contemLibrary.entries.map((e) => [e.id, e]),
);

export const contemPathById = new Map<string, ContemPath>(
  contemLibrary.routes.map((r) => [r.id, r]),
);

export const contemMovementById = new Map<string, MovementEntry>(
  contemDictionary.entries.map((m) => [m.id, m]),
);

export const contemPartById = new Map<string, MovementPart>(
  contemDictionary.parts.map((p) => [p.id, p]),
);

export function resolveMovementImage(entry: MovementEntry): { full: string; thumb: string } {
  if (entry.image) {
    return { full: entry.image, thumb: entry.thumb || entry.image };
  }
  if (entry.seeEntry) {
    const ref = contemMovementById.get(entry.seeEntry);
    if (ref?.image) {
      return { full: ref.image, thumb: ref.thumb || ref.image };
    }
  }
  return { full: '', thumb: '' };
}
