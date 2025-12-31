/**
 * IntentRail Constants
 *
 * Shared constants and configuration values.
 */

/** Current manifest version */
export const INTENT_VERSION = "1.0" as const;

/** Supported manifest versions */
export const SUPPORTED_VERSIONS = ["1.0"] as const;

/** Native SOL mint address (all zeros, special case) */
export const SOL_MINT = "So11111111111111111111111111111111111111112";

/** System Program ID */
export const SYSTEM_PROGRAM_ID = "11111111111111111111111111111111";

/** Token Program ID */
export const TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";

/** Associated Token Account Program ID */
export const ATA_PROGRAM_ID = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";

/** Default blockhash TTL in seconds */
export const DEFAULT_BLOCKHASH_TTL_SECONDS = 60;

/** Maximum allowed blockhash TTL in seconds */
export const MAX_BLOCKHASH_TTL_SECONDS = 150;

/** Maximum compute units on Solana */
export const MAX_COMPUTE_UNITS = 1_400_000;

/** Default intent expiry duration in milliseconds (15 minutes) */
export const DEFAULT_INTENT_EXPIRY_MS = 15 * 60 * 1000;

/** HTTP headers for serving intent manifests */
export const INTENT_HTTP_HEADERS = {
  "Content-Type": "application/json",
  "X-Intent-Version": INTENT_VERSION,
  "Cache-Control": "no-store, max-age=0",
} as const;

/** Intent status values for polling endpoints */
export const IntentStatus = {
  PENDING: "pending",
  EXECUTED: "executed",
  FAILED: "failed",
  EXPIRED: "expired",
} as const;

export type IntentStatusType = (typeof IntentStatus)[keyof typeof IntentStatus];

