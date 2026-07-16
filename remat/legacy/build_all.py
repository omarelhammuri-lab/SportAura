#!/usr/bin/env python3
"""One-shot suite build: both engines → wrapper (CEO simulator) + standalone P&L HTML.
Run from 3_ENGINE/: python3 build_all.py"""
import base64, shutil
doc=open('wrapper_template.html').read()
doc=doc.replace('{{B64_CF}}', base64.b64encode(open('cf_inner.html','rb').read()).decode())
doc=doc.replace('{{B64_PL}}', base64.b64encode(open('pnl_inner.html','rb').read()).decode())
open('../2_DELIVERABLES/REMAT_FY26_The Simulation Model — CEO Session.html','w').write(doc)
shutil.copy('pnl_inner.html','../2_DELIVERABLES/REMAT_FY26_PnL_Forecast_v1.html')
print(f"CEO simulator wrapper built ({len(doc)//1024} KB) + standalone P&L HTML")
