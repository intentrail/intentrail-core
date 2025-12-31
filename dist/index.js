var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});

// src/schema.ts
import { z } from "zod";
var base58Pattern = /^[1-9A-HJ-NP-Za-km-z]+$/;
var Base58String = z.string().regex(base58Pattern, "Invalid base58 encoding");
var uuidV4Pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
var ISODateString = z.string().refine(
  (val) => {
    const date = new Date(val);
    return !Number.isNaN(date.getTime());
  },
  { message: "Invalid ISO 8601 date string" }
);
var TokenAmountSchema = z.object({
  mint: Base58String,
  amount: z.string().regex(/^\d+$/, "Amount must be a numeric string")
});
var ActorSchema = z.object({
  wallet_pubkey: Base58String
});
var ConstraintsSchema = z.object({
  max_spend: z.array(TokenAmountSchema),
  min_receive: z.array(TokenAmountSchema),
  allowed_programs: z.array(Base58String),
  forbidden_accounts: z.array(Base58String)
});
var RequiredAccountSchema = z.object({
  pubkey: Base58String,
  owner: Base58String.optional(),
  data_hash: z.string().regex(/^[0-9a-f]{64}$/i, "Invalid sha256 hash").optional(),
  must_exist: z.boolean()
});
var TokenAccountPreconditionSchema = z.object({
  owner: Base58String,
  mint: Base58String,
  must_exist: z.boolean(),
  create_if_missing: z.boolean().optional()
});
var SlotRangeSchema = z.object({
  min: z.number().int().nonnegative().optional(),
  max: z.number().int().nonnegative().optional()
});
var PreconditionsSchema = z.object({
  required_accounts: z.array(RequiredAccountSchema),
  token_accounts: z.array(TokenAccountPreconditionSchema),
  blockhash_ttl_seconds: z.number().int().positive(),
  slot_range: SlotRangeSchema.optional()
});
var ExecutionHintsSchema = z.object({
  compute_unit_limit: z.number().int().positive().optional(),
  priority_fee_micro_lamports: z.number().int().nonnegative().optional(),
  recommended_rpc: z.string().url().optional()
});
var DappInfoSchema = z.object({
  name: z.string().min(1).max(100),
  url: z.string().url()
});
var MetadataSchema = z.object({
  dapp: DappInfoSchema,
  human_summary: z.string().min(1).max(500),
  labels: z.array(z.string().max(50)).optional()
});
var IntentSignatureSchema = z.object({
  signer: Base58String,
  signature: Base58String
});
var NetworkSchema = z.enum(["mainnet-beta", "devnet"]);
var ActionTypeSchema = z.enum(["swap", "transfer", "mint", "custom"]);
var IntentManifestSchema = z.object({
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
  signatures: z.array(IntentSignatureSchema)
});
var CreateIntentInputSchema = z.object({
  intent_id: z.string().regex(uuidV4Pattern, "Invalid UUID v4").optional(),
  created_at: ISODateString.optional(),
  expires_at: ISODateString,
  network: NetworkSchema,
  action: ActionTypeSchema,
  actor: ActorSchema,
  constraints: ConstraintsSchema,
  preconditions: PreconditionsSchema,
  execution_hints: ExecutionHintsSchema.optional(),
  metadata: MetadataSchema
});
function validateManifest(data) {
  return IntentManifestSchema.parse(data);
}
function safeValidateManifest(data) {
  const result = IntentManifestSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return {
    success: false,
    errors: result.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message
    }))
  };
}

