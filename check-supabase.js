async function checkSupabase() {
  const url = 'https://qdofzkhkptxewewbkrio.supabase.co/rest/v1/ika_analytics?id=eq.1&select=data';
  const key = 'sb_publishable_adbc7VWgBl58rKy7_ory1A_-yXeKauq';
  
  try {
    const res = await fetch(url, { headers: { 'apikey': key } });
    const json = await res.json();
    console.log(JSON.stringify(json[0].data, null, 2));
  } catch (err) {
    console.error(err);
  }
}
checkSupabase();
