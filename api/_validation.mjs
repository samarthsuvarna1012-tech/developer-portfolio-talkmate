const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024;
const ALLOWED_FILE_TYPES = new Set([
  "text/plain",
  "text/markdown",
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function hasExpectedFileSignature(mimeType, bytes) {
  switch (mimeType) {
    case "application/pdf":
      return bytes.subarray(0, 5).toString("ascii") === "%PDF-";
    case "image/jpeg":
      return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "image/png":
      return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "image/webp":
      return bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF"
        && bytes.subarray(8, 12).toString("ascii") === "WEBP";
    case "text/plain":
    case "text/markdown":
      try {
        new TextDecoder("utf-8", { fatal: true }).decode(bytes);
        return !bytes.includes(0);
      } catch {
        return false;
      }
    default:
      return false;
  }
}

export function isValidFileData(fileData) {
  if (!fileData || typeof fileData !== "object") return false;
  const { mimeType, data } = fileData;
  if (typeof mimeType !== "string" || !ALLOWED_FILE_TYPES.has(mimeType) || typeof data !== "string") return false;
  // Buffer's base64 decoder is permissive; require canonical, round-trippable input.
  if (data.length === 0 || data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return false;
  const decoded = Buffer.from(data, "base64");
  return decoded.toString("base64") === data && decoded.byteLength <= MAX_FILE_SIZE_BYTES
    && hasExpectedFileSignature(mimeType, decoded);
}

const MAX_CUSTOM_INSTRUCTIONS_LENGTH = 1_200;

export function isValidCustomInstructions(value) {
  return value === undefined || (
    typeof value === "string"
    && value.length <= MAX_CUSTOM_INSTRUCTIONS_LENGTH
    && !value.includes("\0")
  );
}
