#!/usr/bin/env python3
"""PnL_Inputs.xlsx → Control-sheet cells of the Excel model deliverable.
Patches ONLY input cells (levers C7–C17, drivers C51–C63 / C67–C75 / C78–C82, fill C86–C88,
S3 per-line overrides B28:C37, OPEX overrides D41:D47). Recalc happens on open (fullCalcOnLoad).
Run from 3_ENGINE/: python3 apply_inputs_xlsx.py"""
import re
from openpyxl import load_workbook
src=load_workbook('../1_INPUTS/PnL_Inputs.xlsx',data_only=True)['PnL_Inputs']
kv={}; scn={}
for r in range(5,src.max_row+1):
    k=src.cell(r,2).value
    if k: kv[str(k)]=src.cell(r,4).value
    if k and str(k) in ('odam','odan','muth','dtsc','ensv','mobi','mli','ps','bp','resaa'):
        scn[str(k)]=[src.cell(r,c).value for c in range(2,10)]
wb=load_workbook('../2_DELIVERABLES/REMAT_FY26_PnL_Forecast_Model_v1.xlsx')
ct=wb['Control']
M={'scenario':('C3',{'s1':1,'s2':2,'s3':3}),'oda.h2coll':('C7',None),'oda.magWaiver':('C8',None),
   'oda.magStart':('C9',None),'oda.spvG':('C10',None),'oda.blWaiver':('C11',None),'oda.blStart':('C12',None),
   'mob.target':('C13',None),'mob.gross':('C14',None),'mob.partner':('C15',None),'mob.indirect':('C16',None),'mob.amanah':('C17',None)}
for k,(cell,mp) in M.items():
    v=kv.get(k)
    if v in (None,''): continue
    ct[cell]=mp[str(v)] if mp else v
# engD → driver cells
d=str(kv.get('engD.json',''))
def gv(key,default=None):
    m=re.search(rf'{key}\s*:\s*([\-\d.]+)',d)
    return float(m.group(1)) if m else default
DR={'C57':'wTrain','C58':'wOut','C59':None,'C60':'wIT','C61':'wMkt','C62':'commSep','C63':'commDec',
    'C67':'odanConv','C68':'muthRamp','C69':'muthGo','C70':'dtscW','C71':'ensvW','C72':'mobiRamp',
    'C73':'mliGo','C74':'bpGo','C75':'bpLaunch','C78':'rMuth','C79':'rDtsc','C80':'rEnsv','C81':'rMobi','C82':'wBpCor',
    'C86':'fillREM','C87':'fillMUT','C88':'fillMOB'}
for cell,key in DR.items():
    if key is None: continue
    v=gv(key)
    if v is not None: ct[cell]=v
cph=gv('cphMUT')
if cph is not None: ct['D87']=cph
# OPEX S3 overrides → D41:D47
for i,cat in enumerate(('sal','rent','ga','profsvc','it','mkt','comm')):
    v=kv.get(f'opexS3.{cat}')
    ct.cell(41+i,4).value=(float(v) if v not in (None,'') else None)
# S3 per-line overrides → B28:C37 (skip engine-driven odam/mobi rows)
order=['odam','odan','muth','dtsc','ensv','mobi','mli','ps','bp','resaa']
for i,k in enumerate(order):
    if k in ('odam','mobi'): continue
    row=scn.get(k)
    if not row: continue
    ct.cell(28+i,2).value=row[6]   # S3 Rev
    if k not in ('odan','ps'):     # CoR driven for odan/ps
        ct.cell(28+i,3).value=row[7]
wb.save('../2_DELIVERABLES/REMAT_FY26_PnL_Forecast_Model_v1.xlsx')
print("Control sheet patched. NOTE: SCN S1/S2 tables live in Engine_Scenarios — S1/S2 line changes need a manual Engine_Scenarios update (see REBUILD_INSTRUCTIONS §4).")
