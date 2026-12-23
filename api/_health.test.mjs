import test from "node:test";
import assert from "node:assert/strict";
import { getHealthStatus } from "./_health.mjs";

test("reports the API and provider configuration without claiming provider connectivity", async () => {
  const status = getHealthStatus("configured-key");
  assert.deepEqual(status, {
    status: "ok",
    provider: "Google Gemini",
    model: "gemini-3.8-flash",
    aiConfigured: true,
  });
});

test("reports a missing or blank provider key as not configured", () => {
  assert.equal(getHealthStatus(undefined).aiConfigured, false);
  assert.equal(getHealthStatus("").aiConfigured, false);
  assert.equal(getHealthStatus("   ").aiConfigured, false);
});

test("never exposes the provider key in the health response", () => {
  const status = getHealthStatus("secret-value");
  assert.equal(JSON.stringify(status).includes("secret-value"), false);
});
