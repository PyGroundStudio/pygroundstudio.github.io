"""Verify shipped question data, reference programs and additional seeded inputs."""
import ast
import csv
import json
import pathlib
import subprocess
import sys
import re

root = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools'))
# Load compiler as a package to avoid colliding with this test's filename.
sys.path.insert(0,str(root))
from tools.standalone import specifications, examples, dump, portable
from tools import standalone
from tools.paths import COUNTS

def browser_number(value):
    """JSON.stringify serializes safe integral floats as integer literals."""
    if type(value) is float and value.is_integer() and abs(value)<2**53:
        return int(value)
    if isinstance(value,list):
        return [browser_number(x) for x in value]
    if isinstance(value,dict):
        return {k:browser_number(v) for k,v in value.items()}
    return value

def shape(source):
    if source.startswith("sql:"):
        source = "\n".join(standalone.sql_problem(source.replace("\n", "§"))[0])
    tree = ast.parse(source)
    for node in ast.walk(tree):
        if isinstance(node,ast.Name) and node.id not in vars(__import__('builtins')):
            node.id='var'
        if isinstance(node,ast.Constant):
            if isinstance(node.value,str) and re.match(r'^(SELECT|WITH)\s',node.value,re.I):
                # Keep query structure, erasing literals, schema names and aliases.
                keywords=set('select distinct with recursive as from inner left outer join cross on using where group by having order asc desc limit offset union all except intersect case when then else end is null not and or like glob between in exists over partition rows range unbounded preceding following current row filter collate nocase cast integer real text'.upper().split())
                sql=re.sub(r"'(?:''|[^'])*'|\b\d+(?:\.\d+)?\b",'?',node.value.upper())
                node.value=re.sub(r'\b[A-Z_]\w*\b',lambda m:m[0] if m[0] in keywords or sql[m.end():].lstrip().startswith('(') else '_',sql)
                node.value=''.join(node.value.split())
            else:
                node.value=type(node.value).__name__
    return ast.dump(tree)

def main(folder, report=None):
    js=(root/'src/workers/python-worker.js').read_text(encoding='utf8')
    scope={}
    exec(json.loads(re.search(r'py\.runPython\(("(?:[^"\\]|\\.)*")\);',js).group(1)),scope)
    pending={10026+sum(COUNTS[:topic-1])+i:row for topic in range(1,23)
             for i,row in enumerate(specifications(topic))}
    for topic,count in enumerate(COUNTS,1):
        rows=specifications(topic)
        assert len(rows)==count-25,('Incomplete replacement set',topic,len(rows),count-25)
        assert {row[0] for row in rows}==set('EMH'),('Missing difficulty',topic)
    assert len(pending)==3478
    catalog=json.loads((folder/'workshops.json').read_text(encoding='utf8'))
    originals={}
    for file in {item['file'] for item in catalog if item.get('standalone')}:
        pack=json.loads((folder/file).read_text(encoding='utf8'))
        for item in pack['questions']:
            if item.get('standalone'):
                originals[item['id']]=item
    assert originals.keys()==pending.keys()
    shapes={}
    audit=[]
    extra=shipped=0
    child=subprocess.Popen(['node','tests/active.cjs',str(folder.resolve())],cwd=root,stdout=subprocess.PIPE,text=True,encoding='utf8')
    for line in child.stdout:
        q=json.loads(line)
        if not q.get('standalone'): continue
        qid=q['id']
        level,title,task,domain,seeds,program,oracle=pending.pop(qid)
        if program.startswith('sql:'):
            _,starter,intro=standalone.sql_problem(program)
            assert q['starter']==starter
            task=intro+task+' Print query rows as a list of lists.'
        key=shape(q['source'])
        assert key not in shapes,(qid,title,shapes.get(key))
        shapes[key]=title
        cases=q['cases']
        original={dump(c['args'][0]) for c in cases}
        assert len(original)==len(cases)==50 + int(str(qid) in standalone.REGRESSIONS)
        calc=eval('lambda data: '+oracle,vars(standalone))
        raw=originals[qid]
        if str(qid) in standalone.REGRESSIONS:
            assert raw['inputs'][:50] == examples(domain,seeds,qid), qid
        assert raw['title']==title and raw['task']==task
        for c,v,y in zip(cases,raw['inputs'],raw['outputs'],strict=True):
            assert dump(calc(v))==dump(y),(qid,v,y)
            assert dump(browser_number([v,y]))==dump([c['args'][0],c['expected']]),(qid,c)
        other=examples(domain,'',qid+1000000,original)
        checks=[dict(args=[x],expected=calc(x)) for x in other]
        assert all(portable([c['args'],c['expected']]) for c in checks)
        rows=json.loads(scope['check'](dict(day=qid,code=q['good'],cases=cases+checks)))
        assert len(rows)==len(cases)+len(checks)
        for c,row in zip(cases+checks,rows):
            assert row['passed'],(qid,title,c,row)
        shipped+=len(cases)
        extra+=len(other)
        audit.append([qid,standalone.LEVEL[level],title,task,len(cases),len(other),
                      repr(q['sample']['args'][0]),repr(q['sample']['expected'])])
    assert child.wait()==0 and not pending, list(pending)[:10]
    if report:
        with open(report,'w',encoding='utf-8-sig',newline='') as f:
            writer=csv.writer(f)
            writer.writerow(['ID','Difficulty','Title','Problem','Shipped cases passed',
                             'Additional cases passed','Sample data','Expected Python value'])
            writer.writerows(audit)
    print(len(shapes),'programs,',shipped,'shipped cases and',extra,'additional distinct inputs passed')

if __name__=='__main__':
    main(pathlib.Path(sys.argv[1]),sys.argv[2] if len(sys.argv)>2 else None)
