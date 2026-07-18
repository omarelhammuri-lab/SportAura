#!/usr/bin/env python3
"""Full pipeline: inputs → engines → all HTML deliverables → Excel Control → states + parity.
Run from 3_ENGINE/: python3 run_all.py"""
import subprocess, sys
for step in ('apply_cf_inputs.py','apply_pnl_inputs.py','build_all.py','apply_pnl_xlsx.py','extract_states.py','check_parity.py'):
    print(f"── {step}")
    r=subprocess.run([sys.executable,step])
    if r.returncode!=0: sys.exit(f"FAILED at {step}")
print("── pipeline complete")
