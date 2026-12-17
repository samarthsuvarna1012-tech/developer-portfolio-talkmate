import type { IncomingHttpHeaders } from "node:http";

export type ApiRequest = { method?: string; body?: unknown; headers: IncomingHttpHeaders; socket?: { remoteAddress?: string } };
export type ApiResponse = {
  status: (statusCode: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
  write: (chunk: string) => void;
  end: () => void;
  on?: (event: "close", listener: () => void) => void;
  writableEnded?: boolean;
  headersSent?: boolean;
};

export function getClientIp(request: ApiRequest): string {
  const forwardedFor = request.headers["x-forwarded-for"];
  if (Array.isArray(forwardedFor)) return forwardedFor[0] ?? "unknown";
  if (typeof forwardedFor === "string") return forwardedFor.split(",")[0]?.trim() || "unknown";
  return request.socket?.remoteAddress || "unknown";
}

export function isRateLimited(history: Map<string, number[]>, ip: string, windowMs: number, maxRequests: number): boolean {
  const now = Date.now();
  const existing = history.get(ip);

  // Bound memory without evicting active buckets, which would let an attacker
  // reset another visitor's rate limit by cycling through spoofed identities.
  if (!existing && history.size >= 10_000) {
    for (const [key, timestamps] of history) {
      const recentTimestamps = timestamps.filter((timestamp) => now - timestamp < windowMs);
      if (recentTimestamps.length === 0) history.delete(key);
      else if (recentTimestamps.length !== timestamps.length) history.set(key, recentTimestamps);
    }
    // Fail closed for new identities while the map is at capacity.
    if (history.size >= 10_000) return true;
  }

  const recent = (existing ?? []).filter((timestamp) => now - timestamp < windowMs);
  if (recent.length >= maxRequests) {
    history.set(ip, recent);
    return true;
  }
  recent.push(now);
  history.set(ip, recent);
  return false;
}

export function methodNotAllowed(response: ApiResponse): void {
  response.setHeader("Allow", "POST");
  response.status(405).json({ error: "Method not allowed." });
}
