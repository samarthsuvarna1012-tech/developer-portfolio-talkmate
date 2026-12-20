import test from "node:test";
import assert from "node:assert/strict";
import { isValidFileData } from "./_validation.mjs";

const encode = (value) => Buffer.from(value).toString("base64");

test("accepts supported UTF-8 text and Markdown", () => {
  assert.equal(isValidFileData({ mimeType: "text/plain", data: encode("Hello TalkMate") }), true);
  assert.equal(isValidFileData({ mimeType: "text/markdown", data: encode("# Notes\nSafe text") }), true);
});

test("accepts files with matching PDF and image signatures", () => {
  assert.equal(isValidFileData({ mimeType: "application/pdf", data: encode("%PDF-1.7\n") }), true);
  assert.equal(isValidFileData({ mimeType: "image/jpeg", data: encode(Buffer.from([0xff, 0xd8, 0xff, 0xd9])) }), true);
  assert.equal(isValidFileData({ mimeType: "image/png", data: encode(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) }), true);
  assert.equal(isValidFileData({ mimeType: "image/webp", data: encode("RIFFxxxxWEBP") }), true);
});

test("rejects spoofed MIME types and malformed base64", () => {
  assert.equal(isValidFileData({ mimeType: "image/png", data: encode("not a PNG") }), false);
  assert.equal(isValidFileData({ mimeType: "application/pdf", data: encode("not a PDF") }), false);
  assert.equal(isValidFileData({ mimeType: "text/plain", data: "!!!!" }), false);
  assert.equal(isValidFileData({ mimeType: "text/plain", data: "AAAA=" }), false);
  assert.equal(isValidFileData({ mimeType: "application/x-executable", data: encode("MZ") }), false);
});

test("rejects invalid UTF-8 and null bytes in text uploads", () => {
  assert.equal(isValidFileData({ mimeType: "text/plain", data: encode(Buffer.from([0xff, 0xfe])) }), false);
  assert.equal(isValidFileData({ mimeType: "text/plain", data: encode(Buffer.from([0x61, 0x00, 0x62])) }), false);
});

test("rejects files larger than the 3 MiB limit", () => {
  const oversized = Buffer.concat([Buffer.from("%PDF-1.7"), Buffer.alloc(3 * 1024 * 1024)]);
  assert.equal(isValidFileData({ mimeType: "application/pdf", data: encode(oversized) }), false);
});

import { isValidCustomInstructions } from "./_validation.mjs";

test("accepts omitted, empty, and bounded custom instructions", () => {
  assert.equal(isValidCustomInstructions(undefined), true);
  assert.equal(isValidCustomInstructions(""), true);
  assert.equal(isValidCustomInstructions("Use concise explanations."), true);
  assert.equal(isValidCustomInstructions("x".repeat(1_200)), true);
});

test("rejects malformed, oversized, and null-byte custom instructions", () => {
  assert.equal(isValidCustomInstructions(null), false);
  assert.equal(isValidCustomInstructions({ preference: "concise" }), false);
  assert.equal(isValidCustomInstructions("x".repeat(1_201)), false);
  assert.equal(isValidCustomInstructions("hello\\0world"), false);
});
