import { z } from 'zod';

/**
 * IntentRail Type Definitions
 *
 * Core TypeScript types for the Intent Manifest specification.
 */
/** Supported Solana networks */
type Network = "mainnet-beta" | "devnet";
/** Supported intent action types */
type ActionType = "swap" | "transfer" | "mint" | "custom";
/** Token amount with mint address and base unit amount */
interface TokenAmount {
    /** Token mint address (base58) */
    mint: string;
    /** Amount in base units (lamports for SOL, smallest unit for SPL) */
    amount: string;
}
/** Actor information - who is performing the intent */
interface Actor {
    /** Wallet public key (base58 encoded) */
    wallet_pubkey: string;
}
/** Spending and receiving constraints */
interface Constraints {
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
interface RequiredAccount {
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
interface TokenAccountPrecondition {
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
interface SlotRange {
    /** Minimum slot (inclusive) */
    min?: number;
    /** Maximum slot (inclusive) */
    max?: number;
}
/** Preconditions that must be satisfied before execution */
interface Preconditions {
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
interface ExecutionHints {
    /** Compute unit limit */
    compute_unit_limit?: number;
    /** Priority fee in micro-lamports per compute unit */
    priority_fee_micro_lamports?: number;
    /** Recommended RPC endpoint */
    recommended_rpc?: string;
}
/** dApp information */
interface DappInfo {
    /** dApp name */
    name: string;
    /** dApp URL */
    url: string;
}
/** Metadata for display and tracking */
interface Metadata {
    /** dApp information */
    dapp: DappInfo;
    /** Human-readable summary for wallet display */
    human_summary: string;
    /** Optional labels for categorization */
    labels?: string[];
}
/** Signature entry */
interface IntentSignature {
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
interface IntentManifest {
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
interface CreateIntentInput {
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
type UnsignedIntentManifest = Omit<IntentManifest, "signatures">;
/** Verification result */
interface VerificationResult {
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
interface IntentSummary {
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

/**
 * IntentRail Zod Schemas
 *
 * Runtime validation schemas for Intent Manifests.
 */

/** Token amount schema */
declare const TokenAmountSchema: z.ZodObject<{
    mint: z.ZodString;
    amount: z.ZodString;
}, "strip", z.ZodTypeAny, {
    mint: string;
    amount: string;
}, {
    mint: string;
    amount: string;
}>;
/** Actor schema */
declare const ActorSchema: z.ZodObject<{
    wallet_pubkey: z.ZodString;
}, "strip", z.ZodTypeAny, {
    wallet_pubkey: string;
}, {
    wallet_pubkey: string;
}>;
/** Constraints schema */
declare const ConstraintsSchema: z.ZodObject<{
    max_spend: z.ZodArray<z.ZodObject<{
        mint: z.ZodString;
        amount: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        mint: string;
        amount: string;
    }, {
        mint: string;
        amount: string;
    }>, "many">;
    min_receive: z.ZodArray<z.ZodObject<{
        mint: z.ZodString;
        amount: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        mint: string;
        amount: string;
    }, {
        mint: string;
        amount: string;
    }>, "many">;
    allowed_programs: z.ZodArray<z.ZodString, "many">;
    forbidden_accounts: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    max_spend: {
        mint: string;
        amount: string;
    }[];
    min_receive: {
        mint: string;
        amount: string;
    }[];
    allowed_programs: string[];
    forbidden_accounts: string[];
}, {
    max_spend: {
        mint: string;
        amount: string;
    }[];
    min_receive: {
        mint: string;
        amount: string;
    }[];
    allowed_programs: string[];
    forbidden_accounts: string[];
}>;
/** Required account schema */
declare const RequiredAccountSchema: z.ZodObject<{
    pubkey: z.ZodString;
    owner: z.ZodOptional<z.ZodString>;
    data_hash: z.ZodOptional<z.ZodString>;
    must_exist: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    pubkey: string;
    must_exist: boolean;
    owner?: string | undefined;
    data_hash?: string | undefined;
}, {
    pubkey: string;
    must_exist: boolean;
    owner?: string | undefined;
    data_hash?: string | undefined;
}>;
/** Token account precondition schema */
declare const TokenAccountPreconditionSchema: z.ZodObject<{
    owner: z.ZodString;
    mint: z.ZodString;
    must_exist: z.ZodBoolean;
    create_if_missing: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    mint: string;
    owner: string;
    must_exist: boolean;
    create_if_missing?: boolean | undefined;
}, {
    mint: string;
    owner: string;
    must_exist: boolean;
    create_if_missing?: boolean | undefined;
}>;
/** Slot range schema */
declare const SlotRangeSchema: z.ZodObject<{
    min: z.ZodOptional<z.ZodNumber>;
    max: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    min?: number | undefined;
    max?: number | undefined;
}, {
    min?: number | undefined;
    max?: number | undefined;
}>;
/** Preconditions schema */
declare const PreconditionsSchema: z.ZodObject<{
    required_accounts: z.ZodArray<z.ZodObject<{
        pubkey: z.ZodString;
        owner: z.ZodOptional<z.ZodString>;
        data_hash: z.ZodOptional<z.ZodString>;
        must_exist: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        pubkey: string;
        must_exist: boolean;
        owner?: string | undefined;
        data_hash?: string | undefined;
    }, {
        pubkey: string;
        must_exist: boolean;
        owner?: string | undefined;
        data_hash?: string | undefined;
    }>, "many">;
    token_accounts: z.ZodArray<z.ZodObject<{
        owner: z.ZodString;
        mint: z.ZodString;
        must_exist: z.ZodBoolean;
        create_if_missing: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        mint: string;
        owner: string;
        must_exist: boolean;
        create_if_missing?: boolean | undefined;
    }, {
        mint: string;
        owner: string;
        must_exist: boolean;
        create_if_missing?: boolean | undefined;
    }>, "many">;
    blockhash_ttl_seconds: z.ZodNumber;
    slot_range: z.ZodOptional<z.ZodObject<{
        min: z.ZodOptional<z.ZodNumber>;
        max: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        min?: number | undefined;
        max?: number | undefined;
    }, {
        min?: number | undefined;
        max?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    required_accounts: {
        pubkey: string;
        must_exist: boolean;
        owner?: string | undefined;
        data_hash?: string | undefined;
    }[];
    token_accounts: {
        mint: string;
        owner: string;
        must_exist: boolean;
        create_if_missing?: boolean | undefined;
    }[];
    blockhash_ttl_seconds: number;
    slot_range?: {
        min?: number | undefined;
        max?: number | undefined;
    } | undefined;
}, {
    required_accounts: {
        pubkey: string;
        must_exist: boolean;
        owner?: string | undefined;
        data_hash?: string | undefined;
    }[];
    token_accounts: {
        mint: string;
        owner: string;
        must_exist: boolean;
        create_if_missing?: boolean | undefined;
    }[];
    blockhash_ttl_seconds: number;
    slot_range?: {
        min?: number | undefined;
        max?: number | undefined;
    } | undefined;
}>;
/** Execution hints schema */
declare const ExecutionHintsSchema: z.ZodObject<{
    compute_unit_limit: z.ZodOptional<z.ZodNumber>;
    priority_fee_micro_lamports: z.ZodOptional<z.ZodNumber>;
    recommended_rpc: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    compute_unit_limit?: number | undefined;
    priority_fee_micro_lamports?: number | undefined;
    recommended_rpc?: string | undefined;
}, {
    compute_unit_limit?: number | undefined;
    priority_fee_micro_lamports?: number | undefined;
    recommended_rpc?: string | undefined;
}>;
/** DApp info schema */
declare const DappInfoSchema: z.ZodObject<{
    name: z.ZodString;
    url: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    url: string;
}, {
    name: string;
    url: string;
}>;
/** Metadata schema */
declare const MetadataSchema: z.ZodObject<{
    dapp: z.ZodObject<{
        name: z.ZodString;
        url: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        name: string;
        url: string;
    }, {
        name: string;
        url: string;
    }>;
    human_summary: z.ZodString;
    labels: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    dapp: {
        name: string;
        url: string;
    };
    human_summary: string;
    labels?: string[] | undefined;
}, {
    dapp: {
        name: string;
        url: string;
    };
    human_summary: string;
    labels?: string[] | undefined;
}>;
/** Signature schema */
declare const IntentSignatureSchema: z.ZodObject<{
    signer: z.ZodString;
    signature: z.ZodString;
}, "strip", z.ZodTypeAny, {
    signer: string;
    signature: string;
}, {
    signer: string;
    signature: string;
}>;
/** Network enum */
declare const NetworkSchema: z.ZodEnum<["mainnet-beta", "devnet"]>;
/** Action type enum */
declare const ActionTypeSchema: z.ZodEnum<["swap", "transfer", "mint", "custom"]>;
/**
 * Full Intent Manifest schema
 */
declare const IntentManifestSchema: z.ZodObject<{
    intent_version: z.ZodLiteral<"1.0">;
    intent_id: z.ZodString;
    created_at: z.ZodEffects<z.ZodString, string, string>;
    expires_at: z.ZodEffects<z.ZodString, string, string>;
    chain: z.ZodLiteral<"solana">;
    network: z.ZodEnum<["mainnet-beta", "devnet"]>;
    action: z.ZodEnum<["swap", "transfer", "mint", "custom"]>;
    actor: z.ZodObject<{
        wallet_pubkey: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        wallet_pubkey: string;
    }, {
        wallet_pubkey: string;
    }>;
    constraints: z.ZodObject<{
        max_spend: z.ZodArray<z.ZodObject<{
            mint: z.ZodString;
            amount: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            mint: string;
            amount: string;
        }, {
            mint: string;
            amount: string;
        }>, "many">;
        min_receive: z.ZodArray<z.ZodObject<{
            mint: z.ZodString;
            amount: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            mint: string;
            amount: string;
        }, {
            mint: string;
            amount: string;
        }>, "many">;
        allowed_programs: z.ZodArray<z.ZodString, "many">;
        forbidden_accounts: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        max_spend: {
            mint: string;
            amount: string;
        }[];
        min_receive: {
            mint: string;
            amount: string;
        }[];
        allowed_programs: string[];
        forbidden_accounts: string[];
    }, {
        max_spend: {
            mint: string;
            amount: string;
        }[];
        min_receive: {
            mint: string;
            amount: string;
        }[];
        allowed_programs: string[];
        forbidden_accounts: string[];
    }>;
    preconditions: z.ZodObject<{
        required_accounts: z.ZodArray<z.ZodObject<{
            pubkey: z.ZodString;
            owner: z.ZodOptional<z.ZodString>;
            data_hash: z.ZodOptional<z.ZodString>;
            must_exist: z.ZodBoolean;
        }, "strip", z.ZodTypeAny, {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }, {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }>, "many">;
        token_accounts: z.ZodArray<z.ZodObject<{
            owner: z.ZodString;
            mint: z.ZodString;
            must_exist: z.ZodBoolean;
            create_if_missing: z.ZodOptional<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }, {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }>, "many">;
        blockhash_ttl_seconds: z.ZodNumber;
        slot_range: z.ZodOptional<z.ZodObject<{
            min: z.ZodOptional<z.ZodNumber>;
            max: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            min?: number | undefined;
            max?: number | undefined;
        }, {
            min?: number | undefined;
            max?: number | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        required_accounts: {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }[];
        token_accounts: {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }[];
        blockhash_ttl_seconds: number;
        slot_range?: {
            min?: number | undefined;
            max?: number | undefined;
        } | undefined;
    }, {
        required_accounts: {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }[];
        token_accounts: {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }[];
        blockhash_ttl_seconds: number;
        slot_range?: {
            min?: number | undefined;
            max?: number | undefined;
        } | undefined;
    }>;
    execution_hints: z.ZodObject<{
        compute_unit_limit: z.ZodOptional<z.ZodNumber>;
        priority_fee_micro_lamports: z.ZodOptional<z.ZodNumber>;
        recommended_rpc: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        compute_unit_limit?: number | undefined;
        priority_fee_micro_lamports?: number | undefined;
        recommended_rpc?: string | undefined;
    }, {
        compute_unit_limit?: number | undefined;
        priority_fee_micro_lamports?: number | undefined;
        recommended_rpc?: string | undefined;
    }>;
    metadata: z.ZodObject<{
        dapp: z.ZodObject<{
            name: z.ZodString;
            url: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            name: string;
            url: string;
        }, {
            name: string;
            url: string;
        }>;
        human_summary: z.ZodString;
        labels: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        dapp: {
            name: string;
            url: string;
        };
        human_summary: string;
        labels?: string[] | undefined;
    }, {
        dapp: {
            name: string;
            url: string;
        };
        human_summary: string;
        labels?: string[] | undefined;
    }>;
    signatures: z.ZodArray<z.ZodObject<{
        signer: z.ZodString;
        signature: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        signer: string;
        signature: string;
    }, {
        signer: string;
        signature: string;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    signatures: {
        signer: string;
        signature: string;
    }[];
    intent_version: "1.0";
    intent_id: string;
    created_at: string;
    expires_at: string;
    chain: "solana";
    network: "mainnet-beta" | "devnet";
    action: "swap" | "transfer" | "mint" | "custom";
    actor: {
        wallet_pubkey: string;
    };
    constraints: {
        max_spend: {
            mint: string;
            amount: string;
        }[];
        min_receive: {
            mint: string;
            amount: string;
        }[];
        allowed_programs: string[];
        forbidden_accounts: string[];
    };
    preconditions: {
        required_accounts: {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }[];
        token_accounts: {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }[];
        blockhash_ttl_seconds: number;
        slot_range?: {
            min?: number | undefined;
            max?: number | undefined;
        } | undefined;
    };
    execution_hints: {
        compute_unit_limit?: number | undefined;
        priority_fee_micro_lamports?: number | undefined;
        recommended_rpc?: string | undefined;
    };
    metadata: {
        dapp: {
            name: string;
            url: string;
        };
        human_summary: string;
        labels?: string[] | undefined;
    };
}, {
    signatures: {
        signer: string;
        signature: string;
    }[];
    intent_version: "1.0";
    intent_id: string;
    created_at: string;
    expires_at: string;
    chain: "solana";
    network: "mainnet-beta" | "devnet";
    action: "swap" | "transfer" | "mint" | "custom";
    actor: {
        wallet_pubkey: string;
    };
    constraints: {
        max_spend: {
            mint: string;
            amount: string;
        }[];
        min_receive: {
            mint: string;
            amount: string;
        }[];
        allowed_programs: string[];
        forbidden_accounts: string[];
    };
    preconditions: {
        required_accounts: {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }[];
        token_accounts: {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }[];
        blockhash_ttl_seconds: number;
        slot_range?: {
            min?: number | undefined;
            max?: number | undefined;
        } | undefined;
    };
    execution_hints: {
        compute_unit_limit?: number | undefined;
        priority_fee_micro_lamports?: number | undefined;
        recommended_rpc?: string | undefined;
    };
    metadata: {
        dapp: {
            name: string;
            url: string;
        };
        human_summary: string;
        labels?: string[] | undefined;
    };
}>;
/**
 * Create intent input schema (partial, some fields auto-generated)
 */
declare const CreateIntentInputSchema: z.ZodObject<{
    intent_id: z.ZodOptional<z.ZodString>;
    created_at: z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>;
    expires_at: z.ZodEffects<z.ZodString, string, string>;
    network: z.ZodEnum<["mainnet-beta", "devnet"]>;
    action: z.ZodEnum<["swap", "transfer", "mint", "custom"]>;
    actor: z.ZodObject<{
        wallet_pubkey: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        wallet_pubkey: string;
    }, {
        wallet_pubkey: string;
    }>;
    constraints: z.ZodObject<{
        max_spend: z.ZodArray<z.ZodObject<{
            mint: z.ZodString;
            amount: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            mint: string;
            amount: string;
        }, {
            mint: string;
            amount: string;
        }>, "many">;
        min_receive: z.ZodArray<z.ZodObject<{
            mint: z.ZodString;
            amount: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            mint: string;
            amount: string;
        }, {
            mint: string;
            amount: string;
        }>, "many">;
        allowed_programs: z.ZodArray<z.ZodString, "many">;
        forbidden_accounts: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        max_spend: {
            mint: string;
            amount: string;
        }[];
        min_receive: {
            mint: string;
            amount: string;
        }[];
        allowed_programs: string[];
        forbidden_accounts: string[];
    }, {
        max_spend: {
            mint: string;
            amount: string;
        }[];
        min_receive: {
            mint: string;
            amount: string;
        }[];
        allowed_programs: string[];
        forbidden_accounts: string[];
    }>;
    preconditions: z.ZodObject<{
        required_accounts: z.ZodArray<z.ZodObject<{
            pubkey: z.ZodString;
            owner: z.ZodOptional<z.ZodString>;
            data_hash: z.ZodOptional<z.ZodString>;
            must_exist: z.ZodBoolean;
        }, "strip", z.ZodTypeAny, {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }, {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }>, "many">;
        token_accounts: z.ZodArray<z.ZodObject<{
            owner: z.ZodString;
            mint: z.ZodString;
            must_exist: z.ZodBoolean;
            create_if_missing: z.ZodOptional<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }, {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }>, "many">;
        blockhash_ttl_seconds: z.ZodNumber;
        slot_range: z.ZodOptional<z.ZodObject<{
            min: z.ZodOptional<z.ZodNumber>;
            max: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            min?: number | undefined;
            max?: number | undefined;
        }, {
            min?: number | undefined;
            max?: number | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        required_accounts: {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }[];
        token_accounts: {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }[];
        blockhash_ttl_seconds: number;
        slot_range?: {
            min?: number | undefined;
            max?: number | undefined;
        } | undefined;
    }, {
        required_accounts: {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }[];
        token_accounts: {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }[];
        blockhash_ttl_seconds: number;
        slot_range?: {
            min?: number | undefined;
            max?: number | undefined;
        } | undefined;
    }>;
    execution_hints: z.ZodOptional<z.ZodObject<{
        compute_unit_limit: z.ZodOptional<z.ZodNumber>;
        priority_fee_micro_lamports: z.ZodOptional<z.ZodNumber>;
        recommended_rpc: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        compute_unit_limit?: number | undefined;
        priority_fee_micro_lamports?: number | undefined;
        recommended_rpc?: string | undefined;
    }, {
        compute_unit_limit?: number | undefined;
        priority_fee_micro_lamports?: number | undefined;
        recommended_rpc?: string | undefined;
    }>>;
    metadata: z.ZodObject<{
        dapp: z.ZodObject<{
            name: z.ZodString;
            url: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            name: string;
            url: string;
        }, {
            name: string;
            url: string;
        }>;
        human_summary: z.ZodString;
        labels: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        dapp: {
            name: string;
            url: string;
        };
        human_summary: string;
        labels?: string[] | undefined;
    }, {
        dapp: {
            name: string;
            url: string;
        };
        human_summary: string;
        labels?: string[] | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    expires_at: string;
    network: "mainnet-beta" | "devnet";
    action: "swap" | "transfer" | "mint" | "custom";
    actor: {
        wallet_pubkey: string;
    };
    constraints: {
        max_spend: {
            mint: string;
            amount: string;
        }[];
        min_receive: {
            mint: string;
            amount: string;
        }[];
        allowed_programs: string[];
        forbidden_accounts: string[];
    };
    preconditions: {
        required_accounts: {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }[];
        token_accounts: {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }[];
        blockhash_ttl_seconds: number;
        slot_range?: {
            min?: number | undefined;
            max?: number | undefined;
        } | undefined;
    };
    metadata: {
        dapp: {
            name: string;
            url: string;
        };
        human_summary: string;
        labels?: string[] | undefined;
    };
    intent_id?: string | undefined;
    created_at?: string | undefined;
    execution_hints?: {
        compute_unit_limit?: number | undefined;
        priority_fee_micro_lamports?: number | undefined;
        recommended_rpc?: string | undefined;
    } | undefined;
}, {
    expires_at: string;
    network: "mainnet-beta" | "devnet";
    action: "swap" | "transfer" | "mint" | "custom";
    actor: {
        wallet_pubkey: string;
    };
    constraints: {
        max_spend: {
            mint: string;
            amount: string;
        }[];
        min_receive: {
            mint: string;
            amount: string;
        }[];
        allowed_programs: string[];
        forbidden_accounts: string[];
    };
    preconditions: {
        required_accounts: {
            pubkey: string;
            must_exist: boolean;
            owner?: string | undefined;
            data_hash?: string | undefined;
        }[];
        token_accounts: {
            mint: string;
            owner: string;
            must_exist: boolean;
            create_if_missing?: boolean | undefined;
        }[];
        blockhash_ttl_seconds: number;
        slot_range?: {
            min?: number | undefined;
            max?: number | undefined;
        } | undefined;
    };
    metadata: {
        dapp: {
            name: string;
            url: string;
        };
        human_summary: string;
        labels?: string[] | undefined;
    };
    intent_id?: string | undefined;
    created_at?: string | undefined;
    execution_hints?: {
        compute_unit_limit?: number | undefined;
        priority_fee_micro_lamports?: number | undefined;
        recommended_rpc?: string | undefined;
    } | undefined;
}>;
/**
 * Validate an intent manifest
 */
declare function validateManifest(data: unknown): z.infer<typeof IntentManifestSchema>;
/**
 * Safe validation that returns a result object instead of throwing
 */
declare function safeValidateManifest(data: unknown): {
    success: boolean;
    data?: z.infer<typeof IntentManifestSchema>;
    errors?: Array<{
        path: string;
        message: string;
    }>;
};

/**
 * IntentRail Error Taxonomy
 *
 * Structured error types with codes and actionable messages.
 * Consistent across all SDKs (TypeScript, Rust, Python).
 */
declare const ErrorCodes: {
    readonly INTENT_EXPIRED: "INTENT_EXPIRED";
    readonly INVALID_SIGNATURE: "INVALID_SIGNATURE";
    readonly CONSTRAINT_VIOLATION: "CONSTRAINT_VIOLATION";
    readonly PRECONDITIONS_FAILED: "PRECONDITIONS_FAILED";
    readonly NETWORK_MISMATCH: "NETWORK_MISMATCH";
    readonly UNSUPPORTED_VERSION: "UNSUPPORTED_VERSION";
    readonly SERIALIZATION_ERROR: "SERIALIZATION_ERROR";
    readonly TRANSPORT_ERROR: "TRANSPORT_ERROR";
    readonly VALIDATION_ERROR: "VALIDATION_ERROR";
};
type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];
interface IntentRailErrorDetails {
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
declare class IntentRailError extends Error {
    readonly code: ErrorCode;
    readonly field?: string;
    readonly expected?: string;
    readonly actual?: string;
    constructor(details: IntentRailErrorDetails);
    toJSON(): IntentRailErrorDetails;
}
/**
 * Thrown when an intent has passed its expiration time.
 */
declare class IntentExpiredError extends IntentRailError {
    constructor(expiresAt: string, currentTime?: string);
}
/**
 * Thrown when signature verification fails.
 */
declare class InvalidSignatureError extends IntentRailError {
    constructor(message?: string, signer?: string);
}
/**
 * Thrown when intent constraints are violated (e.g., max_spend exceeded).
 */
declare class ConstraintViolationError extends IntentRailError {
    constructor(constraint: string, expected: string, actual: string, message?: string);
}
/**
 * Thrown when preconditions are not met (e.g., required account missing).
 */
declare class PreconditionsFailedError extends IntentRailError {
    constructor(precondition: string, message?: string);
}
/**
 * Thrown when the network doesn't match the intent's target network.
 */
declare class NetworkMismatchError extends IntentRailError {
    constructor(expected: string, actual: string);
}
/**
 * Thrown when the intent version is not supported.
 */
declare class UnsupportedVersionError extends IntentRailError {
    constructor(version: string, supportedVersions?: string[]);
}
/**
 * Thrown when JSON serialization/deserialization fails.
 */
declare class SerializationError extends IntentRailError {
    constructor(message: string, cause?: Error);
}
/**
 * Thrown when network transport fails (e.g., fetching intent from URL).
 */
declare class TransportError extends IntentRailError {
    constructor(message: string, cause?: Error);
}
/**
 * Thrown when schema validation fails.
 */
declare class ValidationError extends IntentRailError {
    readonly issues: Array<{
        path: string;
        message: string;
    }>;
    constructor(issues: Array<{
        path: string;
        message: string;
    }>);
}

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
type JsonObject = {
    [key: string]: JsonValue;
};
type JsonArray = JsonValue[];
/**
 * Canonicalize a JSON value to a deterministic string representation.
 *
 * @param value - Any JSON-serializable value
 * @returns Canonical JSON string
 */
declare function canonicalize(value: JsonValue): string;
/**
 * Canonicalize an intent manifest for hashing.
 *
 * @param manifest - The intent manifest object
 * @returns Canonical JSON string (UTF-8 compatible)
 */
declare function canonicalizeManifest(manifest: unknown): string;
/**
 * Get canonical bytes for hashing
 *
 * @param manifest - The intent manifest object
 * @returns UTF-8 encoded bytes of canonical JSON
 */
declare function getCanonicalBytes(manifest: unknown): Uint8Array;

/**
 * IntentRail Hashing
 *
 * SHA-256 hashing for intent manifests.
 * Uses Web Crypto API for cross-platform compatibility.
 */
/**
 * Compute SHA-256 hash of intent manifest.
 *
 * @param manifest - The intent manifest object
 * @returns Promise resolving to hex-encoded hash
 */
declare function hashManifest(manifest: unknown): Promise<string>;
/**
 * Compute SHA-256 hash of bytes.
 *
 * @param bytes - Input bytes
 * @returns Promise resolving to hex-encoded hash
 */
declare function hashBytes(bytes: Uint8Array): Promise<string>;
/**
 * Synchronous hash computation using Node.js crypto.
 * Falls back to Web Crypto if running in browser.
 */
declare function hashManifestSync(manifest: unknown): string;
/**
 * Synchronous hash computation for bytes.
 */
declare function hashBytesSync(bytes: Uint8Array): string;
/**
 * Convert Uint8Array to hex string
 */
declare function bufferToHex(buffer: Uint8Array): string;
/**
 * Convert hex string to Uint8Array
 */
declare function hexToBuffer(hex: string): Uint8Array;

/**
 * IntentRail Constants
 *
 * Shared constants and configuration values.
 */
/** Current manifest version */
declare const INTENT_VERSION: "1.0";
/** Supported manifest versions */
declare const SUPPORTED_VERSIONS: readonly ["1.0"];
/** Native SOL mint address (all zeros, special case) */
declare const SOL_MINT = "So11111111111111111111111111111111111111112";
/** System Program ID */
declare const SYSTEM_PROGRAM_ID = "11111111111111111111111111111111";
/** Token Program ID */
declare const TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
/** Associated Token Account Program ID */
declare const ATA_PROGRAM_ID = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
/** Default blockhash TTL in seconds */
declare const DEFAULT_BLOCKHASH_TTL_SECONDS = 60;
/** Maximum allowed blockhash TTL in seconds */
declare const MAX_BLOCKHASH_TTL_SECONDS = 150;
/** Maximum compute units on Solana */
declare const MAX_COMPUTE_UNITS = 1400000;
/** Default intent expiry duration in milliseconds (15 minutes) */
declare const DEFAULT_INTENT_EXPIRY_MS: number;
/** HTTP headers for serving intent manifests */
declare const INTENT_HTTP_HEADERS: {
    readonly "Content-Type": "application/json";
    readonly "X-Intent-Version": "1.0";
    readonly "Cache-Control": "no-store, max-age=0";
};
/** Intent status values for polling endpoints */
declare const IntentStatus: {
    readonly PENDING: "pending";
    readonly EXECUTED: "executed";
    readonly FAILED: "failed";
    readonly EXPIRED: "expired";
};
type IntentStatusType = (typeof IntentStatus)[keyof typeof IntentStatus];

/**
 * IntentRail Utilities
 *
 * Helper functions for common operations.
 */
/**
 * Generate a UUIDv4
 * Uses crypto.randomUUID when available, fallback for older environments.
 */
declare function generateUUID(): string;
/**
 * Get current ISO timestamp
 */
declare function nowISO(): string;
/**
 * Create expiration timestamp from now + duration
 */
declare function expiresIn(durationMs: number): string;
/**
 * Check if a timestamp has expired
 */
declare function isExpired(expiresAt: string): boolean;
/**
 * Format amount with decimals for display
 */
declare function formatAmount(amount: string, decimals: number, symbol?: string): string;
/**
 * Parse amount string to base units
 */
declare function parseAmount(amount: string, decimals: number): string;
/**
 * Validate base58 string format
 */
declare function isValidBase58(str: string): boolean;
/**
 * Shorten a public key for display
 */
declare function shortenPubkey(pubkey: string, chars?: number): string;
/**
 * Deep clone an object (JSON-safe only)
 */
declare function deepClone<T>(obj: T): T;
/**
 * Compare two token amounts
 * Returns: -1 if a < b, 0 if equal, 1 if a > b
 */
declare function compareAmounts(a: string, b: string): number;

export { ATA_PROGRAM_ID, type ActionType, ActionTypeSchema, type Actor, ActorSchema, ConstraintViolationError, type Constraints, ConstraintsSchema, type CreateIntentInput, CreateIntentInputSchema, DEFAULT_BLOCKHASH_TTL_SECONDS, DEFAULT_INTENT_EXPIRY_MS, type DappInfo, DappInfoSchema, type ErrorCode, ErrorCodes, type ExecutionHints, ExecutionHintsSchema, INTENT_HTTP_HEADERS, INTENT_VERSION, IntentExpiredError, type IntentManifest, IntentManifestSchema, IntentRailError, type IntentRailErrorDetails, type IntentSignature, IntentSignatureSchema, IntentStatus, type IntentStatusType, type IntentSummary, InvalidSignatureError, MAX_BLOCKHASH_TTL_SECONDS, MAX_COMPUTE_UNITS, type Metadata, MetadataSchema, type Network, NetworkMismatchError, NetworkSchema, type Preconditions, PreconditionsFailedError, PreconditionsSchema, type RequiredAccount, RequiredAccountSchema, SOL_MINT, SUPPORTED_VERSIONS, SYSTEM_PROGRAM_ID, SerializationError, type SlotRange, SlotRangeSchema, TOKEN_PROGRAM_ID, type TokenAccountPrecondition, TokenAccountPreconditionSchema, type TokenAmount, TokenAmountSchema, TransportError, type UnsignedIntentManifest, UnsupportedVersionError, ValidationError, type VerificationResult, bufferToHex, canonicalize, canonicalizeManifest, compareAmounts, deepClone, expiresIn, formatAmount, generateUUID, getCanonicalBytes, hashBytes, hashBytesSync, hashManifest, hashManifestSync, hexToBuffer, isExpired, isValidBase58, nowISO, parseAmount, safeValidateManifest, shortenPubkey, validateManifest };
