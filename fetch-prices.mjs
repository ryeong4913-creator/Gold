// 네이버 증권에서 금 시세를 받아 prices.json 으로 저장합니다.
// 사용: node fetch-prices.mjs [출력파일=prices.json]
// - 국내 금(KRX 금현물, 원/g, 실시간)
// - 국제 금(COMEX 금 선물 최근월물, USD/oz, 10분 지연)
// - 원/달러 환율
// 기존 파일이 있으면 history(최근 240개 시점)를 이어 붙입니다.
// daily: 국내 금 일별 종가 최근 약 1년 (트렌드 그래프용)
import { readFileSync, writeFileSync } from 'node:fs';

const OUT = process.argv[2] || 'prices.json';
const UA = { 'User-Agent': 'Mozilla/5.0' };
const num = s => Number(String(s).replace(/,/g, ''));

async function get(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) });
      if (r.ok) return await r.json();
    } catch {}
    await new Promise(r => setTimeout(r, 2000 * (i + 1)));
  }
  throw new Error('fetch failed: ' + url);
}
const detail = (cat, code) =>
  get(`https://m.stock.naver.com/front-api/marketIndex/productDetail?category=${cat}&reutersCode=${code}`)
    .then(d => d.result);

const [krx, comex, fx] = await Promise.all([
  detail('metals', 'M04020000'),
  detail('metals', 'GCcv1'),
  detail('exchange', 'FX_USDKRW'),
]);

// 일별 종가 (최근 약 1년, 60일씩 4페이지)
const daily = [];
for (let page = 1; page <= 4; page++) {
  try {
    const rows = await get(`https://api.stock.naver.com/marketindex/metals/M04020000/prices?page=${page}&pageSize=60`);
    if (!Array.isArray(rows) || !rows.length) break;
    for (const r of rows) { const g = num(r.closePrice); if (g > 0) daily.push({ d: String(r.localTradedAt).slice(0, 10), g }); }
    if (rows.length < 60) break;
  } catch { break; }
}
const seen = new Set();
const dailySorted = daily.filter(x => !seen.has(x.d) && seen.add(x.d)).sort((a, b) => a.d.localeCompare(b.d));

const now = new Date().toISOString();
const latest = {
  at: now,
  krx: { g: num(krx.closePrice), chg: num(krx.fluctuations), pct: num(krx.fluctuationsRatio), t: krx.localTradedAt, status: krx.marketStatus },
  comex: { oz: num(comex.closePrice), chg: num(comex.fluctuations), pct: num(comex.fluctuationsRatio), t: comex.localTradedAt },
  usdkrw: { v: num(fx.calcPrice || fx.closePrice), t: fx.localTradedAt },
  source: 'Naver 증권 (KRX 금현물 / COMEX 금 / 원달러 환율)',
};
if (!(latest.krx.g > 0) || !(latest.comex.oz > 0) || !(latest.usdkrw.v > 0)) throw new Error('bad data ' + JSON.stringify(latest));

let history = [];
try { history = JSON.parse(readFileSync(OUT, 'utf8')).history || []; } catch {}
history.push({ at: now, g: latest.krx.g, oz: latest.comex.oz, fx: latest.usdkrw.v });
history = history.slice(-240);

let prevDaily = [];
try { prevDaily = JSON.parse(readFileSync(OUT, 'utf8')).daily || []; } catch {}
writeFileSync(OUT, JSON.stringify({ ...latest, history, daily: dailySorted.length ? dailySorted : prevDaily }) + '\n');
console.log(JSON.stringify(latest));
