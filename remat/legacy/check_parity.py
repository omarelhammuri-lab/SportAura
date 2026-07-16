#!/usr/bin/env python3
"""Extract S1/S2/S3 FY totals from the standalone HTML and from the Excel model (recalc'd),
print side by side, flag deltas > 0.5. Run from 3_ENGINE/."""
from playwright.sync_api import sync_playwright
import subprocess, json, os
subprocess.run(['python3','/mnt/skills/public/xlsx/scripts/recalc.py','../2_DELIVERABLES/REMAT_FY26_PnL_Forecast_Model_v1.xlsx'],capture_output=True)
from openpyxl import load_workbook
ws=load_workbook('../2_DELIVERABLES/REMAT_FY26_PnL_Forecast_Model_v1.xlsx',data_only=True)['P&L']
XL={sc:{'rev':ws.cell(48,2+i).value,'cor':ws.cell(49,2+i).value,'opex':ws.cell(51,2+i).value} for i,sc in enumerate(('s1','s2','s3'))}
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page()
    page.goto('file://'+os.path.abspath('../2_DELIVERABLES/REMAT_FY26_PnL_Forecast_v1.html')); page.wait_for_timeout(5000)
    fr=page.main_frame
    HT={}
    for sc in ('s1','s2','s3'):
        fr.evaluate(f"scenario='{sc}';render()"); page.wait_for_timeout(300)
        HT[sc]=fr.evaluate("(()=>{const T=totals();return {rev:T.rev.fy,cor:T.cor.fy,opex:T.opex.fy};})()")
    b.close()
bad=0
for sc in ('s1','s2','s3'):
    for k in ('rev','cor','opex'):
        h,x=HT[sc][k],XL[sc][k]
        d=abs((h or 0)-(x or 0))
        flag='' if d<0.5 else '  ← DELTA'
        if d>=0.5: bad+=1
        print(f"{sc} {k:5} html={h:10.1f} xlsx={x:10.1f}{flag}")
print("PARITY:", "OK" if bad==0 else f"{bad} deltas — reconcile before shipping (known: +3.2 CoR on S1/S2, HTML newer)")
