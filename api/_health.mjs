/**
 * Reports server reachability and local configuration only.
 * It deliberately does not make a billable provider request or claim provider availability.
 */
export function getHealthStatus(apiKey) {
  return {
    status: "ok",
    provider: "Google Gemini",
    model: "gemini-3.8-flash",
    aiConfigured: typeof apiKey === "string" && apiKey.trim().length > 0,
  };
}
