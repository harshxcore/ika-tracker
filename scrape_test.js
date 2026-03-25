import https from 'https';

const options = {
  hostname: 'suiscan.xyz',
  path: '/api/sui-backend/mainnet/api/coins/0x7262fb2f7a3a14c888c438a3cd9b912469a58cf60f367352c46584262e8299aa::ika::IKA/holders?page=0&size=100&sortBy=AMOUNT&orderBy=DESC',
  method: 'GET',
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    'Accept': 'application/json'
  }
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    console.log(`Status: ${res.statusCode}`);
    console.log(data.substring(0, 500));
  });
});

req.on('error', (e) => console.error(e));
req.end();
