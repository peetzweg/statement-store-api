import { Binary, FixedSizeBinary } from "polkadot-api";
import { FieldCodec, type ProofType, StatementCodec } from "../codecs/Statement";
import type { Signer, StatementConstructor, StatementPayload } from "../types";

export class Statement {
  private priority: number;
  private channel: FixedSizeBinary<32>;
  private topic1: FixedSizeBinary<32>;
  private topic2?: FixedSizeBinary<32>;
  private topic3?: FixedSizeBinary<32>;
  private topic4?: FixedSizeBinary<32>;
  private data: Uint8Array;

  messagePayload: ReturnType<typeof FieldCodec.dec>[];
  private messageBytes?: Uint8Array;
  private proof?: ProofType;

  constructor({
    priority,
    channel,
    topic1,
    topic2,
    topic3,
    topic4,
    data,
  }: StatementConstructor) {
    this.priority = priority;
    this.channel = channel;
    this.topic1 = topic1;
    this.topic2 = topic2;
    this.topic3 = topic3;
    this.topic4 = topic4;
    this.data = data;

    if (this.topic3 && !this.topic2) {
      throw new Error("Topic 3 cannot be set without topic 2");
    }
    if (this.topic4 && !this.topic3) {
      throw new Error("Topic 4 cannot be set without topic 3");
    }

    this.messagePayload = [
      {
        type: "Priority",
        value: this.priority,
      },
      {
        type: "Channel",
        value: this.channel.asHex(),
      },
      {
        type: "Topic1",
        value: this.topic1.asHex(),
      },
    ];

    if (this.topic2) {
      this.messagePayload.push({
        type: "Topic2",
        value: this.topic2.asHex(),
      });
      if (this.topic3) {
        this.messagePayload.push({
          type: "Topic3",
          value: this.topic3.asHex(),
        });
        if (this.topic4) {
          this.messagePayload.push({
            type: "Topic4",
            value: this.topic4.asHex(),
          });
        }
      }
    }

    this.messagePayload.push({
      type: "Data",
      value: Binary.fromBytes(this.data).asHex(),
    });
  }

  getMessageBytes() {
    if (!this.messageBytes) {
      this.messageBytes = StatementCodec.enc(this.messagePayload).slice(1);
    }
    return this.messageBytes;
  }

  addProof(proof: ProofType) {
    this.proof = proof;
  }

  async sign(signer: Signer) {
    const signature = await signer.sign(this.getMessageBytes());

    this.proof = {
      type: "Sr25519",
      value: {
        signature: Binary.fromBytes(signature).asHex(),
        signer: Binary.fromBytes(signer.publicKey).asHex(),
      },
    };
  }

  getEncodedStatement() {
    if (!this.proof) {
      throw new Error("Statement is not signed");
    }

    return StatementCodec.enc(this.getStatement());
  }

  getStatement() {
    if (!this.proof) {
      throw new Error("No proof provided yet");
    }

    return [
      {
        type: "AuthenticityProof",
        value: this.proof,
      },
      ...this.messagePayload,
    ] as StatementPayload;
  }
}
