/**
 * IntentRail Type Definitions
 *
 * Core TypeScript types for the Intent Manifest specification.
 */

/** Supported Solana networks */
export type Network = "mainnet-beta" | "devnet";

/** Supported intent action types */
export type ActionType = "swap" | "transfer" | "mint" | "custom";

/** Token amount with mint address and base unit amount */
export interface TokenAmount {
  /** Token mint address (base58) */
  mint: string;
  /** Amount in base units (lamports for SOL, smallest unit for SPL) */
  amount: string;
}

/** Actor information - who is performing the intent */
export interface Actor {
  /** Wallet public key (base58 encoded) */
  wallet_pubkey: string;
}

/** Spending and receiving constraints */
export interface Constraints {
  /** Maximum tokens to spend */
  max_spend: TokenAmount[];
  /** Minimum tokens to receive */
  min_receive: TokenAmount[];
  /** Allowed program addresses (base58) */
  allowed_programs: string[];
  /** Forbidden account addresses that must not be touched (base58) */
  forbidden_accounts: string[];
}

/** Required account precondition */
export interface RequiredAccount {
  /** Account public key (base58) */
  pubkey: string;
  /** Expected owner program (base58) */
  owner?: string;
  /** Expected data hash (hex) */
  data_hash?: string;
  /** Whether the account must exist */
  must_exist: boolean;
}

/** Token account precondition */
export interface TokenAccountPrecondition {
  /** Owner of the token account (base58) */
  owner: string;
  /** Token mint (base58) */
  mint: string;
  /** Whether the account must exist */
  must_exist: boolean;
  /** Create if missing (requires fee payer) */
  create_if_missing?: boolean;
}

/** Slot range for timing constraints */
export interface SlotRange {
  /** Minimum slot (inclusive) */
  min?: number;
  /** Maximum slot (inclusive) */
  max?: number;
}

/** Preconditions that must be satisfied before execution */
export interface Preconditions {
  /** Required on-chain accounts */
  required_accounts: RequiredAccount[];
  /** Required token accounts */
  token_accounts: TokenAccountPrecondition[];
  /** Maximum age of blockhash in seconds */
  blockhash_ttl_seconds: number;
  /** Slot range constraint */
  slot_range?: SlotRange;
}

/** Execution hints for transaction building */
export interface ExecutionHints {
  /** Compute unit limit */
  compute_unit_limit?: number;
  /** Priority fee in micro-lamports per compute unit */
  priority_fee_micro_lamports?: number;
  /** Recommended RPC endpoint */
  recommended_rpc?: string;
}

/** dApp information */
export interface DappInfo {
  /** dApp name */
  name: string;
  /** dApp URL */
  url: string;
}

/** Metadata for display and tracking */
export interface Metadata {
  /** dApp information */
  dapp: DappInfo;
  /** Human-readable summary for wallet display */
  human_summary: string;
  /** Optional labels for categorization */
  labels?: string[];
}

/** Signature entry */
export interface IntentSignature {
  /** Signer's public key (base58) */
  signer: string;
  /** Ed25519 signature over canonical hash (base58) */
  signature: string;
}

/**
 * Intent Manifest - the core data structure.
 *
 * Represents a complete, portable transaction intent that can be
 * validated, signed, and executed across different clients.
 */
export interface IntentManifest {
  /** Manifest version (currently "1.0") */
  intent_version: "1.0";
  /** Unique identifier for this intent (UUIDv4) */
  intent_id: string;
  /** Creation timestamp (ISO 8601) */
  created_at: string;
  /** Expiration timestamp (ISO 8601) */
  expires_at: string;
  /** Target blockchain (currently "solana") */
  chain: "solana";
  /** Target network */
  network: Network;
  /** Action type */
  action: ActionType;
  /** Actor (wallet) information */
  actor: Actor;
  /** Spending/receiving constraints */
  constraints: Constraints;
  /** Execution preconditions */
  preconditions: Preconditions;
  /** Transaction building hints */
  execution_hints: ExecutionHints;
  /** Display metadata */
  metadata: Metadata;
  /** Signatures (empty for unsigned manifests) */
  signatures: IntentSignature[];
}

/** Input for creating a new intent (some fields auto-generated) */
export interface CreateIntentInput {
  /** Optional custom ID (auto-generated if not provided) */
  intent_id?: string;
  /** Optional creation time (auto-generated if not provided) */
  created_at?: string;
  /** Expiration timestamp (required) */
  expires_at: string;
  /** Target network */
  network: Network;
  /** Action type */
  action: ActionType;
  /** Actor wallet public key */
  actor: Actor;
  /** Constraints */
  constraints: Constraints;
  /** Preconditions */
  preconditions: Preconditions;
  /** Execution hints */
  execution_hints?: ExecutionHints;
  /** Metadata */
  metadata: Metadata;
}

/** Unsigned intent manifest (no signatures) */
export type UnsignedIntentManifest = Omit<IntentManifest, "signatures">;

/** Verification result */
export interface VerificationResult {
  /** Whether verification passed */
  ok: boolean;
  /** List of errors if verification failed */
  errors: Array<{
    code: string;
    message: string;
    field?: string;
  }>;
}

/** Structured summary for wallet display */
export interface IntentSummary {
  /** Short title */
  title: string;
  /** Action description */
  action: string;
  /** Bullet points for display */
  bullets: string[];
  /** Risk flags */
  riskFlags: Array<{
    level: "info" | "warning" | "danger";
    message: string;
  }>;
  /** Expiration info */
  expiresAt: string;
  /** Whether expired */
  isExpired: boolean;
}

