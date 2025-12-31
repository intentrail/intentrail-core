import { describe, it, expect } from "vitest";
import { validateManifest, safeValidateManifest, IntentManifestSchema } from "./schema.js";
import { FIXTURE_INTENT, MINIMAL_INTENT, FULL_INTENT } from "./fixtures.js";

describe("IntentManifestSchema", () => {
  it("should validate fixture intent", () => {
    expect(() => validateManifest(FIXTURE_INTENT)).not.toThrow();
  });

  it("should validate minimal intent", () => {
    expect(() => validateManifest(MINIMAL_INTENT)).not.toThrow();
  });

  it("should validate full intent", () => {
    expect(() => validateManifest(FULL_INTENT)).not.toThrow();
  });

  it("should reject invalid version", () => {
    const invalid = { ...FIXTURE_INTENT, intent_version: "2.0" };
    expect(() => validateManifest(invalid)).toThrow();
  });

  it("should reject invalid UUID", () => {
    const invalid = { ...FIXTURE_INTENT, intent_id: "not-a-uuid" };
    expect(() => validateManifest(invalid)).toThrow();
  });

  it("should reject invalid date", () => {
    const invalid = { ...FIXTURE_INTENT, created_at: "not-a-date" };
    expect(() => validateManifest(invalid)).toThrow();
  });

  it("should reject invalid network", () => {
    const invalid = { ...FIXTURE_INTENT, network: "testnet" };
    expect(() => validateManifest(invalid)).toThrow();
  });

  it("should reject invalid action", () => {
    const invalid = { ...FIXTURE_INTENT, action: "unknown" };
    expect(() => validateManifest(invalid)).toThrow();
  });

  it("should reject invalid base58 pubkey", () => {
    const invalid = {
      ...FIXTURE_INTENT,
      actor: { wallet_pubkey: "invalid!@#$%" },
    };
    expect(() => validateManifest(invalid)).toThrow();
  });

  it("should reject non-numeric amount strings", () => {
    const invalid = {
      ...FIXTURE_INTENT,
      constraints: {
        ...FIXTURE_INTENT.constraints,
        max_spend: [{ mint: "So11111111111111111111111111111111111111112", amount: "abc" }],
      },
    };
    expect(() => validateManifest(invalid)).toThrow();
  });

  it("should reject negative blockhash TTL", () => {
    const invalid = {
      ...FIXTURE_INTENT,
      preconditions: {
        ...FIXTURE_INTENT.preconditions,
        blockhash_ttl_seconds: -1,
      },
    };
    expect(() => validateManifest(invalid)).toThrow();
  });

  it("should reject invalid URL in dapp", () => {
    const invalid = {
      ...FIXTURE_INTENT,
      metadata: {
        ...FIXTURE_INTENT.metadata,
        dapp: { name: "Test", url: "not-a-url" },
      },
    };
    expect(() => validateManifest(invalid)).toThrow();
  });
});

describe("safeValidateManifest", () => {
  it("should return success for valid manifest", () => {
    const result = safeValidateManifest(FIXTURE_INTENT);
    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.errors).toBeUndefined();
  });

  it("should return errors for invalid manifest", () => {
    const result = safeValidateManifest({ invalid: true });
    expect(result.success).toBe(false);
    expect(result.data).toBeUndefined();
    expect(result.errors).toBeDefined();
    expect(result.errors!.length).toBeGreaterThan(0);
  });

  it("should include path information in errors", () => {
    const invalid = { ...FIXTURE_INTENT, actor: { wallet_pubkey: "!!!" } };
    const result = safeValidateManifest(invalid);
    expect(result.success).toBe(false);
    expect(result.errors).toBeDefined();
    expect(result.errors!.some((e) => e.path.includes("actor"))).toBe(true);
  });
});

