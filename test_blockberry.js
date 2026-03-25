import https from 'https';

const options = {
  hostname: 'api.blockberry.one',
  path: '/sui/v1/coins/0x7262fb2f7a3a14c888c438a3cd9b912469a58cf60f367352c46584262e8299aa::ika::IKA/holders?size=1&orderBy=DESC&sortBy=AMOUNT',
  method: 'GET',
  headers: {
    'Accept': 'application/json',
    'x-api-key': 'csKAzN8UiZfTG4LKtZ4FyMHIq3diPX'
  }
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log(JSON.stringify(json.content[0], null, 2));
    } catch (e) {
      console.log(data);
    }
  });
});

req.on('error', (e) => console.error(e));
req.end();
