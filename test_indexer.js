const SUI_RPC = "https://fullnode.mainnet.sui.io:443";

async function fetchTx(packageId) {
    // 1. Get the origin tx of the package
    const objRes = await fetch(SUI_RPC, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            jsonrpc: "2.0", id: 1, method: "sui_getObject",
            params: [packageId, { showPreviousTransaction: true }]
        })
    });
    const objJson = await objRes.json();
    const digest = objJson.result.data.previousTransaction;
    
    // 2. Get the tx details
    const txRes = await fetch(SUI_RPC, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            jsonrpc: "2.0", id: 2, method: "sui_getTransactionBlock",
            params: [digest, { showObjectChanges: true }]
        })
    });
    const txJson = await txRes.json();
    
    console.log(`\n=== Objects created by package ${packageId} ===`);
    const created = txJson.result.objectChanges.filter(c => c.type === 'created' || c.type === 'published');
    created.forEach(c => {
        console.log(`Type: ${c.objectType || 'package'} -> ID: ${c.objectId}`);
    });
}

async function run() {
    // Ink Sack Tasks (Riddles/Droplets)
    await fetchTx("0x0b490b62d277395afdc9b5349f93660e8672be6de9e83dca6381d300eb892e7a");
    // Ika Staking
    await fetchTx("0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553");
}
run();
