/**
 * Validates and restores TalkMate JSON archives.
 * Binary attachment contents are never imported; only safe display metadata is retained.
 */

/**
 * @typedef {{ id: string, role: 'user' | 'assistant', content: string, timestamp: string, fileData?: { name: string, mimeType: string, data: string } }} ArchiveMessage
 * @typedef {{ id: string, title: string, personaId: string, createdAt: string, updatedAt: string, messages: ArchiveMessage[] }} ArchiveSession
 */

const MAX_ARCHIVE_BYTES = 5 * 1024 * 1024;
const MAX_SESSIONS = 100;
const MAX_MESSAGES_PER_SESSION = 500;
const MAX_MESSAGE_LENGTH = 20_000;
const ALLOWED_ATTACHMENT_TYPES = new Set([
  'text/plain',
  'text/markdown',
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

function safeText(value, maxLength, fallback = '') {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : fallback;
}

function safeTimestamp(value, fallback) {
  if (typeof value !== 'string' || value.length > 64 || Number.isNaN(Date.parse(value))) return fallback;
  return value;
}

function createId(prefix, sessionIndex, messageIndex = '') {
  const random = Math.random().toString(36).slice(2, 10);
  return `imported-${prefix}-${Date.now()}-${sessionIndex}-${messageIndex}-${random}`;
}

/**
 * @param {string} rawJson
 * @param {string[]} validPersonaIds
 * @param {string} fallbackPersonaId
 * @returns {ArchiveSession[]}
 */
export function parseTalkMateArchive(rawJson, validPersonaIds, fallbackPersonaId) {
  if (typeof rawJson !== 'string' || rawJson.length === 0) {
    throw new Error('The selected file is empty.');
  }
  if (rawJson.length > MAX_ARCHIVE_BYTES) {
    throw new Error('The archive is larger than the 5 MB import limit.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('This file is not valid JSON.');
  }

  const rawSessions = Array.isArray(parsed) ? [{ title: 'Imported Conversation', messages: parsed }] : parsed?.sessions;
  if (!Array.isArray(rawSessions) || rawSessions.length === 0) {
    throw new Error('No TalkMate conversations were found in this archive.');
  }
  if (rawSessions.length > MAX_SESSIONS) {
    throw new Error(`An archive can contain at most ${MAX_SESSIONS} conversations.`);
  }

  const now = new Date().toISOString();
  return rawSessions.map((rawSession, sessionIndex) => {
    if (!rawSession || typeof rawSession !== 'object' || !Array.isArray(rawSession.messages)) {
      throw new Error(`Conversation ${sessionIndex + 1} has an invalid format.`);
    }
    if (rawSession.messages.length > MAX_MESSAGES_PER_SESSION) {
      throw new Error(`Conversation ${sessionIndex + 1} contains too many messages.`);
    }

    const messages = rawSession.messages.map((rawMessage, messageIndex) => {
      if (!rawMessage || typeof rawMessage !== 'object'
        || !['user', 'assistant'].includes(rawMessage.role)
        || typeof rawMessage.content !== 'string'
        || rawMessage.content.length > MAX_MESSAGE_LENGTH) {
        throw new Error(`Conversation ${sessionIndex + 1} contains an invalid message.`);
      }

      /** @type {ArchiveMessage} */
      const message = {
        id: createId('message', sessionIndex, messageIndex),
        role: rawMessage.role,
        content: rawMessage.content,
        timestamp: safeTimestamp(rawMessage.timestamp, now),
      };

      // Accept metadata from both the archive export and the legacy raw-message export.
      // Never copy `data`, even if an older export embedded base64 bytes.
      const attachment = rawMessage.attachment ?? rawMessage.fileData;
      if (attachment && typeof attachment === 'object') {
        const name = safeText(attachment.name, 180);
        const mimeType = safeText(attachment.mimeType, 100);
        if (name && ALLOWED_ATTACHMENT_TYPES.has(mimeType)) {
          message.fileData = { name, mimeType, data: '' };
        }
      }
      return message;
    });

    const rawPersonaId = safeText(rawSession.personaId, 80, fallbackPersonaId);
    return {
      id: createId('session', sessionIndex),
      title: safeText(rawSession.title, 100, 'Imported Conversation') || 'Imported Conversation',
      personaId: validPersonaIds.includes(rawPersonaId) ? rawPersonaId : fallbackPersonaId,
      createdAt: safeTimestamp(rawSession.createdAt, now),
      updatedAt: safeTimestamp(rawSession.updatedAt, now),
      messages,
    };
  });
}
