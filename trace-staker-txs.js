import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const TOP_STAKER = '0x4410b378438d8a6fd9eacf565b16615d9589b83c62f2d11a16f4e4ed95a0c3ca';

async function traceStaker() {
  console.log(`Tracing Top Staker: ${TOP_STAKER}`);
  try {
     const txs = await client.queryTransactionBlocks({
       filter: { FromAddress: TOP_STAKER },
       limit: 20,
       options: { showInput: true, showObjectChanges: true }
     });
     
     for (const tx of txs.data) {
        console.log(`TX: ${tx.digest}`);
        // Search for MoveCalls to Staking package
        if (tx.transaction?.data?.transaction?.kind === 'ProgrammableTransaction') {
           const ptb = tx.transaction.data.transaction;
           ptb.commands.forEach(cmd => {
              if (cmd.MoveCall) {
                 console.log(`- MoveCall: ${cmd.MoveCall.package}::${cmd.MoveCall.module}::${cmd.MoveCall.function}`);
                 console.log(`  Args: ${JSON.stringify(cmd.MoveCall.arguments)}`);
              }
           });
        }
     }
  } catch (err) {
    console.error('Trace failed:', err.message);
  }
}

traceStaker();
