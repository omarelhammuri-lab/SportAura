#!/usr/bin/env python3
"""Reads 1_INPUTS/Scenario_Inputs.xlsx → regenerates SCENARIO_DEFS inside cf_inner.html
between /*===SCENARIO_DEFS_START===*/ and /*===SCENARIO_DEFS_END===*/, then rebuilds the wrapper.
Run from 3_ENGINE/: python3 apply_inputs.py"""
import json, re
from openpyxl import load_workbook

wb=load_workbook('../1_INPUTS/Scenario_Inputs.xlsx', data_only=True)
ws=wb['Scenario_Inputs']
vals={}
for r in range(5, ws.max_row+1):
    k=ws.cell(r,2).value
    if not k or str(k).startswith('#'): continue
    vals[str(k).strip()]=(ws.cell(r,4).value, ws.cell(r,5).value)

def build(side):
    ix=0 if side=='A' else 1
    v=lambda k: vals[k][ix]
    num=lambda k: float(v(k) or 0)
    rev={k.split('.')[1]:num(k) for k in vals if k.startswith('rev.')}
    cor={k.split('.')[1]:num(k) for k in vals if k.startswith('cor.')}
    opex_raw={k.split('.')[1]:v(k) for k in vals if k.startswith('opex.')}
    opex=None if all(x in (None,'') for x in opex_raw.values()) else {k:float(x) for k,x in opex_raw.items() if x not in (None,'')}
    capex={}
    for k in vals:
        if k.startswith('capex.') and k.endswith('.v'):
            item=k.split('.')[1]
            capex[item]=[num(k), str(v(f'capex.{item}.f') or 'cash')]
    return {"label":str(v('meta.label')),"sub":str(v('meta.sub')),
            "rev":rev,"cor":cor,"opex":opex,"capex":capex,
            "uccc":[num('uccc.v'),str(v('uccc.f') or 'cash')],
            "amanah":{"h2_total":num('amanah.h2_total'),"stl2":num('amanah.stl2'),
                      "cash":num('amanah.cash'),"month":str(v('amanah.month')),
                      "settle_pct":num('amanah.settle_pct')}}

defs={"A":build('A'),"B":build('B')}
blob="/*===SCENARIO_DEFS_START===*/\nconst SCENARIO_DEFS="+json.dumps(defs,ensure_ascii=False,indent=1)+";\n/*===SCENARIO_DEFS_END===*/"
cf=open('cf_inner.html').read()
new=re.sub(r'/\*===SCENARIO_DEFS_START===\*/.*?/\*===SCENARIO_DEFS_END===\*/', lambda m: blob, cf, flags=re.DOTALL)
assert new!=cf or blob in cf, "anchors not found"
open('cf_inner.html','w').write(new)
print("SCENARIO_DEFS regenerated:")
print(" A:",defs['A']['label'],"| B:",defs['B']['label'])
if defs['A']['amanah']!=defs['B']['amanah']:
    print(" NOTE: AMANAH differs between scenarios — engine wiring for per-scenario AMANAH must be added (see REBUILD_INSTRUCTIONS §5).")
