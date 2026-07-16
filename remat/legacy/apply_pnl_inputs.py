#!/usr/bin/env python3
"""PnL_Inputs.xlsx → anchored blocks in pnl_inner.html (SCN, engD, odaS3, mobP/mobTarget, S3 OPEX seed).
Run from 3_ENGINE/: python3 apply_inputs.py"""
import json, re
from openpyxl import load_workbook
ws=load_workbook('../1_INPUTS/PnL_Inputs.xlsx',data_only=True)['PnL_Inputs']
kv={}; scn_rows=[]
for r in range(5, ws.max_row+1):
    k=ws.cell(r,2).value
    if k and '.' in str(k) or k in ('scenario','engD.json'):
        kv[str(k)]=ws.cell(r,4).value
    if k and str(k) in ('odam','odan','muth','dtsc','ensv','mobi','mli','ps','bp','resaa'):
        scn_rows.append([ws.cell(r,c).value for c in range(2,10)])
num=lambda k,d=0: float(kv.get(k) if kv.get(k) not in (None,'') else d)
SCN={s:{'rev':{},'cor':{}} for s in ('s1','s2','s3')}
for row in scn_rows:
    k=row[0]
    SCN['s1']['rev'][k]=row[2]; SCN['s1']['cor'][k]=row[3]
    SCN['s2']['rev'][k]=row[4]; SCN['s2']['cor'][k]=row[5]
    SCN['s3']['rev'][k]=row[6]; SCN['s3']['cor'][k]=row[7]
engD_raw=str(kv['engD.json']).strip()
# validate engD JSON-ish (JS object) by a tolerant parse: quote keys then json.loads
probe=re.sub(r'([{,]\s*)([A-Za-z_]\w*)\s*:', r'\1"\2":', engD_raw).replace("'",'"')
json.loads(probe)   # raises if malformed
odaS3=f"let odaS3={{h2coll:{num('oda.h2coll',879)}, magWaiver:{'true' if num('oda.magWaiver') else 'false'}, magStart:{int(num('oda.magStart',7))-1}, spvG:{num('oda.spvG')}, blWaiver:{'true' if num('oda.blWaiver') else 'false'}, blStart:{int(num('oda.blStart',7))-1}}};"
mob=f"let mobTarget={'true' if num('mob.target') else 'false'};          // Mobility revised-target cascade\nlet mobP={{gross:{num('mob.gross',57.16)},partner:{num('mob.partner',47.28)},indirect:{num('mob.indirect',11.0)},amanah:{num('mob.amanah',70.0)}}};"
opex_seed={c:kv.get(f'opexS3.{c}') for c in ('sal','rent','ga','profsvc','it','mkt','comm')}
opex_seed={k:float(v) for k,v in opex_seed.items() if v not in (None,'')}
s3def=f"const S3_DEFAULTS={{s3ovr:{{}},opex:{json.dumps(opex_seed)}}};"
scen=str(kv.get('scenario','s3')).strip()

x=open('pnl_inner.html').read()
def swap(tag, body):
    global x
    x=re.sub(rf'/\*==={tag}_START===\*/.*?/\*==={tag}_END===\*/',
             lambda m: f'/*==={tag}_START===*/\n{body}\n/*==={tag}_END===*/', x, flags=re.DOTALL)
swap('PNL_SCN','const SCN='+json.dumps(SCN)+';')
swap('PNL_ENGD','let engD='+engD_raw+';')
swap('PNL_ODAS3',odaS3)
swap('PNL_MOB',mob)
swap('PNL_S3DEF',s3def)
x=re.sub(r"let scenario\s*=\s*'\w+'", f"let scenario='{scen}'", x, count=1)
open('pnl_inner.html','w').write(x)
print("pnl_inner.html regenerated · scenario:",scen,"· S3 opex seeds:",opex_seed or 'engine')
