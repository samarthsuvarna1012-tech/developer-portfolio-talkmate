import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTalkMateArchive } from '../src/utils/talkmateArchive.mjs';

const personas = ['tech-mentor', 'friendly-companion'];

test('imports a TalkMate archive and retains attachment metadata without binary content', () => {
  const archive = {
    formatVersion: 1,
    sessions: [{
      id: 'old-session',
      title: 'Debugging Help',
      personaId: 'tech-mentor',
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:05:00.000Z',
      messages: [{
        id: 'old-message',
        role: 'user',
        content: 'Please inspect this file.',
        timestamp: '10:00',
        attachment: {
          name: 'notes.pdf',
          mimeType: 'application/pdf',
          contentsIncluded: false,
          data: 'must-never-be-imported',
        },
      }],
    }],
  };

  const [session] = parseTalkMateArchive(JSON.stringify(archive), personas, personas[0]);

  assert.equal(session.title, 'Debugging Help');
  assert.equal(session.personaId, 'tech-mentor');
  assert.equal(session.messages[0].fileData.name, 'notes.pdf');
  assert.equal(session.messages[0].fileData.data, '');
  assert.notEqual(session.id, 'old-session');
});

test('supports the earlier single-conversation JSON array format', () => {
  const messages = [
    { id: '1', role: 'user', content: 'Hello', timestamp: '10:00' },
    { id: '2', role: 'assistant', content: 'Hi!', timestamp: '10:01' },
  ];
  const [session] = parseTalkMateArchive(JSON.stringify(messages), personas, personas[0]);

  assert.equal(session.title, 'Imported Conversation');
  assert.equal(session.messages.length, 2);
  assert.equal(session.messages[1].role, 'assistant');
});

test('imports legacy attachment metadata but strips embedded base64 contents', () => {
  const messages = [{
    id: 'old',
    role: 'user',
    content: 'Review this image.',
    timestamp: '10:00',
    fileData: {
      name: 'screenshot.png',
      mimeType: 'image/png',
      data: 'large-base64-payload-that-must-not-be-restored',
    },
  }];

  const [session] = parseTalkMateArchive(JSON.stringify(messages), personas, personas[0]);
  assert.equal(session.messages[0].fileData.name, 'screenshot.png');
  assert.equal(session.messages[0].fileData.mimeType, 'image/png');
  assert.equal(session.messages[0].fileData.data, '');
});

test('uses the default persona when an archive references an unknown persona', () => {
  const archive = { sessions: [{ title: 'Old', personaId: 'removed-persona', messages: [] }] };
  const [session] = parseTalkMateArchive(JSON.stringify(archive), personas, 'friendly-companion');
  assert.equal(session.personaId, 'friendly-companion');
});

test('rejects invalid JSON and malformed messages', () => {
  assert.throws(() => parseTalkMateArchive('{broken', personas, personas[0]), /valid JSON/);
  assert.throws(() => parseTalkMateArchive(JSON.stringify({ sessions: [{ messages: [{ role: 'system', content: 'bad' }] }] }), personas, personas[0]), /invalid message/);
});

test('rejects oversized and empty archives', () => {
  assert.throws(() => parseTalkMateArchive('', personas, personas[0]), /empty/);
  assert.throws(() => parseTalkMateArchive(' '.repeat(5 * 1024 * 1024 + 1), personas, personas[0]), /5 MB/);
});
