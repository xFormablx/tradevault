export default async (request, context) => {
  const key = process.env.ALPHA_VANTAGE_API_KEY;
  if (!key) return Response.json({ error: 'Server calendar configuration is missing.' }, { status: 503 });
  const url = `https://www.alphavantage.co/query?function=ECONOMIC_CALENDAR&apikey=${encodeURIComponent(key)}`;
  try {
    const upstream = await fetch(url, { headers: { Accept: 'application/json,text/csv;q=0.9' } });
    if (!upstream.ok) throw new Error(`Provider ${upstream.status}`);
    const text = await upstream.text();
    let events;
    try { events = JSON.parse(text); }
    catch {
      const rows = text.trim().split(/\r?\n/); const headers = rows.shift().split(',').map(s=>s.trim().toLowerCase());
      events = rows.map(line => { const vals=line.match(/("(?:[^"]|"")*"|[^,]*)/g)||[]; return Object.fromEntries(headers.map((h,i)=>[h,(vals[i]||'').replace(/^"|"$/g,'').replace(/""/g,'"')])); });
    }
    if (events.Note || events.Information || events['Error Message']) throw new Error(events.Note || events.Information || events['Error Message']);
    const list=Array.isArray(events)?events:(events.data||events.events||[]);
    const normalized=list.map((e,i)=>({
      id:e.id||`av-${i}-${e.date||e.datetime||''}`,
      title:e.event||e.name||e.title||'Economic event',
      currency:(e.currency||e.country||e.countryCode||'').toUpperCase(),
      impact:(e.impact||'low').toLowerCase(),
      date:e.date||e.datetime||e.time||e.timestamp,
      actual:e.actual||'',forecast:e.estimate||e.forecast||'',previous:e.previous||''
    })).filter(e=>e.date);
    return Response.json({ events: normalized, provider: 'Alpha Vantage', fetchedAt: new Date().toISOString() }, { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=300' } });
  } catch (error) { return Response.json({ error: 'Calendar provider unavailable.' }, { status: 502 }); }
};
