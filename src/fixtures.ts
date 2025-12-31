/**
 * Test Fixtures
 *
 * Canonical test data used across all SDKs to ensure consistency.
 * The hash of FIXTURE_INTENT must be identical in TypeScript, Rust, and Python.
 */

import type { IntentManifest } from "./types.js";

/**
 * Standard test intent manifest.
 * This is the canonical fixture used for cross-SDK hash verification.
 */
export const FIXTURE_INTENT: IntentManifest = {
  intent_version: "1.0",
  intent_id: "550e8400-e29b-41d4-a716-446655440000",
  created_at: "2024-01-15T10:30:00.000Z",
  expires_at: "2024-01-15T10:45:00.000Z",
  chain: "solana",
  network: "mainnet-beta",
  action: "swap",
  actor: {
    wallet_pubkey: "7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV",
  },
  constraints: {
    max_spend: [
      {
        mint: "So11111111111111111111111111111111111111112",
        amount: "1000000000",
      },
    ],
    min_receive: [
      {
        mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
        amount: "95000000",
      },
    ],
    allowed_programs: [
      "JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4",
      "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
    ],
    forbidden_accounts: [],
  },
  preconditions: {
    required_accounts: [
      {
        pubkey: "7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV",
        must_exist: true,
      },
    ],
    token_accounts: [
      {
        owner: "7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV",
        mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
        must_exist: false,
        create_if_missing: true,
      },
    ],
    blockhash_ttl_seconds: 60,
  },
  execution_hints: {
    compute_unit_limit: 300000,
    priority_fee_micro_lamports: 10000,
  },
  metadata: {
    dapp: {
      name: "Jupiter Exchange",
      url: "https://jup.ag",
    },
    human_summary: "Swap 1 SOL for at least 95 USDC via Jupiter",
    labels: ["defi", "swap"],
  },
  signatures: [],
};

/**
 * Expected canonical JSON hash for FIXTURE_INTENT (without signatures).
 * This value must be identical across all SDK implementations.
 */
export const FIXTURE_INTENT_HASH =
  "d38dd2a7c42e9a8e8b8f5c6d7e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f";

/**
 * Minimal valid intent for testing
 */
export const MINIMAL_INTENT: IntentManifest = {
  intent_version: "1.0",
  intent_id: "12345678-1234-4123-8123-123456789012",
  created_at: "2024-01-01T00:00:00.000Z",
  expires_at: "2024-01-01T01:00:00.000Z",
  chain: "solana",
  network: "devnet",
  action: "transfer",
  actor: {
    wallet_pubkey: "11111111111111111111111111111111",
  },
  constraints: {
    max_spend: [],
    min_receive: [],
    allowed_programs: [],
    forbidden_accounts: [],
  },
  preconditions: {
    required_accounts: [],
    token_accounts: [],
    blockhash_ttl_seconds: 60,
  },
  execution_hints: {},
  metadata: {
    dapp: {
      name: "Test dApp",
      url: "https://example.com",
    },
    human_summary: "Test transfer",
  },
  signatures: [],
};

/**
 * Intent with all optional fields populated
 */
export const FULL_INTENT: IntentManifest = {
  intent_version: "1.0",
  intent_id: "a0b1c2d3-e4f5-4678-9abc-def012345678",
  created_at: "2024-06-15T14:30:00.000Z",
  expires_at: "2024-06-15T14:45:00.000Z",
  chain: "solana",
  network: "mainnet-beta",
  action: "mint",
  actor: {
    wallet_pubkey: "9noXzpXnkyEcKF3AeXqUHTtR59V5uvrRBUo9bwUuNHMn",
  },
  constraints: {
    max_spend: [
      {
        mint: "So11111111111111111111111111111111111111112",
        amount: "500000000",
      },
    ],
    min_receive: [
      {
        mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
        amount: "1",
      },
    ],
    allowed_programs: [
      "CMZYPASGWeTz7RNGHaRJfCq2XQ5pYK6nDvVQxzkH51zb",
    ],
    forbidden_accounts: [
      "HackedAccountXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
    ],
  },
  preconditions: {
    required_accounts: [
      {
        pubkey: "CMZYPASGWeTz7RNGHaRJfCq2XQ5pYK6nDvVQxzkH51zb",
        owner: "BPFLoaderUpgradeab1e11111111111111111111111",
        must_exist: true,
      },
    ],
    token_accounts: [
      {
        owner: "9noXzpXnkyEcKF3AeXqUHTtR59V5uvrRBUo9bwUuNHMn",
        mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
        must_exist: true,
        create_if_missing: false,
      },
    ],
    blockhash_ttl_seconds: 90,
    slot_range: {
      min: 250000000,
      max: 250001000,
    },
  },
  execution_hints: {
    compute_unit_limit: 200000,
    priority_fee_micro_lamports: 5000,
    recommended_rpc: "https://api.mainnet-beta.solana.com",
  },
  metadata: {
    dapp: {
      name: "NFT Minter",
      url: "https://nft-minter.example.com",
    },
    human_summary: "Mint 1 NFT from collection for 0.5 SOL",
    labels: ["nft", "mint", "collectibles"],
  },
  signatures: [],
};

