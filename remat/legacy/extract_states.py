#!/usr/bin/env python3
"""Playwright scrape of both scenarios from the built wrapper → states.json
(waterfall, monthly, per-line rev/cor/opex/capex, facilities). Feeds the deck & Excel updates.
Run from 3_ENGINE/: python3 extract_states.py"""
from playwright.sync_api import sync_playwright
import json, os
URL='file://'+os.path.abspath('../2_DELIVERABLES/REMAT_FY26_The Simulation Model — CEO Session.html')
def snap(cf,page):
    wf=cf.evaluate("""(()=>{const c=Chart.getChart(document.getElementById('wf-highlevel'));
      const d0=c.data.datasets[0].data,d1=c.data.datasets[1].data;const r=v=>Math.round(v*10)/10;
      return {open:r(d0[0][1]),inn:r((d0[1][1]-d0[1][0])+(d1[1]?d1[1][1]-d1[1][0]:0)),
              out:r((d0[2][1]-d0[2][0])+(d1[2]?d1[2][1]-d1[2][0]:0)),close:r(d0[3][1])};})()""")
    mon=cf.evaluate("(()=>{const c=Chart.getChart(document.getElementById('ch'));return c.data.datasets.find(d=>d.label==='Scenario').data.map(v=>Math.round((Array.isArray(v)?v[1]:v)*10)/10);})()")
    opex=cf.evaluate("""(()=>{const m=calcMonthly();return OPEX_OUT_LINES.map(l=>{
      const baseH2=l.bucket?(m.opxBuckets[l.bucket]?m.opxBuckets[l.bucket].sim:0):((parseFloat(g(l.input).value)||0)*FM);
      const carry=(pipeCarryOn&&OPEX_PIPE[l.id])?OPEX_PIPE[l.id].exp:0;
      return {id:l.id,h2:Math.round((baseH2+carry)*10)/10};});})()""")
    capex=cf.evaluate("CAPEX_CATEGORIES.map(c=>({id:c.id,h2:Math.round(parseFloat(g('cxo-sl-'+c.id).value)*10)/10,fin:(g('cxo-fin-'+c.id)||g('cxfin-'+c.id)||{}).value}))")
    rev=cf.evaluate("Object.assign({},revOverrideH2)"); cor=cf.evaluate("Object.assign({},corOverrideH2)")
    uccc=cf.evaluate("parseFloat(g('uc-capex').value)")
    mtl2=cf.evaluate("(document.body.innerText.match(/MTL II[^\\d]*([\\d.]+)\\s*\\/\\s*300/)||[])[1]")
    return {'wf':wf,'monthly':mon[6:],'opex':opex,'capex':capex,'rev':rev,'cor':cor,'uccc':uccc,'mtl2':mtl2}
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={"width":1700,"height":2400})
    errs=[]; page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL); page.wait_for_timeout(7000)
    cf=[f for f in page.frames if f!=page.main_frame][0]
    out={}
    for sc,fn in [('A','loadScenarioA()'),('B','loadScenarioB()')]:
        cf.evaluate(fn); page.wait_for_timeout(1100); out[sc]=snap(cf,page)
    # reproducibility gate
    cf.evaluate("loadScenarioA()"); page.wait_for_timeout(1100)
    assert snap(cf,page)==out['A'], "Scenario A not reproducible!"
    b.close()
    out['_errors']=errs
    json.dump(out,open('states.json','w'),indent=1)
    print(json.dumps({k:(v['wf'] if isinstance(v,dict) and 'wf' in v else v) for k,v in out.items()},indent=1))
