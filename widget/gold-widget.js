// 내 금 통장 위젯 (iPhone · Scriptable)
// 위젯 설정의 Parameter 칸에 "보유g,원금,살때배율,팔때배율,그래프기간" 을 쉼표로 넣으세요.
//   예) 48.75,13630000,114,95.8,21
//   배율은 앱의 '시세 설정 > 현재 배율' 숫자를 그대로 쓰면 됩니다. 비우면 114 / 95.8.
//   그래프기간은 거래일 수: 5=1주, 21=1개월(기본), 63=3개월, 250=1년.
// 크기: 작은 위젯 = 시세+미니 그래프 / 중간 = 시세+그래프+보유 / 큰 위젯 = 전부 크게
const URL = 'https://raw.githubusercontent.com/ryeong4913-creator/Gold/main/prices.json';
const APP = 'https://ryeong4913-creator.github.io/Gold/';
const DON = 3.75;

const [holdG, cost, rb, rs, days] = ((args.widgetParameter || '') + ',,,,')
  .split(',').map(v => Number(String(v).trim()) || 0);
const RB = rb || 114, RS = rs || 95.8, N = days || 21;
const PERIOD = N <= 5 ? '1주' : N <= 21 ? '1개월' : N <= 63 ? '3개월' : N <= 130 ? '6개월' : '1년';

const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const INK = new Color('#1c1910'), MUT = new Color('#1c1910', 0.62);
const UP = new Color('#c0182f'), DN = new Color('#1556a8');

let d = null;
try { d = await new Request(URL + '?t=' + Date.now()).loadJSON(); } catch (e) {}

const fam = config.widgetFamily || 'medium';
const w = new ListWidget();
const bg = new LinearGradient();
bg.colors = [new Color('#f0cd5a'), new Color('#c89412')]; bg.locations = [0, 1];
w.backgroundGradient = bg;
w.setPadding(12, 14, 12, 14);
w.url = APP;

function txt(stack, s, size, o = {}) {
  const t = stack.addText(s);
  t.font = o.bold ? Font.heavySystemFont(size) : Font.mediumSystemFont(size);
  t.textColor = o.color || INK; t.minimumScaleFactor = 0.55; t.lineLimit = 1;
  return t;
}

// 시세 흐름 그래프 이미지
function chart(pts, W, H, color) {
  const dc = new DrawContext();
  dc.size = new Size(W, H); dc.opaque = false; dc.respectScreenScale = true;
  const v = pts.map(p => p.g), mx = Math.max(...v), mn = Math.min(...v);
  const pad = (mx - mn) * 0.1 || mx * 0.01, lo = mn - pad, hi = mx + pad;
  const X = i => 3 + i * (W - 10) / (pts.length - 1), Y = g => 3 + (hi - g) / (hi - lo) * (H - 6);
  const line = pts.map((p, i) => new Point(X(i), Y(p.g)));
  // 기간 시작가 점선 대신 옅은 기준선
  const base = new Path(); base.move(new Point(3, Y(v[0]))); base.addLine(new Point(W - 3, Y(v[0])));
  dc.addPath(base); dc.setStrokeColor(new Color('#1c1910', 0.22)); dc.setLineWidth(1); dc.strokePath();
  // 영역
  const area = new Path(); area.move(new Point(X(0), H)); area.addLines(line); area.addLine(new Point(X(pts.length - 1), H)); area.closeSubpath();
  dc.addPath(area); dc.setFillColor(new Color(color.hex, 0.18)); dc.fillPath();
  // 선
  const p = new Path(); p.addLines(line);
  dc.addPath(p); dc.setStrokeColor(color); dc.setLineWidth(2.2); dc.strokePath();
  // 마지막 점
  const l = line[line.length - 1];
  dc.setFillColor(color); dc.fillEllipse(new Rect(l.x - 3, l.y - 3, 6, 6));
  return dc.getImage();
}

function series() {
  let s = (d.daily || []).map(x => ({ d: x.d, g: +x.g })).filter(x => x.g > 0);
  const td = String(d.krx.t || '').slice(0, 10);
  if (s.length && td) { if (s[s.length - 1].d === td) s[s.length - 1].g = d.krx.g; else if (td > s[s.length - 1].d) s.push({ d: td, g: d.krx.g }); }
  if (s.length < 3) s = (d.history || []).map(h => ({ d: h.at, g: +h.g }));
  return s.slice(-(N + 1));
}

