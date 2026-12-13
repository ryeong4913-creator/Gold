-- Gold widget for Rainmeter: parses prices.json (downloaded by MeasureJSON)
-- and sets variables used by GoldWidget.ini. ASCII only on purpose.

local DON = 3.75

local function comma(n)
  local neg = n < 0
  local s = string.format('%d', math.floor(math.abs(n) + 0.5))
  local out = s:reverse():gsub('(%d%d%d)', '%1,'):reverse()
  if out:sub(1, 1) == ',' then out = out:sub(2) end
  return (neg and '-' or '') .. out
end

local function num(v)
  local x = SKIN:GetVariable(v) or ''
  return tonumber(x) or tonumber(SKIN:ParseFormula(x)) or 0
end
local function setv(k, v) SKIN:Bang('!SetVariable', k, tostring(v)) end

function Initialize() end

function Parse()
  local s = SKIN:GetMeasure('MeasureJSON'):GetStringValue() or ''
  local krx = s:match('"krx":(%b{})')
  if not krx then setv('Updated', 'error'); SKIN:Bang('!UpdateMeter', '*'); SKIN:Bang('!Redraw'); return end
  local g = tonumber(krx:match('"g":(%-?[%d%.]+)')) or 0
  local chg = tonumber(krx:match('"chg":(%-?[%d%.]+)')) or 0
  local pct = tonumber(krx:match('"pct":(%-?[%d%.]+)')) or 0
  local holdG, cost, rb, rs, days = num('HoldG'), num('Cost'), num('RB'), num('RS'), num('Days')
  if rb <= 0 then rb = 114 end
  if rs <= 0 then rs = 95.8 end
  if days <= 0 then days = 21 end

  local up, dn = '192,24,47', '21,86,168'
  setv('Price', comma(g))
  setv('Chg', (chg >= 0 and '+' or '') .. comma(chg) .. ' (' .. (pct >= 0 and '+' or '') .. string.format('%.2f', pct) .. '%)')
  SKIN:Bang('!SetOption', 'MeterChg', 'FontColor', chg >= 0 and up or dn)
  setv('Buy', comma(g * DON * rb / 100))
  setv('Sell', comma(g * DON * rs / 100))

  -- trend from daily closes
  local pts = {}
  local dblock = s:match('"daily":(%b[])') or ''
  for d, v in dblock:gmatch('"d":"([%d%-]+)","g":([%d%.]+)') do pts[#pts + 1] = { d = d, g = tonumber(v) } end
  local td = (krx:match('"t":"([%d%-]+)') or '')
  if #pts > 0 and td ~= '' then
    if pts[#pts].d == td then pts[#pts].g = g elseif td > pts[#pts].d then pts[#pts + 1] = { d = td, g = g } end
  end
  local n = math.min(#pts, days + 1)
  local W, H = num('ChartW'), num('ChartH')
  if n >= 3 then
    local seg = {}
    for i = #pts - n + 1, #pts do seg[#seg + 1] = pts[i] end
    local mx, mn = -1e18, 1e18
    for _, p in ipairs(seg) do if p.g > mx then mx = p.g end if p.g < mn then mn = p.g end end
    local pad = (mx - mn) * 0.1; if pad == 0 then pad = mx * 0.01 end
    local lo, hi = mn - pad, mx + pad
    local function X(i) return 2 + (i - 1) * (W - 6) / (#seg - 1) end
    local function Y(v) return 2 + (hi - v) / (hi - lo) * (H - 4) end
    local line = string.format('%.1f,%.1f', X(1), Y(seg[1].g))
    for i = 2, #seg do line = line .. string.format(' | LineTo %.1f,%.1f', X(i), Y(seg[i].g)) end
    local area = string.format('%.1f,%.1f | LineTo ', X(1), H) .. line .. string.format(' | LineTo %.1f,%.1f | ClosePath 1', X(#seg), H)
    local tch = seg[#seg].g - seg[1].g
    local tpc = tch / seg[1].g * 100
    setv('LinePath', line); setv('AreaPath', area)
    setv('BaseY', string.format('%.1f', Y(seg[1].g)))
    setv('LastX', string.format('%.1f', X(#seg) - 3)); setv('LastY', string.format('%.1f', Y(seg[#seg].g) - 3))
    setv('TrendColor', tch >= 0 and up or dn)
    setv('TrendPct', (tpc >= 0 and '+' or '') .. string.format('%.2f', tpc))
    setv('TrendDays', #seg - 1)
    setv('FromDate', seg[1].d:sub(6)); setv('ToDate', seg[#seg].d:sub(6))
    SKIN:Bang('!SetOption', 'MeterTrend', 'FontColor', tch >= 0 and up or dn)
  end

  -- holdings
  if holdG > 0 then
    local val = holdG / DON * g * DON * rs / 100
    setv('HoldDon', string.format('%.2f', holdG / DON)); setv('HoldGram', string.format('%.2f', holdG))
    setv('Val', comma(val))
    if cost > 0 then
      local pl = val - cost
      setv('PL', (pl >= 0 and '+' or '') .. comma(pl) .. ' (' .. (pl >= 0 and '+' or '') .. string.format('%.1f', pl / cost * 100) .. '%)')
      SKIN:Bang('!SetOption', 'MeterPL', 'FontColor', pl >= 0 and up or dn)
      SKIN:Bang('!ShowMeter', 'MeterPL')
    else SKIN:Bang('!HideMeter', 'MeterPL') end
    SKIN:Bang('!ShowMeter', 'MeterHold')
  else
    SKIN:Bang('!HideMeter', 'MeterHold'); SKIN:Bang('!HideMeter', 'MeterPL')
  end

  -- update time (UTC -> KST)
  local y, mo, d, h, mi = s:match('"at":"(%d+)%-(%d+)%-(%d+)T(%d+):(%d+)')
  if y then
    local t = os.time({ year = tonumber(y), month = tonumber(mo), day = tonumber(d), hour = tonumber(h), min = tonumber(mi) }) + 9 * 3600
    setv('Updated', os.date('%m/%d %H:%M', t))
  end
  SKIN:Bang('!UpdateMeter', '*'); SKIN:Bang('!Redraw')
end
