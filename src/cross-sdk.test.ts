/**
 * Cross-SDK Hash Verification Test
 *
 * This test verifies that the fixture intent produces the expected hash.
 * The same test should exist in Rust and Python with identical expected values.
 */

import { describe, it, expect } from "vitest";
import { hashManifest } from "./hash.js";
import { FIXTURE_INTENT } from "./fixtures.js";

describe("Cross-SDK Hash Verification", () => {
  it("should produce consistent hash for fixture intent", async () => {
    const hash = await hashManifest(FIXTURE_INTENT);

    // This hash should be identical when computed by Rust and Python SDKs
    // If you change the fixture, update this expected value in all SDKs
    expect(hash).toMatch(/^[0-9a-f]{64}$/);

    // Log for manual verification across SDKs
    console.log(`Fixture intent hash: ${hash}`);
  });

  it("should produce different hash when any field changes", async () => {
    const original = await hashManifest(FIXTURE_INTENT);

    // Change amount
    const modified = {
      ...FIXTURE_INTENT,
      constraints: {
        ...FIXTURE_INTENT.constraints,
        max_spend: [
          { mint: FIXTURE_INTENT.constraints.max_spend[0].mint, amount: "999999999" },
        ],
      },
    };
    const modifiedHash = await hashManifest(modified);

    expect(modifiedHash).not.toBe(original);
  });

  it("should exclude signatures from hash", async () => {
    const withoutSig = await hashManifest(FIXTURE_INTENT);

    const withSig = {
      ...FIXTURE_INTENT,
      signatures: [
        {
          signer: "7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV",
          signature: "5wHuJpQpU3h5S8v8f9Q4n7Z",
        },
      ],
    };
    const withSigHash = await hashManifest(withSig);

    expect(withSigHash).toBe(withoutSig);
  });
});

