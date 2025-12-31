import { describe, it, expect } from "vitest";
import { canonicalize, canonicalizeManifest, getCanonicalBytes } from "./canonicalize.js";
import { FIXTURE_INTENT, MINIMAL_INTENT } from "./fixtures.js";

describe("canonicalize", () => {
  it("should handle null", () => {
    expect(canonicalize(null)).toBe("null");
  });

  it("should handle booleans", () => {
    expect(canonicalize(true)).toBe("true");
    expect(canonicalize(false)).toBe("false");
  });

  it("should handle numbers", () => {
    expect(canonicalize(42)).toBe("42");
    expect(canonicalize(3.14)).toBe("3.14");
    expect(canonicalize(-100)).toBe("-100");
    expect(canonicalize(0)).toBe("0");
    expect(canonicalize(1e10)).toBe("10000000000");
  });

  it("should handle strings", () => {
    expect(canonicalize("hello")).toBe('"hello"');
    expect(canonicalize("")).toBe('""');
    expect(canonicalize('with "quotes"')).toBe('"with \\"quotes\\""');
    expect(canonicalize("new\nline")).toBe('"new\\nline"');
  });

  it("should handle arrays", () => {
    expect(canonicalize([])).toBe("[]");
    expect(canonicalize([1, 2, 3])).toBe("[1,2,3]");
    expect(canonicalize(["a", "b"])).toBe('["a","b"]');
    expect(canonicalize([null, true, 1])).toBe("[null,true,1]");
  });

  it("should handle objects with sorted keys", () => {
    expect(canonicalize({})).toBe("{}");
    expect(canonicalize({ a: 1 })).toBe('{"a":1}');
    expect(canonicalize({ b: 2, a: 1 })).toBe('{"a":1,"b":2}');
    expect(canonicalize({ z: 1, a: 2, m: 3 })).toBe('{"a":2,"m":3,"z":1}');
  });

  it("should handle nested structures", () => {
    expect(canonicalize({ a: { b: 1 } })).toBe('{"a":{"b":1}}');
    expect(canonicalize({ a: [1, { b: 2 }] })).toBe('{"a":[1,{"b":2}]}');
  });

  it("should produce consistent output", () => {
    const obj = { b: 2, a: 1, c: [3, { e: 5, d: 4 }] };
    const result = canonicalize(obj);
    // Run multiple times to ensure consistency
    expect(canonicalize(obj)).toBe(result);
    expect(canonicalize(obj)).toBe(result);
    expect(result).toBe('{"a":1,"b":2,"c":[3,{"d":4,"e":5}]}');
  });

  it("should skip undefined values in objects", () => {
    expect(canonicalize({ a: 1, b: undefined, c: 3 })).toBe('{"a":1,"c":3}');
  });

  it("should throw for non-finite numbers", () => {
    expect(() => canonicalize(Number.POSITIVE_INFINITY)).toThrow();
    expect(() => canonicalize(Number.NaN)).toThrow();
  });
});

describe("canonicalizeManifest", () => {
  it("should exclude signatures from hash", () => {
    const withSig = {
      ...MINIMAL_INTENT,
      signatures: [{ signer: "abc", signature: "xyz" }],
    };
    const withoutSig = { ...MINIMAL_INTENT, signatures: [] };

    // Both should produce the same canonical form (signatures excluded)
    const canon1 = canonicalizeManifest(withSig);
    const canon2 = canonicalizeManifest(withoutSig);
    expect(canon1).toBe(canon2);
  });

  it("should produce valid JSON", () => {
    const canonical = canonicalizeManifest(FIXTURE_INTENT);
    expect(() => JSON.parse(canonical)).not.toThrow();
  });

  it("should have consistent key ordering", () => {
    const canonical = canonicalizeManifest(FIXTURE_INTENT);
    const parsed = JSON.parse(canonical);

    // Check that keys are in sorted order
    const keys = Object.keys(parsed);
    const sortedKeys = [...keys].sort();
    expect(keys).toEqual(sortedKeys);
  });
});

describe("getCanonicalBytes", () => {
  it("should return UTF-8 encoded bytes", () => {
    const bytes = getCanonicalBytes(MINIMAL_INTENT);
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.length).toBeGreaterThan(0);
  });

  it("should produce consistent output", () => {
    const bytes1 = getCanonicalBytes(FIXTURE_INTENT);
    const bytes2 = getCanonicalBytes(FIXTURE_INTENT);
    expect(bytes1).toEqual(bytes2);
  });
});

