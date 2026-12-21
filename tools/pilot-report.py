"""Summarise de-identified pilot observations. Skip unfilled rows."""
import csv
from collections import Counter
from pathlib import Path
import sys

def summarize(path):
    learners=set()
    seen=set()
    groups={day:Counter() for day in range(1,8)}
    with Path(path).open(encoding='utf-8-sig',newline='') as f:
        for line,r in enumerate(csv.DictReader(f),2):
            if not any((r[k] or '').strip() for k in ['minutes','completed_daily','transfer','recall','blocker','would_return']):
                continue
            name=r['participant'].strip()
            day=int(r['day'])
            if not name or day not in groups or (name,day) in seen:
                raise ValueError(f'Invalid or duplicate session at row {line}')
            if r['minutes'] and not (0<=float(r['minutes'])<1440):
                raise ValueError(f'Invalid time at row {line}')
            seen.add((name,day))
            learners.add(name)
            g=groups[day]
            g['attended']+=1
            for field,allowed in [('completed_daily',('yes','no')),('transfer',('independent','assisted','unfinished')),('recall',('yes','no')),('would_return',('yes','no'))]:
                value=r[field].strip().lower()
                if value:
                    if value not in allowed: raise ValueError(f'Invalid {field} at row {line}')
                    g[field]+=1
                    g[field+'_'+value]+=1
            if r['blocker'].strip():g['blocked']+=1
    print('Observed learners',len(learners))
    if not learners:
        print('No pilot evidence recorded.')
        return
    for day,g in groups.items():
        print(f"Day {day}  attended {g['attended']}/{len(learners)}  completed {g['completed_daily_yes']}/{g['completed_daily']}  independent {g['transfer_independent']}/{g['transfer']}  assisted {g['transfer_assisted']}/{g['transfer']}  recall {g['recall_yes']}/{g['recall']}  recorded blockers {g['blocked']}")
    print('Assess recurring obstacles separately. Missing observations were excluded from outcome denominators.')
if __name__=='__main__':
    summarize(sys.argv[1])