if (!d || !d.krx) {
  txt(w, '금 시세', 13);
  txt(w, '시세를 불러오지 못했어요', 14, { bold: true });
} else {
  const gp = d.krx.g, buy = gp * DON * RB / 100, sell = gp * DON * RS / 100, chg = d.krx.chg || 0;
  const s = series();
  const tch = s.length > 1 ? s[s.length - 1].g - s[0].g : 0, tpc = s.length > 1 ? tch / s[0].g * 100 : 0;
  const tcol = tch >= 0 ? UP : DN;
  const trendLabel = PERIOD + ' ' + (tch >= 0 ? '▲' : '▼') + Math.abs(tpc).toFixed(1) + '%';
  const at = new Date(d.at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const val = holdG / DON * sell, pl = val - cost;

  if (fam === 'small') {
    txt(w, '국내 금 1g', 11, { color: MUT });
    txt(w, won(gp), 20, { bold: true });
    txt(w, (chg >= 0 ? '▲' : '▼') + Math.abs(chg).toLocaleString('ko-KR') + ' (' + (d.krx.pct || 0) + '%)', 11, { color: chg >= 0 ? UP : DN });
    w.addSpacer(4);
    if (s.length > 2) { const im = w.addImage(chart(s, 140, 46, tcol)); im.imageSize = new Size(140, 46); }
    w.addSpacer(2);
    txt(w, trendLabel, 10, { color: tcol, bold: true });
  } else {
    const top = w.addStack(); top.layoutHorizontally();
    // 왼쪽: 시세
    const L = top.addStack(); L.layoutVertically(); L.size = new Size(fam === 'large' ? 0 : 138, 0);
    txt(L, '국내 금 1g', 11, { color: MUT });
    txt(L, won(gp), 22, { bold: true });
    txt(L, (chg >= 0 ? '▲ ' : '▼ ') + Math.abs(chg).toLocaleString('ko-KR') + ' (' + (d.krx.pct || 0) + '%)', 11, { color: chg >= 0 ? UP : DN });
    L.addSpacer(6);
    txt(L, '살 때 1돈 ' + won(buy), 12);
    txt(L, '팔 때 1돈 ' + won(sell), 12);
    top.addSpacer(10);
    // 오른쪽: 트렌드
    const R = top.addStack(); R.layoutVertically();
    txt(R, trendLabel, 12, { color: tcol, bold: true });
    R.addSpacer(2);
    const cw = fam === 'large' ? 140 : 160, ch = fam === 'large' ? 60 : 64;
    if (s.length > 2 && fam !== 'large') { const im = R.addImage(chart(s, cw, ch, tcol)); im.imageSize = new Size(cw, ch); }
    if (holdG > 0 && fam !== 'large') {
      R.addSpacer(3);
      txt(R, '보유 ' + (holdG / DON).toFixed(2) + '돈 · ' + won(val), 11, { bold: true });
      if (cost > 0) txt(R, '손익 ' + (pl >= 0 ? '+' : '') + won(pl) + ' (' + (pl / cost * 100).toFixed(1) + '%)', 10, { color: pl >= 0 ? UP : DN });
    }
    if (fam === 'large') {
      w.addSpacer(8);
      if (s.length > 2) { const im = w.addImage(chart(s, 310, 130, tcol)); im.imageSize = new Size(310, 130); }
      const ax = w.addStack(); ax.layoutHorizontally();
      txt(ax, String(s[0].d).slice(5, 10), 9, { color: MUT }); ax.addSpacer(); txt(ax, String(s[s.length - 1].d).slice(5, 10), 9, { color: MUT });
      if (holdG > 0) {
        w.addSpacer(8);
        txt(w, '보유 ' + (holdG / DON).toFixed(2) + '돈 (' + holdG.toFixed(2) + 'g)', 13, { bold: true });
        txt(w, '지금 팔면 ' + won(val), 13);
        if (cost > 0) txt(w, '손익 ' + (pl >= 0 ? '+' : '') + won(pl) + ' (' + (pl / cost * 100).toFixed(1) + '%)', 12, { color: pl >= 0 ? UP : DN });
      }
    }
    w.addSpacer();
    txt(w, '업데이트 ' + at, 9, { color: MUT });
  }
}

w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();
