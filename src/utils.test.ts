import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  generateUUID,
  nowISO,
  expiresIn,
  isExpired,
  formatAmount,
  parseAmount,
  isValidBase58,
  shortenPubkey,
  deepClone,
  compareAmounts,
} from "./utils.js";

describe("generateUUID", () => {
  it("should generate valid UUIDv4", () => {
    const uuid = generateUUID();
    expect(uuid).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
  });

  it("should generate unique UUIDs", () => {
    const uuids = new Set(Array.from({ length: 100 }, () => generateUUID()));
    expect(uuids.size).toBe(100);
  });
});

describe("nowISO", () => {
  it("should return valid ISO string", () => {
    const now = nowISO();
    expect(new Date(now).toISOString()).toBe(now);
  });
});

describe("expiresIn", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should add duration to current time", () => {
    vi.setSystemTime(new Date("2024-01-15T10:00:00.000Z"));
    const expires = expiresIn(60 * 1000); // 1 minute
    expect(expires).toBe("2024-01-15T10:01:00.000Z");
  });
});

describe("isExpired", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should return true for past dates", () => {
    vi.setSystemTime(new Date("2024-01-15T11:00:00.000Z"));
    expect(isExpired("2024-01-15T10:00:00.000Z")).toBe(true);
  });

  it("should return false for future dates", () => {
    vi.setSystemTime(new Date("2024-01-15T10:00:00.000Z"));
    expect(isExpired("2024-01-15T11:00:00.000Z")).toBe(false);
  });
});

describe("formatAmount", () => {
  it("should format whole numbers", () => {
    expect(formatAmount("1000000000", 9)).toBe("1");
    expect(formatAmount("5000000000", 9)).toBe("5");
  });

  it("should format fractional amounts", () => {
    expect(formatAmount("1500000000", 9)).toBe("1.5");
    expect(formatAmount("1234567890", 9)).toBe("1.23456789");
  });

  it("should handle small amounts", () => {
    expect(formatAmount("1", 9)).toBe("0.000000001");
    expect(formatAmount("100", 6)).toBe("0.0001");
  });

  it("should append symbol", () => {
    expect(formatAmount("1000000000", 9, "SOL")).toBe("1 SOL");
  });

  it("should trim trailing zeros", () => {
    expect(formatAmount("1100000000", 9)).toBe("1.1");
    expect(formatAmount("1000000000", 9)).toBe("1");
  });
});

describe("parseAmount", () => {
  it("should parse whole numbers", () => {
    expect(parseAmount("1", 9)).toBe("1000000000");
    expect(parseAmount("5", 9)).toBe("5000000000");
  });

  it("should parse decimal amounts", () => {
    expect(parseAmount("1.5", 9)).toBe("1500000000");
    expect(parseAmount("0.001", 6)).toBe("1000");
  });

  it("should handle no decimal", () => {
    expect(parseAmount("100", 6)).toBe("100000000");
  });

  it("should truncate excess decimals", () => {
    expect(parseAmount("1.123456789012", 9)).toBe("1123456789");
  });
});

describe("isValidBase58", () => {
  it("should accept valid base58", () => {
    expect(isValidBase58("7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV")).toBe(true);
    expect(isValidBase58("11111111111111111111111111111111")).toBe(true);
  });

  it("should reject invalid characters", () => {
    expect(isValidBase58("0OIl")).toBe(false); // 0, O, I, l not in base58
    expect(isValidBase58("abc!@#")).toBe(false);
    expect(isValidBase58("")).toBe(false);
  });
});

describe("shortenPubkey", () => {
  it("should shorten long pubkeys", () => {
    expect(shortenPubkey("7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV")).toBe(
      "7EcD...LtV"
    );
  });

  it("should not shorten short strings", () => {
    expect(shortenPubkey("abc")).toBe("abc");
  });

  it("should respect custom char count", () => {
    expect(shortenPubkey("7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV", 6)).toBe(
      "7EcDhS...CFLtV"
    );
  });
});

describe("deepClone", () => {
  it("should create independent copy", () => {
    const original = { a: { b: [1, 2, 3] } };
    const cloned = deepClone(original);

    expect(cloned).toEqual(original);
    expect(cloned).not.toBe(original);
    expect(cloned.a).not.toBe(original.a);
    expect(cloned.a.b).not.toBe(original.a.b);
  });
});

describe("compareAmounts", () => {
  it("should compare amounts correctly", () => {
    expect(compareAmounts("100", "200")).toBe(-1);
    expect(compareAmounts("200", "100")).toBe(1);
    expect(compareAmounts("100", "100")).toBe(0);
  });

  it("should handle large numbers", () => {
    expect(compareAmounts("9999999999999999999", "9999999999999999998")).toBe(1);
  });
});

