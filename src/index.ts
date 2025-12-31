/**
 * @intentrail/core
 *
 * Core schemas, types, validators, and error taxonomy for IntentRail.
 */

// Types
export type {
  Network,
  ActionType,
  TokenAmount,
  Actor,
  Constraints,
  RequiredAccount,
  TokenAccountPrecondition,
  SlotRange,
  Preconditions,
  ExecutionHints,
  DappInfo,
  Metadata,
  IntentSignature,
  IntentManifest,
  CreateIntentInput,
  UnsignedIntentManifest,
  VerificationResult,
  IntentSummary,
} from "./types.js";

// Schemas
export {
  TokenAmountSchema,
  ActorSchema,
  ConstraintsSchema,
  RequiredAccountSchema,
  TokenAccountPreconditionSchema,
  SlotRangeSchema,
  PreconditionsSchema,
  ExecutionHintsSchema,
  DappInfoSchema,
  MetadataSchema,
  IntentSignatureSchema,
  NetworkSchema,
  ActionTypeSchema,
  IntentManifestSchema,
  CreateIntentInputSchema,
  validateManifest,
  safeValidateManifest,
} from "./schema.js";

// Errors
export {
  ErrorCodes,
  IntentRailError,
  IntentExpiredError,
  InvalidSignatureError,
  ConstraintViolationError,
  PreconditionsFailedError,
  NetworkMismatchError,
  UnsupportedVersionError,
  SerializationError,
  TransportError,
  ValidationError,
} from "./errors.js";
export type { ErrorCode, IntentRailErrorDetails } from "./errors.js";

// Canonicalization
export {
  canonicalize,
  canonicalizeManifest,
  getCanonicalBytes,
} from "./canonicalize.js";

// Hashing
export {
  hashManifest,
  hashBytes,
  hashManifestSync,
  hashBytesSync,
  bufferToHex,
  hexToBuffer,
} from "./hash.js";

// Constants
export {
  INTENT_VERSION,
  SUPPORTED_VERSIONS,
  SOL_MINT,
  SYSTEM_PROGRAM_ID,
  TOKEN_PROGRAM_ID,
  ATA_PROGRAM_ID,
  DEFAULT_BLOCKHASH_TTL_SECONDS,
  MAX_BLOCKHASH_TTL_SECONDS,
  MAX_COMPUTE_UNITS,
  DEFAULT_INTENT_EXPIRY_MS,
  INTENT_HTTP_HEADERS,
  IntentStatus,
} from "./constants.js";
export type { IntentStatusType } from "./constants.js";

// Utilities
export {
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