// src/errors.ts
var ErrorCodes = {
  INTENT_EXPIRED: "INTENT_EXPIRED",
  INVALID_SIGNATURE: "INVALID_SIGNATURE",
  CONSTRAINT_VIOLATION: "CONSTRAINT_VIOLATION",
  PRECONDITIONS_FAILED: "PRECONDITIONS_FAILED",
  NETWORK_MISMATCH: "NETWORK_MISMATCH",
  UNSUPPORTED_VERSION: "UNSUPPORTED_VERSION",
  SERIALIZATION_ERROR: "SERIALIZATION_ERROR",
  TRANSPORT_ERROR: "TRANSPORT_ERROR",
  VALIDATION_ERROR: "VALIDATION_ERROR"
};
var IntentRailError = class _IntentRailError extends Error {
  code;
  field;
  expected;
  actual;
  constructor(details) {
    super(details.message);
    this.name = "IntentRailError";
    this.code = details.code;
    this.field = details.field;
    this.expected = details.expected;
    this.actual = details.actual;
    if (details.cause) {
      this.cause = details.cause;
    }
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, _IntentRailError);
    }
  }
  toJSON() {
    return {
      code: this.code,
      message: this.message,
      field: this.field,
      expected: this.expected,
      actual: this.actual
    };
  }
};
var IntentExpiredError = class extends IntentRailError {
  constructor(expiresAt, currentTime) {
    super({
      code: ErrorCodes.INTENT_EXPIRED,
      message: `Intent expired at ${expiresAt}${currentTime ? `, current time is ${currentTime}` : ""}`,
      field: "expires_at",
      expected: `time before ${expiresAt}`,
      actual: currentTime
    });
    this.name = "IntentExpiredError";
  }
};
var InvalidSignatureError = class extends IntentRailError {
  constructor(message = "Signature verification failed", signer) {
    super({
      code: ErrorCodes.INVALID_SIGNATURE,
      message,
      field: signer ? `signatures[${signer}]` : "signatures"
    });
    this.name = "InvalidSignatureError";
  }
};
var ConstraintViolationError = class extends IntentRailError {
  constructor(constraint, expected, actual, message) {
    super({
      code: ErrorCodes.CONSTRAINT_VIOLATION,
      message: message || `Constraint violation: ${constraint}`,
      field: constraint,
      expected,
      actual
    });
    this.name = "ConstraintViolationError";
  }
};
var PreconditionsFailedError = class extends IntentRailError {
  constructor(precondition, message) {
    super({
      code: ErrorCodes.PRECONDITIONS_FAILED,
      message: message || `Precondition failed: ${precondition}`,
      field: precondition
    });
    this.name = "PreconditionsFailedError";
  }
};
var NetworkMismatchError = class extends IntentRailError {
  constructor(expected, actual) {
    super({
      code: ErrorCodes.NETWORK_MISMATCH,
      message: `Network mismatch: expected ${expected}, got ${actual}`,
      field: "network",
      expected,
      actual
    });
    this.name = "NetworkMismatchError";
  }
};
var UnsupportedVersionError = class extends IntentRailError {
  constructor(version, supportedVersions = ["1.0"]) {
    super({
      code: ErrorCodes.UNSUPPORTED_VERSION,
      message: `Unsupported intent version: ${version}. Supported: ${supportedVersions.join(", ")}`,
      field: "intent_version",
      expected: supportedVersions.join(", "),
      actual: version
    });
    this.name = "UnsupportedVersionError";
  }
};
var SerializationError = class extends IntentRailError {
  constructor(message, cause) {
    super({
      code: ErrorCodes.SERIALIZATION_ERROR,
      message,
      cause
    });
    this.name = "SerializationError";
  }
};
var TransportError = class extends IntentRailError {
  constructor(message, cause) {
    super({
      code: ErrorCodes.TRANSPORT_ERROR,
      message,
      cause
    });
    this.name = "TransportError";
  }
};
var ValidationError = class extends IntentRailError {
  issues;
  constructor(issues) {
    super({
      code: ErrorCodes.VALIDATION_ERROR,
      message: `Validation failed: ${issues.map((i) => `${i.path}: ${i.message}`).join("; ")}`
    });
    this.name = "ValidationError";
    this.issues = issues;
  }
};

// src/canonicalize.ts
function canonicalize(value) {
  return serializeValue(value);
}
function serializeValue(value) {
  if (value === null) {
    return "null";
  }
  switch (typeof value) {
    case "boolean":
      return value ? "true" : "false";
    case "number":
      return serializeNumber(value);
    case "string":
      return serializeString(value);
    case "object":
      if (Array.isArray(value)) {
        return serializeArray(value);
      }
      return serializeObject(value);
    default:
      throw new Error(`Cannot canonicalize value of type ${typeof value}`);
  }
}
function serializeNumber(num) {
  if (!Number.isFinite(num)) {
    throw new Error("Cannot canonicalize Infinity or NaN");
  }
  return JSON.stringify(num);
}
function serializeString(str) {
  return JSON.stringify(str);
}
function serializeArray(arr) {
  const elements = arr.map((element) => serializeValue(element));
  return `[${elements.join(",")}]`;
}
function serializeObject(obj) {
  const sortedKeys = Object.keys(obj).sort();
  const pairs = sortedKeys.map((key) => {
    const value = obj[key];
    if (value === void 0) {
      return null;
    }
    return `${serializeString(key)}:${serializeValue(value)}`;
  }).filter((pair) => pair !== null);
  return `{${pairs.join(",")}}`;
}
function canonicalizeManifest(manifest) {
  const toHash = { ...manifest };
  delete toHash.signatures;
  return canonicalize(toHash);
}
function getCanonicalBytes(manifest) {
  const canonical = canonicalizeManifest(manifest);
  return new TextEncoder().encode(canonical);
}

