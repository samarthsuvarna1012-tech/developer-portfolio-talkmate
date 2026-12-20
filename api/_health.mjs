export interface HealthStatus {
  status: "ok";
  provider: "Google Gemini";
  model: "gemini-3.8-flash";
  aiConfigured: boolean;
}

/**
 * Reports server reachability and local configuration only.
 * It deliberately does not make a billable provider request or claim provider availability.
 */
export function getHealthStatus(apiKey: string | undefined): HealthStatus {
  return {
    status: "ok",
    provider: "Google Gemini",
    model: "gemini-3.8-flash",
    aiConfigured: typeof apiKey === "string" && apiKey.trim().length > 0,
  };
}
