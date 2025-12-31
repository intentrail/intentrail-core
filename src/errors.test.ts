import { describe, it, expect } from "vitest";
import {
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
  ErrorCodes,
} from "./errors.js";

describe("IntentRailError", () => {
  it("should create error with code and message", () => {
    const error = new IntentRailError({
      code: ErrorCodes.VALIDATION_ERROR,
      message: "Test error",
    });

    expect(error.code).toBe(ErrorCodes.VALIDATION_ERROR);
    expect(error.message).toBe("Test error");
    expect(error.name).toBe("IntentRailError");
  });

  it("should include optional fields", () => {
    const error = new IntentRailError({
      code: ErrorCodes.CONSTRAINT_VIOLATION,
      message: "Field error",
      field: "max_spend",
      expected: "100",
      actual: "200",
    });

    expect(error.field).toBe("max_spend");
    expect(error.expected).toBe("100");
    expect(error.actual).toBe("200");
  });

  it("should serialize to JSON", () => {
    const error = new IntentRailError({
      code: ErrorCodes.NETWORK_MISMATCH,
      message: "Network error",
      field: "network",
    });

    const json = error.toJSON();
    expect(json.code).toBe(ErrorCodes.NETWORK_MISMATCH);
    expect(json.message).toBe("Network error");
    expect(json.field).toBe("network");
  });
});

describe("IntentExpiredError", () => {
  it("should format expiration message", () => {
    const error = new IntentExpiredError("2024-01-15T10:00:00Z", "2024-01-15T11:00:00Z");
    expect(error.code).toBe(ErrorCodes.INTENT_EXPIRED);
    expect(error.message).toContain("2024-01-15T10:00:00Z");
    expect(error.message).toContain("2024-01-15T11:00:00Z");
    expect(error.name).toBe("IntentExpiredError");
  });
});

describe("InvalidSignatureError", () => {
  it("should have signature error code", () => {
    const error = new InvalidSignatureError();
    expect(error.code).toBe(ErrorCodes.INVALID_SIGNATURE);
    expect(error.name).toBe("InvalidSignatureError");
  });

  it("should include signer info", () => {
    const error = new InvalidSignatureError("Bad sig", "ABC123");
    expect(error.message).toBe("Bad sig");
    expect(error.field).toContain("ABC123");
  });
});

describe("ConstraintViolationError", () => {
  it("should include constraint details", () => {
    const error = new ConstraintViolationError("max_spend", "1000", "2000");
    expect(error.code).toBe(ErrorCodes.CONSTRAINT_VIOLATION);
    expect(error.field).toBe("max_spend");
    expect(error.expected).toBe("1000");
    expect(error.actual).toBe("2000");
  });
});

describe("PreconditionsFailedError", () => {
  it("should identify failed precondition", () => {
    const error = new PreconditionsFailedError("required_accounts[0]");
    expect(error.code).toBe(ErrorCodes.PRECONDITIONS_FAILED);
    expect(error.field).toBe("required_accounts[0]");
  });
});

describe("NetworkMismatchError", () => {
  it("should show expected vs actual network", () => {
    const error = new NetworkMismatchError("mainnet-beta", "devnet");
    expect(error.code).toBe(ErrorCodes.NETWORK_MISMATCH);
    expect(error.expected).toBe("mainnet-beta");
    expect(error.actual).toBe("devnet");
  });
});

describe("UnsupportedVersionError", () => {
  it("should list supported versions", () => {
    const error = new UnsupportedVersionError("2.0", ["1.0"]);
    expect(error.code).toBe(ErrorCodes.UNSUPPORTED_VERSION);
    expect(error.message).toContain("2.0");
    expect(error.message).toContain("1.0");
  });
});

describe("SerializationError", () => {
  it("should wrap cause error", () => {
    const cause = new Error("Parse failed");
    const error = new SerializationError("JSON parse error", cause);
    expect(error.code).toBe(ErrorCodes.SERIALIZATION_ERROR);
    expect(error.cause).toBe(cause);
  });
});

describe("TransportError", () => {
  it("should handle network errors", () => {
    const error = new TransportError("Connection refused");
    expect(error.code).toBe(ErrorCodes.TRANSPORT_ERROR);
    expect(error.message).toBe("Connection refused");
  });
});

describe("ValidationError", () => {
  it("should include validation issues", () => {
    const issues = [
      { path: "actor.wallet_pubkey", message: "Invalid base58" },
      { path: "network", message: "Required" },
    ];
    const error = new ValidationError(issues);
    expect(error.code).toBe(ErrorCodes.VALIDATION_ERROR);
    expect(error.issues).toEqual(issues);
    expect(error.message).toContain("actor.wallet_pubkey");
  });
});

