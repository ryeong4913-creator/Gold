// 내 금 통장 위젯 (iPhone · Scriptable)
// 위젯 설정의 Parameter 칸에 "보유g,원금,살때배율,팔때배율" 을 쉼표로 넣으세요.
//   예) 48.75,13630000,114,95.8
//   배율은 앱의 '시세 설정 > 현재 배율' 숫자를 그대로 쓰면 됩니다. 비우면 114 / 95.8.
const URL = 'https://raw.githubusercontent.com/ryeong4913-creator/Gold/main/prices.json';
const DON = 3.75;

const [holdG, cost, rb, rs] = ((args.widgetParameter || '0,0,114,95.8') + ',,,')
  .split(',').map(v => Number(String(v).trim()) || 0);
const RB = rb || 114, RS = rs || 95.8;

const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const GOLD = new Color('#d9a922'), INK = new Color('#1c1910'), UP = new Color('#c0182f'), DN = new Color('#1556a8');

let d;
try { d = await new Request(URL + '?t=' + Date.now()).loadJSON(); } catch (e) { d = null; }

const w = new ListWidget();
const g = new LinearGradient();
g.colors = [new Color('#f0cd5a'), new Color('#c89412')]; g.locations = [0, 1];
w.backgroundGradient = g;
w.setPadding(14, 16, 14, 16);
w.url = 'https://ryeong4913-creator.github.io/Gold/';

const txt = (s, size, opts = {}) => {
  const t = w.addText(s);
  t.font = opts.bold ? Font.heavySystemFont(size) : Font.mediumSystemFont(size);
  t.textColor = opts.color || INK; t.minimumScaleFactor = 0.6; t.lineLimit = 1;
  return t;
};

if (!d || !d.krx) {
  txt('금 시세', 13);
  txt('시세를 불러오지 못했어요', 14, { bold: true });
} else {
  const gp = d.krx.g, buy = gp * DON * RB / 100, sell = gp * DON * RS / 100;
  const chg = d.krx.chg || 0;
  const fam = config.widgetFamily || 'medium';

  txt('국내 금 1g', 12);
  txt(won(gp), fam === 'small' ? 22 : 26, { bold: true });
  txt((chg >= 0 ? '▲ ' : '▼ ') + Math.abs(chg).toLocaleString('ko-KR') + ' (' + (d.krx.pct || 0) + '%)', 12,
    { color: chg >= 0 ? UP : DN });
  w.addSpacer(6);
  txt('살 때 1돈 ' + won(buy), 13);
  txt('팔 때 1돈 ' + won(sell), 13);

  if (holdG > 0 && fam !== 'small') {
    w.addSpacer(6);
    const val = holdG / DON * sell, pl = val - cost;
    txt('보유 ' + (holdG / DON).toFixed(2) + '돈 · 지금 팔면 ' + won(val), 13, { bold: true });
    if (cost > 0) txt('손익 ' + (pl >= 0 ? '+' : '') + won(pl) + ' (' + (pl / cost * 100).toFixed(1) + '%)', 12,
      { color: pl >= 0 ? UP : DN });
  }
  w.addSpacer();
  const at = new Date(d.at);
  txt('업데이트 ' + at.toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }), 10,
    { color: new Color('#1c1910', 0.6) });
}

w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();
