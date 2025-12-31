/**
 * IntentRail Utilities
 *
 * Helper functions for common operations.
 */

/**
 * Generate a UUIDv4
 * Uses crypto.randomUUID when available, fallback for older environments.
 */
export function generateUUID(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  // Fallback implementation
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Get current ISO timestamp
 */
export function nowISO(): string {
  return new Date().toISOString();
}

/**
 * Create expiration timestamp from now + duration
 */
export function expiresIn(durationMs: number): string {
  return new Date(Date.now() + durationMs).toISOString();
}

/**
 * Check if a timestamp has expired
 */
export function isExpired(expiresAt: string): boolean {
  return new Date(expiresAt).getTime() < Date.now();
}

/**
 * Format amount with decimals for display
 */
export function formatAmount(
  amount: string,
  decimals: number,
  symbol?: string
): string {
  const value = BigInt(amount);
  const divisor = BigInt(10 ** decimals);
  const whole = value / divisor;
  const fraction = value % divisor;

  let formatted = whole.toString();
  if (fraction > 0) {
    const fractionStr = fraction.toString().padStart(decimals, "0");
    // Trim trailing zeros
    const trimmed = fractionStr.replace(/0+$/, "");
    if (trimmed) {
      formatted += `.${trimmed}`;
    }
  }

  return symbol ? `${formatted} ${symbol}` : formatted;
}

/**
 * Parse amount string to base units
 */
export function parseAmount(amount: string, decimals: number): string {
  const [whole, fraction = ""] = amount.split(".");

  // Pad or truncate fraction to match decimals
  const adjustedFraction = fraction
    .substring(0, decimals)
    .padEnd(decimals, "0");

  const combined = whole + adjustedFraction;
  // Remove leading zeros but keep at least one digit
  return combined.replace(/^0+(?=\d)/, "") || "0";
}

/**
 * Validate base58 string format
 */
export function isValidBase58(str: string): boolean {
  return /^[1-9A-HJ-NP-Za-km-z]+$/.test(str);
}

/**
 * Shorten a public key for display
 */
export function shortenPubkey(pubkey: string, chars = 4): string {
  if (pubkey.length <= chars * 2 + 3) return pubkey;
  return `${pubkey.slice(0, chars)}...${pubkey.slice(-chars)}`;
}

/**
 * Deep clone an object (JSON-safe only)
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Compare two token amounts
 * Returns: -1 if a < b, 0 if equal, 1 if a > b
 */
export function compareAmounts(a: string, b: string): number {
  const bigA = BigInt(a);
  const bigB = BigInt(b);
  if (bigA < bigB) return -1;
  if (bigA > bigB) return 1;
  return 0;
}

