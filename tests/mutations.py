"""Exercise the offline Python oracle with incomplete and faulty programs.

Cases are public. Withheld below means outside the single displayed example.
Use a fixed candidate budget and record surviving candidates for later review.
"""
import collections
from functools import partial
import json
import pathlib
import subprocess
import sys
from reference import check as reference_check, matches

root = pathlib.Path(__file__).resolve().parents[1]
tally = collections.Counter()
issues = []
report = []
regressions = json.loads((root/'tools/standalone/regressions.json').read_text(encoding='utf8'))
mutants = json.loads((root/'tests/gap_mutants.json').read_text(encoding='utf8'))
assert mutants.keys() == regressions.keys() and len(mutants) == 28

def check_regression(q):
    key = str(q['id'])
    case = regressions[key]
    cases = q['cases']
    assert len(cases) == 51 and cases[-1] == dict(args=[case['input']], expected=case['expected']), key
    # Preserve the supplied function verbatim and expose it to the real grader.
    program = mutants[key] + '\nsolve = __f'
    rows = json.loads(check(dict(day=q['id'], code=program, cases=cases)))
    assert len(rows) == len(cases) and all('error' not in r for r in rows), (key, 'mutant crashed')
    assert rows[-1]['passed'] is False, (key, 'mutant survived the regression case')
    tally['regression mutants rejected'] += 1
    print(f"{key}: reference 51/51, mutant {sum(r['passed'] for r in rows)}/51, rejected on case 51")
    return ['reviewed algorithm mutation', 50]

def run(q, program, case):
    return json.loads(check(dict(day=q['id'], code=program, cases=[case])))[0]

def candidates(q):
    # Mutate the input-handling or aggregation step in the learner's script.
    code = q['source']
    if q['id'] == 1:
        for v in ['Hello Python!', 'hello, Python!', 'Hello, Python']:
            yield 'literal', f'print({v!r})'
        return
    if q["id"] > 10000:
        lines = code.splitlines()
        for i,line in enumerate(lines):
            if line.strip().startswith("v = ") and line.strip()!="v = data":
                yield "omit step "+str(i), "\n".join(lines[:i]+lines[i+1:])
    if q['args'] == 'rows' and 'v = [' in code:
        for label, mutation in [('lose last score','v[:-1]'), ('repeat first score','v[:1]+v'),
                ('one-based score','[x+1 for x in v]'),('reverse order','v[::-1]'),
                ('drop duplicates','list(dict.fromkeys(v))'),('sort too early','sorted(v)'),
                ('truncate scores','[x%10 for x in v]'),('skip first','v[1:]')]:
            pos = code.rfind('\nprint(')
            if pos >= 0:
                yield label, code[:pos]+'\nv = '+mutation+code[pos:]
    # Standalone inputs can have invariants (sorted endpoints, positive divisors).
    # Exercise stale input without introducing invalid or nonterminating programs.
    if q.get('standalone'):
        yield 'reuse first input', 'data = '+repr(q['cases'][0]['args'][0])+'\n'+code
    for j,name in enumerate([] if q.get('standalone') else map(str.strip,q['args'].split(','))):
        value=q['sample']['args'][j]
        if isinstance(value,(str,list)):
            for label, suffix in [('skip last','[:-1]'),('skip first','[1:]'),('reverse','[::-1]'),('first only','[:1]')]:
                yield label+' '+name, f'{name} = {name}{suffix}\n'+code
        elif isinstance(value, dict):
            yield 'empty lookup '+name, f'{name} = {{}}\n'+code
        elif type(value) in (int,float):
            yield 'offset '+name, f'{name} = {name} + 1\n'+code
    # Also test common output-contract errors, including preserving the wrong type.
    for label,expr in [('display representation','str(value)'),('extra nesting','[value]'),
                       ('length instead of result','len(str(value))'),('truth instead of value','bool(value)'),
                       ('drop sign','abs(value)'),('off by one','value+1')]:
        yield label, 'emit_result = print\ndef print(value):\n    emit_result('+expr+')\n'+code

