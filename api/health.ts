import type { ApiRequest, ApiResponse } from "./_shared";
import { getHealthStatus } from "./_health.mjs";

export default function handler(request: ApiRequest, response: ApiResponse): void {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    response.status(405).json({ error: "Method not allowed." });
    return;
  }
  response.status(200).json(getHealthStatus(process.env.GEMINI_API_KEY));
}
