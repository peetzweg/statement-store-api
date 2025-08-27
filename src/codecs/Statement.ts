import {
  Hex,
  Struct,
  u32,
  u64,
  Variant,
  Vector,
} from "@polkadot-api/substrate-bindings";

const bytes32 = Hex(32);
const bytes64 = Hex(64);

export const Proof = Variant({
  Sr25519: Struct({
    signature: bytes64,
    signer: bytes32,
  }),
  Ed25519: Struct({
    signature: bytes64,
    signer: bytes32,
  }),
  Secp256k1Ecdsa: Struct({
    signature: Hex(65),
    signer: Hex(33),
  }),
  OnChain: Struct({
    who: bytes32,
    blockHash: bytes32,
    eventIndex: u64,
  }),
});

export const ListOfTopics = Vector(bytes32);

export const FieldCodec = Variant({
  AuthenticityProof: Proof,
  DecryptionKey: bytes32,
  Priority: u32,
  Channel: bytes32,
  Topic1: bytes32,
  Topic2: bytes32,
  Topic3: bytes32,
  Topic4: bytes32,
  Data: Hex(),
});

export const StatementCodec = Vector(FieldCodec);

export type Field = ReturnType<typeof FieldCodec.dec>;
export type StatementType = ReturnType<typeof StatementCodec.dec>;
export type ProofType = ReturnType<typeof Proof.dec>;
