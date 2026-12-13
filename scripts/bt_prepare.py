#!/usr/bin/env python3
"""Chuẩn bị dữ liệu cho Bản tin PTKT.

Dùng: python3 scripts/bt_prepare.py <file kết quả SSI marketdata_list_stock_daily_data> [...]
- Chuyển mỗi file thành /tmp/bt/<MÃ>.json dạng [[dd/mm/yyyy, open, high, low, close, volume], ...] (cũ -> mới)
- In tóm tắt: giá, % thay đổi, MA20, MA50, RSI14, KL so TB20, đường QW, trạng thái QW, tín hiệu gần nhất.
Đường QW giống vnstock-analyzer: res/sup = cao/thấp nhất 5 phiên; vượt res[1] -> MUA, thủng sup[1] -> BÁN.
"""
import json, sys, os

def load(path):
    d = json.load(open(path))["data"]
    rows = d.get("stocks") or d.get("indices")
    key = lambda r: r["trading_date"][6:] + r["trading_date"][3:5] + r["trading_date"][:2]
    rows = sorted(rows, key=key)
    return rows[0]["symbol"], [[r["trading_date"], float(r["open"]), float(r["high"]), float(r["low"]), float(r["close"]), float(r["volume"])] for r in rows]

def summary(sym, out):
    C = [x[4] for x in out]; H = [x[2] for x in out]; L = [x[3] for x in out]; V = [x[5] for x in out]
    ma = lambda a, n: sum(a[-n:]) / n
    g = l = 0
    for i in range(1, 15):
        ch = C[i] - C[i - 1]; g += max(ch, 0) / 14; l += max(-ch, 0) / 14
    for i in range(15, len(C)):
        ch = C[i] - C[i - 1]; g = (g * 13 + max(ch, 0)) / 14; l = (l * 13 + max(-ch, 0)) / 14
    rsi = 100 - 100 / (1 + g / (l or 1e-9))
    avn = 0; last_sig = None; qw = None
    for i in range(5, len(C)):
        prev = avn
        if C[i] > max(H[i - 5:i]): avn = 1
        elif C[i] < min(L[i - 5:i]): avn = -1
        qw = min(L[i - 4:i + 1]) if avn == 1 else max(H[i - 4:i + 1])
        if prev and prev != avn: last_sig = (out[i][0], "MUA" if avn == 1 else "BÁN")
    print(f"{sym}: {out[-1][0]} đóng {C[-1]:,.0f} ({(C[-1]/C[-2]-1)*100:+.2f}%) | MA20 {ma(C,20):,.0f} MA50 {ma(C,50):,.0f} | RSI14 {rsi:.0f} | "
          f"KL/TB20 {V[-1]/ma(V,20):.2f} | GTGD TB20 {ma([a*b for a,b in zip(C,V)],20)/1e9:.1f} tỷ | QW {qw:,.0f} ({'MUA' if avn==1 else 'BÁN'}) | tín hiệu gần nhất {last_sig} | "
          f"đỉnh/đáy 60 phiên {max(H[-60:]):,.0f}/{min(L[-60:]):,.0f}")

os.makedirs("/tmp/bt", exist_ok=True)
for p in sys.argv[1:]:
    sym, out = load(p)
    json.dump(out, open(f"/tmp/bt/{sym}.json", "w"))
    summary(sym, out)
