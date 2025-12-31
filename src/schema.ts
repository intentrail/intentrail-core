/**
 * IntentRail Zod Schemas
 *
 * Runtime validation schemas for Intent Manifests.
 */

import { z } from "zod";

/** Base58 string pattern (approximate validation) */
const base58Pattern = /^[1-9A-HJ-NP-Za-km-z]+$/;

/** Base58 encoded string validator */
const Base58String = z.string().regex(base58Pattern, "Invalid base58 encoding");

/** UUID v4 pattern */
const uuidV4Pattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** ISO 8601 date string validator */
const ISODateString = z.string().refine(
  (val) => {
    const date = new Date(val);
    return !Number.isNaN(date.getTime());
  },
  { message: "Invalid ISO 8601 date string" }
);

/** Token amount schema */
export const TokenAmountSchema = z.object({
  mint: Base58String,
  amount: z.string().regex(/^\d+$/, "Amount must be a numeric string"),
});

/** Actor schema */
export const ActorSchema = z.object({
  wallet_pubkey: Base58String,
});

/** Constraints schema */
export const ConstraintsSchema = z.object({
  max_spend: z.array(TokenAmountSchema),
  min_receive: z.array(TokenAmountSchema),
  allowed_programs: z.array(Base58String),
  forbidden_accounts: z.array(Base58String),
});

/** Required account schema */
export const RequiredAccountSchema = z.object({
  pubkey: Base58String,
  owner: Base58String.optional(),
  data_hash: z
    .string()
    .regex(/^[0-9a-f]{64}$/i, "Invalid sha256 hash")
    .optional(),
  must_exist: z.boolean(),
});

/** Token account precondition schema */
export const TokenAccountPreconditionSchema = z.object({
  owner: Base58String,
  mint: Base58String,
  must_exist: z.boolean(),
  create_if_missing: z.boolean().optional(),
});

/** Slot range schema */
export const SlotRangeSchema = z.object({
  min: z.number().int().nonnegative().optional(),
  max: z.number().int().nonnegative().optional(),
});

/** Preconditions schema */
export const PreconditionsSchema = z.object({
  required_accounts: z.array(RequiredAccountSchema),
  token_accounts: z.array(TokenAccountPreconditionSchema),
  blockhash_ttl_seconds: z.number().int().positive(),
  slot_range: SlotRangeSchema.optional(),
});

/** Execution hints schema */
export const ExecutionHintsSchema = z.object({
  compute_unit_limit: z.number().int().positive().optional(),
  priority_fee_micro_lamports: z.number().int().nonnegative().optional(),
  recommended_rpc: z.string().url().optional(),
});

/** DApp info schema */
export const DappInfoSchema = z.object({
  name: z.string().min(1).max(100),
  url: z.string().url(),
});

/** Metadata schema */
export const MetadataSchema = z.object({
  dapp: DappInfoSchema,
  human_summary: z.string().min(1).max(500),
  labels: z.array(z.string().max(50)).optional(),
});

/** Signature schema */
export const IntentSignatureSchema = z.object({
  signer: Base58String,
  signature: Base58String,
});

/** Network enum */
export const NetworkSchema = z.enum(["mainnet-beta", "devnet"]);

/** Action type enum */
export const ActionTypeSchema = z.enum(["swap", "transfer", "mint", "custom"]);

/**
 * Full Intent Manifest schema
 */
export const IntentManifestSchema = z.object({
  intent_version: z.literal("1.0"),
  intent_id: z.string().regex(uuidV4Pattern, "Invalid UUID v4"),
  created_at: ISODateString,
  expires_at: ISODateString,
  chain: z.literal("solana"),
  network: NetworkSchema,
  action: ActionTypeSchema,
  actor: ActorSchema,
  constraints: ConstraintsSchema,
  preconditions: PreconditionsSchema,
  execution_hints: ExecutionHintsSchema,
  metadata: MetadataSchema,
  signatures: z.array(IntentSignatureSchema),
});

/**
 * Create intent input schema (partial, some fields auto-generated)
 */
export const CreateIntentInputSchema = z.object({
  intent_id: z
    .string()
    .regex(uuidV4Pattern, "Invalid UUID v4")
    .optional(),
  created_at: ISODateString.optional(),
  expires_at: ISODateString,
  network: NetworkSchema,
  action: ActionTypeSchema,
  actor: ActorSchema,
  constraints: ConstraintsSchema,
  preconditions: PreconditionsSchema,
  execution_hints: ExecutionHintsSchema.optional(),
  metadata: MetadataSchema,
});

/**
 * Validate an intent manifest
 */
export function validateManifest(data: unknown): z.infer<typeof IntentManifestSchema> {
  return IntentManifestSchema.parse(data);
}

/**
 * Safe validation that returns a result object instead of throwing
 */
export function safeValidateManifest(data: unknown): {
  success: boolean;
  data?: z.infer<typeof IntentManifestSchema>;
  errors?: Array<{ path: string; message: string }>;
} {
  const result = IntentManifestSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return {
    success: false,
    errors: result.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    })),
  };
}

