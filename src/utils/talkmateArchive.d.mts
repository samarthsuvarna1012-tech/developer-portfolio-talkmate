import type { ChatSession } from '../types';

export function parseTalkMateArchive(
  rawJson: string,
  validPersonaIds: string[],
  fallbackPersonaId: string,
): ChatSession[];
