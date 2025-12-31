/**
 * IntentRail Error Taxonomy
 *
 * Structured error types with codes and actionable messages.
 * Consistent across all SDKs (TypeScript, Rust, Python).
 */

export const ErrorCodes = {
  INTENT_EXPIRED: "INTENT_EXPIRED",
  INVALID_SIGNATURE: "INVALID_SIGNATURE",
  CONSTRAINT_VIOLATION: "CONSTRAINT_VIOLATION",
  PRECONDITIONS_FAILED: "PRECONDITIONS_FAILED",
  NETWORK_MISMATCH: "NETWORK_MISMATCH",
  UNSUPPORTED_VERSION: "UNSUPPORTED_VERSION",
  SERIALIZATION_ERROR: "SERIALIZATION_ERROR",
  TRANSPORT_ERROR: "TRANSPORT_ERROR",
  VALIDATION_ERROR: "VALIDATION_ERROR",
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

export interface IntentRailErrorDetails {
  code: ErrorCode;
  message: string;
  field?: string;
  expected?: string;
  actual?: string;
  cause?: Error;
}

/**
 * Base error class for all IntentRail errors.
 * Provides structured error information for debugging and user feedback.
 */
export class IntentRailError extends Error {
  readonly code: ErrorCode;
  readonly field?: string;
  readonly expected?: string;
  readonly actual?: string;

  constructor(details: IntentRailErrorDetails) {
    super(details.message);
    this.name = "IntentRailError";
    this.code = details.code;
    this.field = details.field;
    this.expected = details.expected;
    this.actual = details.actual;

    if (details.cause) {
      this.cause = details.cause;
    }

    // Maintains proper stack trace in V8 environments
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, IntentRailError);
    }
  }

  toJSON(): IntentRailErrorDetails {
    return {
      code: this.code,
      message: this.message,
      field: this.field,
      expected: this.expected,
      actual: this.actual,
    };
  }
}

/**
 * Thrown when an intent has passed its expiration time.
 */
export class IntentExpiredError extends IntentRailError {
  constructor(expiresAt: string, currentTime?: string) {
    super({
      code: ErrorCodes.INTENT_EXPIRED,
      message: `Intent expired at ${expiresAt}${currentTime ? `, current time is ${currentTime}` : ""}`,
      field: "expires_at",
      expected: `time before ${expiresAt}`,
      actual: currentTime,
    });
    this.name = "IntentExpiredError";
  }
}

/**
 * Thrown when signature verification fails.
 */
export class InvalidSignatureError extends IntentRailError {
  constructor(message = "Signature verification failed", signer?: string) {
    super({
      code: ErrorCodes.INVALID_SIGNATURE,
      message,
      field: signer ? `signatures[${signer}]` : "signatures",
    });
    this.name = "InvalidSignatureError";
  }
}

/**
 * Thrown when intent constraints are violated (e.g., max_spend exceeded).
 */
export class ConstraintViolationError extends IntentRailError {
  constructor(
    constraint: string,
    expected: string,
    actual: string,
    message?: string
  ) {
    super({
      code: ErrorCodes.CONSTRAINT_VIOLATION,
      message: message || `Constraint violation: ${constraint}`,
      field: constraint,
      expected,
      actual,
    });
    this.name = "ConstraintViolationError";
  }
}

/**
 * Thrown when preconditions are not met (e.g., required account missing).
 */
export class PreconditionsFailedError extends IntentRailError {
  constructor(precondition: string, message?: string) {
    super({
      code: ErrorCodes.PRECONDITIONS_FAILED,
      message: message || `Precondition failed: ${precondition}`,
      field: precondition,
    });
    this.name = "PreconditionsFailedError";
  }
}

/**
 * Thrown when the network doesn't match the intent's target network.
 */
export class NetworkMismatchError extends IntentRailError {
  constructor(expected: string, actual: string) {
    super({
      code: ErrorCodes.NETWORK_MISMATCH,
      message: `Network mismatch: expected ${expected}, got ${actual}`,
      field: "network",
      expected,
      actual,
    });
    this.name = "NetworkMismatchError";
  }
}

/**
 * Thrown when the intent version is not supported.
 */
export class UnsupportedVersionError extends IntentRailError {
  constructor(version: string, supportedVersions: string[] = ["1.0"]) {
    super({
      code: ErrorCodes.UNSUPPORTED_VERSION,
      message: `Unsupported intent version: ${version}. Supported: ${supportedVersions.join(", ")}`,
      field: "intent_version",
      expected: supportedVersions.join(", "),
      actual: version,
    });
    this.name = "UnsupportedVersionError";
  }
}

/**
 * Thrown when JSON serialization/deserialization fails.
 */
export class SerializationError extends IntentRailError {
  constructor(message: string, cause?: Error) {
    super({
      code: ErrorCodes.SERIALIZATION_ERROR,
      message,
      cause,
    });
    this.name = "SerializationError";
  }
}

/**
 * Thrown when network transport fails (e.g., fetching intent from URL).
 */
export class TransportError extends IntentRailError {
  constructor(message: string, cause?: Error) {
    super({
      code: ErrorCodes.TRANSPORT_ERROR,
      message,
      cause,
    });
    this.name = "TransportError";
  }
}

/**
 * Thrown when schema validation fails.
 */
export class ValidationError extends IntentRailError {
  readonly issues: Array<{ path: string; message: string }>;

  constructor(issues: Array<{ path: string; message: string }>) {
    super({
      code: ErrorCodes.VALIDATION_ERROR,
      message: `Validation failed: ${issues.map((i) => `${i.path}: ${i.message}`).join("; ")}`,
    });
    this.name = "ValidationError";
    this.issues = issues;
  }
}

