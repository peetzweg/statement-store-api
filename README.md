# statement-store-api draft

## Usage

### Basic Statement Operations

```typescript
import {
  Statement,
  getStatementStoreRPCApi,
} from "statement-store-api";

  const client = // PolkadotClient
  const statementStoreApi =  getStatementStoreRPCApi(client);

  // create, sign & submit statement to the statement-store
  const statement =  new Statement({
      priority: 1,
      channel: "0x3751d7a3166aac1b9b0132eba383424dd8374ad89fc54bf136623d9ceae9cac9",
      topic1: "0x706f703a67616d653a7470632020202020202020202020202020202000000015",
      data: new Uint8Array([1, 2, 3])
  });

  const signer = // ~PolkadotSigner
  await statement.sign(signer);
  await statementApi.submit(statement);

  // read statement-store
  await statement.dump();
  await statement.broadcasts(["0x706f703a67616d653a7470632020202020202020202020202020202000000015"])


  // Unsure about their usage
  await statement.posted(/* missing args*/)
  await statement.postedClear(/* missing args*/)

  // Untested
  await statement.remove()

```


## Open Issues

+ can't use `PolkadotSigner` to sign Statements, as `PolkadotSigner` is not able to sign raw bytes
+ if an account is able to submit a statement to the store is determined by a runtime call done by the rpc endpoint, this should be done by the api itself to check if allowed and get the most transparent error.
+ `posted()`, `postedClear()`, `remove()` tbd


## Resources


+ https://github.com/paritytech/polkadot-sdk/blob/e7ca25fe2b29434a62df8f493a7b4f63f6bc71c7/substrate/primitives/statement-store/src/lib.rs#L485-L518


+ https://github.com/paritytech/polkadot-sdk/blob/e7ca25fe2b29434a62df8f493a7b4f63f6bc71c7/substrate/primitives/statement-store/src/lib.rs#L189-L216
