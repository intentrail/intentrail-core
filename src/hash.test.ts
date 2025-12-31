import { describe, it, expect } from "vitest";
import { hashManifest, hashManifestSync, hashBytes, bufferToHex, hexToBuffer } from "./hash.js";
import { FIXTURE_INTENT, MINIMAL_INTENT } from "./fixtures.js";

describe("hashManifest", () => {
  it("should produce a 64-character hex string", async () => {
    const hash = await hashManifest(FIXTURE_INTENT);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("should produce consistent hashes", async () => {
    const hash1 = await hashManifest(FIXTURE_INTENT);
    const hash2 = await hashManifest(FIXTURE_INTENT);
    expect(hash1).toBe(hash2);
  });

  it("should produce different hashes for different intents", async () => {
    const hash1 = await hashManifest(FIXTURE_INTENT);
    const hash2 = await hashManifest(MINIMAL_INTENT);
    expect(hash1).not.toBe(hash2);
  });

  it("should ignore signatures when hashing", async () => {
    const withSig = {
      ...MINIMAL_INTENT,
      signatures: [{ signer: "abc123", signature: "xyz789" }],
    };
    const hash1 = await hashManifest(MINIMAL_INTENT);
    const hash2 = await hashManifest(withSig);
    expect(hash1).toBe(hash2);
  });

  it("should detect any field modification", async () => {
    const original = await hashManifest(FIXTURE_INTENT);

    // Modify human_summary
    const modified = {
      ...FIXTURE_INTENT,
      metadata: {
        ...FIXTURE_INTENT.metadata,
        human_summary: "Modified summary",
      },
    };
    const modifiedHash = await hashManifest(modified);
    expect(modifiedHash).not.toBe(original);
  });
});

describe("hashManifestSync", () => {
  it("should produce the same hash as async version", async () => {
    const asyncHash = await hashManifest(FIXTURE_INTENT);
    const syncHash = hashManifestSync(FIXTURE_INTENT);
    expect(syncHash).toBe(asyncHash);
  });
});

describe("hashBytes", () => {
  it("should hash empty bytes", async () => {
    const hash = await hashBytes(new Uint8Array(0));
    // SHA-256 of empty input
    expect(hash).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  });

  it("should hash known input", async () => {
    const input = new TextEncoder().encode("test");
    const hash = await hashBytes(input);
    // SHA-256 of "test"
    expect(hash).toBe("9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08");
  });
});

describe("bufferToHex", () => {
  it("should convert bytes to hex", () => {
    expect(bufferToHex(new Uint8Array([0, 1, 15, 255]))).toBe("00010fff");
    expect(bufferToHex(new Uint8Array([]))).toBe("");
  });
});

describe("hexToBuffer", () => {
  it("should convert hex to bytes", () => {
    expect(hexToBuffer("00010fff")).toEqual(new Uint8Array([0, 1, 15, 255]));
    expect(hexToBuffer("")).toEqual(new Uint8Array([]));
  });

  it("should throw for invalid hex length", () => {
    expect(() => hexToBuffer("abc")).toThrow("Invalid hex string length");
  });

  it("should be reversible with bufferToHex", () => {
    const original = new Uint8Array([10, 20, 30, 40, 50]);
    const hex = bufferToHex(original);
    const restored = hexToBuffer(hex);
    expect(restored).toEqual(original);
  });
});