// src/hash.ts
async function hashManifest(manifest) {
  const bytes = getCanonicalBytes(manifest);
  return hashBytes(bytes);
}
async function hashBytes(bytes) {
  const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
  return bufferToHex(new Uint8Array(hashBuffer));
}
function hashManifestSync(manifest) {
  const bytes = getCanonicalBytes(manifest);
  return hashBytesSync(bytes);
}
function hashBytesSync(bytes) {
  if (typeof globalThis.process !== "undefined" && globalThis.process.versions?.node) {
    const crypto2 = __require("crypto");
    const hash = crypto2.createHash("sha256");
    hash.update(bytes);
    return hash.digest("hex");
  }
  throw new Error("hashBytesSync is only available in Node.js. Use hashBytes() in browser.");
}
function bufferToHex(buffer) {
  return Array.from(buffer).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function hexToBuffer(hex) {
  if (hex.length % 2 !== 0) {
    throw new Error("Invalid hex string length");
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

// src/constants.ts
var INTENT_VERSION = "1.0";
var SUPPORTED_VERSIONS = ["1.0"];
var SOL_MINT = "So11111111111111111111111111111111111111112";
var SYSTEM_PROGRAM_ID = "11111111111111111111111111111111";
var TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
var ATA_PROGRAM_ID = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
var DEFAULT_BLOCKHASH_TTL_SECONDS = 60;
var MAX_BLOCKHASH_TTL_SECONDS = 150;
var MAX_COMPUTE_UNITS = 14e5;
var DEFAULT_INTENT_EXPIRY_MS = 15 * 60 * 1e3;
var INTENT_HTTP_HEADERS = {
  "Content-Type": "application/json",
  "X-Intent-Version": INTENT_VERSION,
  "Cache-Control": "no-store, max-age=0"
};
var IntentStatus = {
  PENDING: "pending",
  EXECUTED: "executed",
  FAILED: "failed",
  EXPIRED: "expired"
};

// src/utils.ts
function generateUUID() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === "x" ? r : r & 3 | 8;
    return v.toString(16);
  });
}
function nowISO() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function expiresIn(durationMs) {
  return new Date(Date.now() + durationMs).toISOString();
}
function isExpired(expiresAt) {
  return new Date(expiresAt).getTime() < Date.now();
}
function formatAmount(amount, decimals, symbol) {
  const value = BigInt(amount);
  const divisor = BigInt(10 ** decimals);
  const whole = value / divisor;
  const fraction = value % divisor;
  let formatted = whole.toString();
  if (fraction > 0) {
    const fractionStr = fraction.toString().padStart(decimals, "0");
    const trimmed = fractionStr.replace(/0+$/, "");
    if (trimmed) {
      formatted += `.${trimmed}`;
    }
  }
  return symbol ? `${formatted} ${symbol}` : formatted;
}
function parseAmount(amount, decimals) {
  const [whole, fraction = ""] = amount.split(".");
  const adjustedFraction = fraction.substring(0, decimals).padEnd(decimals, "0");
  const combined = whole + adjustedFraction;
  return combined.replace(/^0+(?=\d)/, "") || "0";
}
function isValidBase58(str) {
  return /^[1-9A-HJ-NP-Za-km-z]+$/.test(str);
}
function shortenPubkey(pubkey, chars = 4) {
  if (pubkey.length <= chars * 2 + 3) return pubkey;
  return `${pubkey.slice(0, chars)}...${pubkey.slice(-chars)}`;
}
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}
function compareAmounts(a, b) {
  const bigA = BigInt(a);
  const bigB = BigInt(b);
  if (bigA < bigB) return -1;
  if (bigA > bigB) return 1;
  return 0;
}
export {
  ATA_PROGRAM_ID,
  ActionTypeSchema,
  ActorSchema,
  ConstraintViolationError,
  ConstraintsSchema,
  CreateIntentInputSchema,
  DEFAULT_BLOCKHASH_TTL_SECONDS,
  DEFAULT_INTENT_EXPIRY_MS,
  DappInfoSchema,
  ErrorCodes,
  ExecutionHintsSchema,
  INTENT_HTTP_HEADERS,
  INTENT_VERSION,
  IntentExpiredError,
  IntentManifestSchema,
  IntentRailError,
  IntentSignatureSchema,
  IntentStatus,
  InvalidSignatureError,
  MAX_BLOCKHASH_TTL_SECONDS,
  MAX_COMPUTE_UNITS,
  MetadataSchema,
  NetworkMismatchError,
  NetworkSchema,
  PreconditionsFailedError,
  PreconditionsSchema,
  RequiredAccountSchema,
  SOL_MINT,
  SUPPORTED_VERSIONS,
  SYSTEM_PROGRAM_ID,
  SerializationError,
  SlotRangeSchema,
  TOKEN_PROGRAM_ID,
  TokenAccountPreconditionSchema,
  TokenAmountSchema,
  TransportError,
  UnsupportedVersionError,
  ValidationError,
  bufferToHex,
  canonicalize,
  canonicalizeManifest,
  compareAmounts,
  deepClone,
  expiresIn,
  formatAmount,
  generateUUID,
  getCanonicalBytes,
  hashBytes,
  hashBytesSync,
  hashManifest,
  hashManifestSync,
  hexToBuffer,
  isExpired,
  isValidBase58,
  nowISO,
  parseAmount,
  safeValidateManifest,
  shortenPubkey,
  validateManifest
};
//# sourceMappingURL=index.js.map