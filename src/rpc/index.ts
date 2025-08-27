import type { HexString } from "@polkadot-api/substrate-bindings";
import { Binary, FixedSizeBinary, type PolkadotClient } from "polkadot-api";
import { StatementCodec } from "../codecs/Statement";
import { Statement } from "../statement";
import type { StatementObject } from "../types";

const toStatementObject = async (statementBytes: Uint8Array) => {
  const decoded = StatementCodec.dec(statementBytes);

  const obj = decoded.reduce((acc: Partial<StatementObject>, d) => {
    acc[d.type] = d.value;
    return acc;
  }, {} as StatementObject);

  return {
    ...obj,
  } as StatementObject;
};

export function getStatementStoreRPCApi(client: PolkadotClient) {
  return {
    submit: (statement: Statement) => {
      return client._request<void, [HexString]>("statement_submit", [
        Binary.fromBytes(statement.getEncodedStatement()).asHex(),
      ]);
    },

    dump: async () => {
      const dump = await client._request<Uint8Array[], []>(
        "statement_dump",
        []
      );

      return Promise.all(dump.map(toStatementObject));
    },

    broadcasts: async (matchAllTopics: FixedSizeBinary<32>[]) => {
      try {
        const params = [matchAllTopics.map((t) => [...t.asBytes()])];
        // console.log({ params, matchAllTopics: matchAllTopics[0]?.asHex() });
        // console.log({ params, matchAllTopics });

        const statements = await client._request<Uint8Array[], any>(
          "statement_broadcasts",
          [params]
          // matchAllTopics[0]!.asHex(),
          // Binary.fromBytes(encoded).asHex(),
          // [Binary.fromBytes(encoded).asHex()],
          // Binary.fromBytes(
          //   ListOfTopics.enc(matchAllTopics.map((topic) => topic.asHex()))
          // ).asHex(),
        );

        return statements;
      } catch (e) {
        console.error("statement_broadcasts failed", e);
        throw e;
      }
    },

    posted: async (
      matchAllTopics: FixedSizeBinary<32>[],
      dest: FixedSizeBinary<32>
    ) => {
      const statements = await client._request<
        Uint8Array[],
        [Array<HexString>, HexString]
      >("statement_posted", [
        matchAllTopics.map((topic) => topic.asHex()),
        dest.asHex(),
      ]);
      return statements.map((s) => StatementCodec.dec(s));
    },

    postedClear: async (
      matchAllTopics: FixedSizeBinary<32>[],
      dest: FixedSizeBinary<32>
    ) => {
      const statements = await client._request<
        Uint8Array[],
        [Array<HexString>, HexString]
      >("statement_postedClear", [
        matchAllTopics.map((topic) => topic.asHex()),
        dest.asHex(),
      ]);
      return statements.map((s) => StatementCodec.dec(s));
    },

    remove: (statementHash: FixedSizeBinary<32>) => {
      return client._request<void, [HexString]>("statement_remove", [
        statementHash.asHex(),
      ]);
    },
  };
}

export type StatementStoreRPCApi = ReturnType<typeof getStatementStoreRPCApi>;
