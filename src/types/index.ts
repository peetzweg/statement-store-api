import type { HexString } from "@polkadot-api/substrate-bindings";
import { FixedSizeBinary } from "polkadot-api";
import type { ProofType, StatementType } from "../codecs/Statement";

export interface StatementConstructor {
  priority: number;
  channel: FixedSizeBinary<32>;
  topic1: FixedSizeBinary<32>;
  topic2?: FixedSizeBinary<32>;
  topic3?: FixedSizeBinary<32>;
  topic4?: FixedSizeBinary<32>;
  data: Uint8Array;
}

export type StatementPayload = [
  { type: "AuthenticityProof"; value: ProofType },
  { type: "Priority"; value: number },
  { type: "Channel"; value: HexString },
  { type: "Topic1"; value: HexString },
  { type: "Topic2"; value: HexString },
  { type: "Data"; value: HexString },
];

export type StatementObject = Record<
  StatementType[number]["type"],
  StatementType[number]["value"]
>;

export interface Signer {
  sign: (data: Uint8Array) => Promise<Uint8Array> | Uint8Array;
  publicKey: Uint8Array;
}
