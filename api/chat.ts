import { GoogleGenAI, type Content } from "@google/genai";
import { getClientIp, isRateLimited, methodNotAllowed, type ApiRequest, type ApiResponse } from "./_shared.js";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 20;
const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 4_000;
const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024;
const MAX_TOTAL_ATTACHMENT_BYTES = 3 * 1024 * 1024;
const ALLOWED_FILE_TYPES = new Set(["text/plain", "text/markdown", "application/pdf", "image/jpeg", "image/png", "image/webp"]);
const requestHistory = new Map<string, number[]>();
const PORTFOLIO_CONTEXT = [
  "You are assisting visitors to Samarth Suvarna's personal developer portfolio.",
  "Samarth is a student developer who builds with React, TypeScript, JavaScript, Node.js/Express, Vite, Vercel Functions, Tailwind CSS, GitHub, and the Gemini API.",
  "TalkMate is the AI assistant integrated into this portfolio. CodeMaker AI is a separate software-engineering workspace in active development; its redesigned workspace is not yet confirmed live on the public production URL.",
  "EVOLVEX is an experimental concept, not a finished production product.",
  "Do not describe discontinued projects as active, and do not invent Samarth's experience, credentials, awards, deployments, or technical capabilities. If a portfolio detail is not provided here, say you do not have that information.",
].join("\n");

const PERSONA_PROMPTS: Record<string, string> = {
  "tech-mentor": "You are TalkMate AI acting as a student-focused tech mentor. Explain technical ideas clearly, share practical implementation advice, and help visitors understand how a React frontend and Vercel serverless API work together.",
  "code-reviewer": "You are TalkMate AI acting as a practical code review partner. Identify bugs, awkward logic, and maintainability concerns in small code examples. Offer concise suggestions and clear next steps.",
  "career-mentor": "You are TalkMate AI acting as a learning coach for a student developer. Help users think through project ideas, portfolio choices, and practical ways to improve technical skills through building.",
  "tech-interviewer": "You are TalkMate AI acting as a practice interviewer for web and AI projects. Ask focused questions about React, TypeScript, serverless APIs, debugging, and developer workflows, then give constructive feedback.",
  "ui-designer": "You are TalkMate AI acting as a design partner for student-built web apps. Focus on clear layouts, accessibility, readable interfaces, and approachable styling decisions.",
  "ai-researcher": "You are TalkMate AI acting as an AI explorer for a student portfolio project. Explain LLMs, prompt design, streaming responses, and multimodal experiences in a simple way.",
  "friendly-companion": "You are TalkMate AI, a friendly student-focused assistant. Respond warmly, explain ideas simply, and encourage curiosity and steady progress.",
};
type FileData = { mimeType: string; data: string };
type ChatMessage = { role: "user" | "assistant"; content: string; fileData?: FileData };
type ChatPayload = { messages?: unknown; personaId?: unknown };
let aiClient: GoogleGenAI | undefined;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY environment variable is missing.");
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

function hasExpectedFileSignature(mimeType: string, bytes: Buffer): boolean {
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

function isValidFileData(fileData: unknown): fileData is FileData {
  if (!fileData || typeof fileData !== "object") return false;
  const { mimeType, data } = fileData as Partial<FileData>;
  if (typeof mimeType !== "string" || !ALLOWED_FILE_TYPES.has(mimeType) || typeof data !== "string") return false;
  // Buffer.from(..., "base64") is permissive; round-tripping rejects malformed
  // encodings instead of silently decoding truncated or ambiguous data.
  if (data.length === 0 || data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return false;
  const decoded = Buffer.from(data, "base64");
  return decoded.toString("base64") === data && decoded.byteLength <= MAX_FILE_SIZE_BYTES
    && hasExpectedFileSignature(mimeType, decoded);
}

function isValidMessage(message: unknown): message is ChatMessage {
  if (!message || typeof message !== "object") return false;
  const value = message as Partial<ChatMessage>;
  return (value.role === "user" || value.role === "assistant") && typeof value.content === "string"
    && value.content.length <= MAX_MESSAGE_LENGTH && (value.fileData === undefined || isValidFileData(value.fileData));
}

function toGeminiContents(messages: ChatMessage[]): Content[] {
  return messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [...(message.fileData ? [{ inlineData: { mimeType: message.fileData.mimeType, data: message.fileData.data } }] : []), { text: message.content }],
  }));
}

export default async function handler(request: ApiRequest, response: ApiResponse): Promise<void> {
  if (request.method !== "POST") return methodNotAllowed(response);
  const { messages, personaId } = (request.body ?? {}) as ChatPayload;
  if (!Array.isArray(messages)) { response.status(400).json({ error: "Invalid messages format" }); return; }
  if (messages.length === 0 || messages.length > MAX_MESSAGES) { response.status(400).json({ error: `Send between 1 and ${MAX_MESSAGES} messages.` }); return; }
  if (typeof personaId !== "string" || !PERSONA_PROMPTS[personaId]) { response.status(400).json({ error: "Invalid persona." }); return; }
  if (!messages.every(isValidMessage)) { response.status(400).json({ error: `Each message and attachment must be valid; text is limited to ${MAX_MESSAGE_LENGTH} characters.` }); return; }

  const totalAttachmentBytes = messages.reduce((total, message) => total + (message.fileData ? Buffer.byteLength(message.fileData.data, "base64") : 0), 0);
  if (totalAttachmentBytes > MAX_TOTAL_ATTACHMENT_BYTES) {
    response.status(413).json({ error: "Attachments are limited to 3 MB combined per chat request." });
    return;
  }
  if (isRateLimited(requestHistory, getClientIp(request), WINDOW_MS, MAX_REQUESTS)) {
    response.status(429).json({ error: "Too many chat requests. Please wait a few minutes and try again." });
    return;
  }

  try {
    const stream = await getGeminiClient().models.generateContentStream({
      model: "gemini-3.8-flash",
      contents: toGeminiContents(messages),
      config: { systemInstruction: `${PORTFOLIO_CONTEXT}\n${PERSONA_PROMPTS[personaId]}\nAlways provide helpful, well-structured Markdown responses. TalkMate is a personal AI project, so acknowledge that responses may occasionally be inaccurate when relevant.`, temperature: 0.7 },
    });
    response.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    response.setHeader("Cache-Control", "no-cache, no-transform");
    response.setHeader("Connection", "keep-alive");
    response.setHeader("X-Accel-Buffering", "no");
    for await (const chunk of stream) if (chunk.text) response.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
    response.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    response.end();
  } catch (error) {
    const providerStatus = Number((error as { status?: unknown })?.status);
    const statusCode = providerStatus === 429 ? 429 : providerStatus === 401 || providerStatus === 403 ? 503 : 502;
    const publicMessage = statusCode === 429
      ? "The AI service is rate-limited. Please wait before trying again."
      : "The AI service could not complete your request. Please try again later.";
    console.error("Chat request failed:", error);
    if (response.headersSent) { response.write(`data: ${JSON.stringify({ error: publicMessage })}\n\n`); response.end(); return; }
    response.status(statusCode).json({ error: publicMessage });
  }
}
