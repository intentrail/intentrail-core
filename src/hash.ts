/**
 * IntentRail Hashing
 *
 * SHA-256 hashing for intent manifests.
 * Uses Web Crypto API for cross-platform compatibility.
 */

import { getCanonicalBytes } from "./canonicalize.js";

/**
 * Compute SHA-256 hash of intent manifest.
 *
 * @param manifest - The intent manifest object
 * @returns Promise resolving to hex-encoded hash
 */
export async function hashManifest(manifest: unknown): Promise<string> {
  const bytes = getCanonicalBytes(manifest);
  return hashBytes(bytes);
}

/**
 * Compute SHA-256 hash of bytes.
 *
 * @param bytes - Input bytes
 * @returns Promise resolving to hex-encoded hash
 */
export async function hashBytes(bytes: Uint8Array): Promise<string> {
  // Use Web Crypto API (available in Node.js 18+ and browsers)
  const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
  return bufferToHex(new Uint8Array(hashBuffer));
}

/**
 * Synchronous hash computation using Node.js crypto.
 * Falls back to Web Crypto if running in browser.
 */
export function hashManifestSync(manifest: unknown): string {
  const bytes = getCanonicalBytes(manifest);
  return hashBytesSync(bytes);
}

/**
 * Synchronous hash computation for bytes.
 */
export function hashBytesSync(bytes: Uint8Array): string {
  // Node.js environment check
  if (typeof globalThis.process !== "undefined" && globalThis.process.versions?.node) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const crypto = require("node:crypto");
    const hash = crypto.createHash("sha256");
    hash.update(bytes);
    return hash.digest("hex");
  }

  // For browsers, throw - they should use async version
  throw new Error("hashBytesSync is only available in Node.js. Use hashBytes() in browser.");
}

/**
 * Convert Uint8Array to hex string
 */
export function bufferToHex(buffer: Uint8Array): string {
  return Array.from(buffer)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Convert hex string to Uint8Array
 */
export function hexToBuffer(hex: string): Uint8Array {
  if (hex.length % 2 !== 0) {
    throw new Error("Invalid hex string length");
  }

  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }

  return bytes;
}

