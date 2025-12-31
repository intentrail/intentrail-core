/**
 * IntentRail Canonicalization
 *
 * Implements deterministic JSON canonicalization for consistent hashing.
 * This must produce identical output across TypeScript, Rust, and Python.
 *
 * Rules:
 * 1. Object keys are sorted lexicographically (Unicode code point order)
 * 2. No whitespace between tokens
 * 3. Unicode escaping follows JSON spec (no unnecessary escapes)
 * 4. Numbers are represented without unnecessary decimals
 * 5. Null values are preserved
 * 6. Arrays maintain their order
 */

type JsonValue = string | number | boolean | null | JsonObject | JsonArray;
type JsonObject = { [key: string]: JsonValue };
type JsonArray = JsonValue[];

/**
 * Canonicalize a JSON value to a deterministic string representation.
 *
 * @param value - Any JSON-serializable value
 * @returns Canonical JSON string
 */
export function canonicalize(value: JsonValue): string {
  return serializeValue(value);
}

function serializeValue(value: JsonValue): string {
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

function serializeNumber(num: number): string {
  if (!Number.isFinite(num)) {
    throw new Error("Cannot canonicalize Infinity or NaN");
  }

  // Use JSON.stringify for number serialization to match JSON spec
  // This handles scientific notation and precision correctly
  return JSON.stringify(num);
}

function serializeString(str: string): string {
  // Use JSON.stringify for proper escaping
  return JSON.stringify(str);
}

function serializeArray(arr: JsonArray): string {
  const elements = arr.map((element) => serializeValue(element));
  return `[${elements.join(",")}]`;
}

function serializeObject(obj: JsonObject): string {
  // Sort keys lexicographically (Unicode code point order)
  const sortedKeys = Object.keys(obj).sort();

  const pairs = sortedKeys.map((key) => {
    const value = obj[key];
    // Skip undefined values
    if (value === undefined) {
      return null;
    }
    return `${serializeString(key)}:${serializeValue(value)}`;
  }).filter((pair): pair is string => pair !== null);

  return `{${pairs.join(",")}}`;
}

/**
 * Canonicalize an intent manifest for hashing.
 *
 * @param manifest - The intent manifest object
 * @returns Canonical JSON string (UTF-8 compatible)
 */
export function canonicalizeManifest(manifest: unknown): string {
  // Create a copy without signatures for hashing
  const toHash = { ...manifest as JsonObject };
  delete toHash.signatures;

  return canonicalize(toHash);
}

/**
 * Get canonical bytes for hashing
 *
 * @param manifest - The intent manifest object
 * @returns UTF-8 encoded bytes of canonical JSON
 */
export function getCanonicalBytes(manifest: unknown): Uint8Array {
  const canonical = canonicalizeManifest(manifest);
  return new TextEncoder().encode(canonical);
}

