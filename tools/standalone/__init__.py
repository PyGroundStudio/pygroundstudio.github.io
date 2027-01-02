"""Compile independently specified problems. No learner code runs during generation."""
import ast
import itertools
import json
import math
import operator
import random
import re
import statistics
import collections
import functools
import fractions
import decimal
import datetime
import string
import unicodedata
from pathlib import Path

ROOT=Path(__file__).parent
LEVEL={'E':'Easy','M':'Medium','H':'Hard'}
def dump(x):
    return json.dumps(x,sort_keys=True,allow_nan=False,ensure_ascii=False,separators=(',',':'))

def specifications(topic):
    source=ROOT/f'{topic:02}.txt'
    if not source.exists():
        return []
    rows=[]
    for line in source.read_text(encoding='utf8').splitlines():
        if not line or line.startswith('#'): continue
        fields=line.split('~')
        if len(fields)!=7:
            raise ValueError((source,line))
        rows.append(fields)
    return rows

def examples(domain,seeds,seed,exclude=None):
    rng=random.Random(seed)
    def text(alphabet,low=0,high=16,sep=''):
        return sep.join(rng.choice(alphabet) for _ in range(rng.randint(low,high)))
    def rows(*columns,low=0,high=9):
        return [[rng.choice(col) if not callable(col) else col() for col in columns]
                for _ in range(rng.randint(low,high))]
    env=dict(globals(),r=rng.randint,pick=rng.choice,sample=rng.sample,rng=rng,text=text,rows=rows)
    seen={}
    def add(v):
        if not exclude or dump(v) not in exclude:
            seen.setdefault(dump(v),v)
    for v in json.loads('['+seeds+']'):
        add(v)
    expr=compile(domain,'domain','eval')
    for i in range(3000):
        if len(seen)>=50: break
        env['i']=i
        add(eval(expr,env))
    if exclude is None and len(seen)!=50:raise ValueError(('input coverage',domain,len(seen)))
    return list(seen.values())

def portable(value):
    if isinstance(value,list): return all(map(portable,value))
    if isinstance(value,dict): return all(map(portable,value.values()))
    return not isinstance(value,(float,int)) or abs(value)<2**53

def sql_problem(program):
    schema,query=program[4:].split('§')
    tables=schema.split(';')
    intro=['import sqlite3',"db = sqlite3.connect(':memory:')"]
    for i,table in enumerate(tables):
        name,columns=table[:-1].split('(')
        assert table.endswith(')') and name.isidentifier()
        placeholders=','.join('?' for _ in columns.split(','))
        rows='data' if len(tables)==1 else f'data[{i}]'
        intro.extend([f'db.execute("CREATE TABLE {table}")',
                      f'db.executemany("INSERT INTO {name} VALUES ({placeholders})", {rows})'])
    def body(sql):
        return intro+['try:', '    sql = """'+sql+'"""',
                      '    rows = [list(row) for row in db.execute(sql)]',
                      'finally:', '    db.close()']
    starter='\n'.join(body('-- Write your SQLite query here')+['print(rows)',''])
    desc='The starter loads '+('data into ' if len(tables)==1 else 'the lists in data in order into ')+', '.join(tables)+'. '
    return body(query)+['rows'],starter,desc

REGRESSIONS=json.loads((ROOT/'regressions.json').read_text(encoding='utf8'))

def compile_one(qid,topic,row):
    level,title,task,domain,seeds,program,oracle=row
    assert seeds and '→' not in title and program!=oracle
    inputs=examples(domain,seeds,qid)
    # Append after generation so all 50 existing cases and the sample stay intact.
    regression=REGRESSIONS.get(str(qid))
    if regression is not None:
        inputs.append(regression['input'])
    parts=program.split('§')
    extra={}
    if topic==9 and program.startswith('sql:'):
        parts,extra['starter'],intro=sql_problem(program)
        task=intro+task+' Print query rows as a list of lists.'
    # Early returns and nonlocal bindings need the enclosing function in the editor.
    try:
        compile('\n'.join(parts), title, 'exec')
    except SyntaxError:
        extra['requiresFunction']=True
    parts[-1]='return '+parts[-1]
    solution='\n'.join(parts)
    scope={}
    exec('def reference(data):\n    '+solution.replace('\n','\n    '),scope)
    other=eval('lambda data: '+oracle,globals())
    results=[]
    for v in inputs:
        actual=scope['reference'](json.loads(dump(v)))
        expected=other(json.loads(dump(v)))
        if dump(actual)!=dump(expected) or type(actual)!=type(expected):
            raise ValueError((qid,title,v,actual,expected))
        if not portable([v,actual]) or actual!=json.loads(dump(actual)):
            raise ValueError(('nonportable result',qid,title,v))
        results.append(expected)
    if regression is not None and dump(results[-1])!=dump(regression['expected']):
        raise ValueError(('regression answer mismatch',qid,results[-1]))
    assert len(set(map(dump,results)))>=2,(title,'constant')
    # The statement supplies its own input contract. Show a second, contrasting example.
    example=next((i for i,x in enumerate(results) if i and x!=results[0]),0)
    hint='Check this boundary case on paper. For data = '+repr(inputs[0])+', the expected result is '+repr(results[0])+'.'
    return dict(id=qid,topic=topic,title=title,difficulty=LEVEL[level],task=task,
                args='data',inputs=inputs,outputs=results,solution=solution,
                lesson=hint,example=example,standalone=True,**extra)

def compile_replacements(topic,offset):
    tasks=[]
    for j,row in enumerate(specifications(topic)):
        try:
            tasks.append(compile_one(offset+j,topic,row))
        except Exception as error:
            raise ValueError((topic,j+1,row[1],str(error))) from error
    return tasks

if __name__=='__main__':
    import sys
    sys.path.insert(0,str(ROOT.parent))
    from paths import COUNTS
    for n in map(int,sys.argv[1:]):
        print(n,len(compile_replacements(n,10026+sum(COUNTS[:n-1]))))
