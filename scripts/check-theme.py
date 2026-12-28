#!/usr/bin/env python3
"""Checks every --ion-color-*-rgb in src/theme/variables.scss matches its hex, and that
src/app has no colour literals (acceptance criteria 1 and 2 of docs/plans/ui-rebrand.md)."""
import re,sys,pathlib
bad=0
css=pathlib.Path('src/theme/variables.scss').read_text()
for blk in re.split(r'(?=/\*\* \w+ \*\*/)',css):
    vals=dict(re.findall(r'--ion-([\w-]+): ([^;]+);',blk))
    for k,v in vals.items():
        if k.endswith('-rgb') and k[:-4] in vals and vals[k[:-4]].startswith('#'):
            h=vals[k[:-4]].lstrip('#'); exp=', '.join(str(int(h[i:i+2],16)) for i in (0,2,4))
            if exp!=v: print(f'rgb mismatch --ion-{k}: {v} != {exp}'); bad+=1
lit=re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\((?!var\()|(?<![-\w])(white|black|gray|grey)(?![-\w])|:\s*(green|red|blue)\b')
for p in pathlib.Path('src/app').rglob('*'):
    if p.suffix in ('.scss','.html','.ts') and '.spec.' not in p.name and 'sandbox' not in str(p):
        for i,l in enumerate(p.read_text().splitlines(),1):
            if l.strip().startswith('//'): continue
            if lit.search(l): print(f'colour literal {p}:{i}: {l.strip()}'); bad+=1
print('theme-check:', 'FAIL' if bad else 'ok'); sys.exit(1 if bad else 0)