misconceptions = {i:(old,new) for i,old,new in map(json.loads,(root/'tests/misconceptions.txt').read_text(encoding='utf8').splitlines())}
assert set(misconceptions)==set(range(1,101))

def semantic_check(q):
    old,new = misconceptions[q['id']]
    assert old in q['source'], q['id']
    code = q['source'].replace(old,new,1)
    mutant = q['good'].replace(json.dumps(q['source'],ensure_ascii=False),json.dumps(code,ensure_ascii=False)) if q['id']!=1 else code
    assert mutant!=q['good']
    compile(mutant,'misconception','exec')
    for i,case in enumerate(q['cases']):
        row=run(q,mutant,case)
        if 'error' not in row and not row['passed']:
            tally['daily misconception rejected']+=1
            return ['misconception',i]
    issues.append([q['id'],'misconception survived',old,new])
    print('Survived',q['id'],old,new,flush=True)
    return ['survived',None]

def inspect(q):
    cases=q['cases']
    example=q['sample']
    qid=q['id']
    assert run(q,q['good'],example)['passed'], (qid,'reference sample')
    assert not all(run(q,q['blank'],c)['passed'] for c in cases), (qid,'starter passed')
    rows=json.loads(check(dict(day=qid,code=q['good'],cases=cases)))
    assert len(rows)==len(cases) and rows, qid
    assert all(r['passed'] for r in rows), (qid,next(r for r in rows if not r['passed']))
    tally['reference cases']+=len(rows)
    if qid>10000:
        tally['workshop cases']+=len(rows)
    # A sample-only answer must succeed on the example but fail another test.
    different=next((c for c in cases if not matches(c['expected'],example['expected'])),None)
    if different:
        hardcoded='def solve(*args):\n    return '+repr(example['expected'])
        assert run(q,hardcoded,example)['passed'] and not run(q,hardcoded,different)['passed']
        tally['sample-only rejected']+=1
    else:
        tally['constant cases']+=1
    killed=[]
    for label,code in candidates(q):
        wrapper=q['good'].replace(json.dumps(q['source'],ensure_ascii=False),json.dumps(code,ensure_ascii=False)) if qid!=1 else code
        assert wrapper!=q['good'],qid
        # A crash alone does not count. Require a wrong value on a valid input.
        for i,case in enumerate(cases[:12]):
            row=run(q,wrapper,case)
            if 'error' not in row and not row['passed']:
                killed.append([label,i])
                tally[label.split(' ')[0]]+=1
                break
        if len(killed)==3:
            break
    if len(killed)!=3 or (qid>1 and not different):
        issues.append([qid,len(killed),bool(different)])
    if qid<=100:
        killed.append(semantic_check(q))
    if str(qid) in mutants:
        killed.append(check_regression(q))
    report.append([qid,killed])

# Cross-check every verdict (including incorrect programs) in the real JS comparator.
with subprocess.Popen(['node','tests/compare.cjs'],cwd=root,stdin=subprocess.PIPE) as judge:
    check = partial(reference_check, replay=judge.stdin)
    child=subprocess.Popen(['node','tests/active.cjs',sys.argv[1]],cwd=root,stdout=subprocess.PIPE,text=True,encoding='utf8')
    for line in child.stdout:
        inspect(json.loads(line))
        if len(report)%500==0: print(len(report),'checked',len(issues),'issues',flush=True)
    judge.stdin.close()
    assert judge.wait()==0
assert child.wait()==0
assert tally['regression mutants rejected'] == 28
assert tally["workshop cases"]==4028*50+28
assert len(set(r[0] for r in report))==len(report)==4500
if len(sys.argv)>2:
    pathlib.Path(sys.argv[2]).write_text(json.dumps(dict(tally=tally,issues=issues,checks=report)),encoding='utf8')
print('Graded',len(report),'tasks.',tally)
assert not issues,issues[:40]
assert tally['daily misconception rejected']==100
