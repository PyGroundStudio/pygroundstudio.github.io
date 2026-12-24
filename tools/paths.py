"""Compile the topic workshops. Each edge can be used in only one direction.
The published selection is pinned. Updating a definition requires review of its
expected results. Source expressions are trusted repository code, never learner input.
"""
import hashlib, itertools, json, random, sys
from pathlib import Path
from collections import Counter
from functools import lru_cache

HERE = Path(__file__).resolve().parent
COUNTS = [188,188,186,182,187,178,189,183,178,187,188,191,179,183,181,178,179,179,179,179,178,188]
PIN = HERE/'path-map.txt'

def dump(x):
    return json.dumps(x,ensure_ascii=False,separators=(',', ':'),allow_nan=False,sort_keys=True)

def digest(x):
    return hashlib.sha256(dump(x).encode()).hexdigest()

def inputs(topic, expr):
    rng=random.Random(topic+2131)
    env=dict(r=rng.randint, pick=rng.choice, sample=rng.sample, rng=rng)
    exec('from datetime import date,timedelta',env)
    values=[]
    for i in range(1000):
        env.update(i=i, n=[1,2,3,4,6,7,9,5][i%8])
        a=eval(expr,env)
        if a not in values:
            values.append(a)
        if len(values)==50:
            return values
    raise ValueError(('input diversity',topic,len(values)))

def block(text):
    return text.replace('; ', '\n').replace('§','\n')

def compile_topic(topic,lines,needed,plan,all_signatures):
    desc,expr,setup=lines[0].split('~')
    setup=block(setup)
    env={}
    exec(setup,env)
    samples=inputs(topic,expr)
    steps=[]
    for line in lines[1:]:
        title,request,body=line.split('~')
        terminal=title.startswith('!')
        title=title.lstrip('!')
        code=block(body)
        fn=eval('lambda v: '+code,env)
        steps.append((title,request,code,terminal,fn))
    def apply(i,values):
        return [steps[i][-1](v) for v in values]
    singles=[apply(i,samples) for i in range(len(steps))]
    def rounded(values):
        if topic in (15,16,17):
            # Different math libraries can leave a tiny residual on either side
            # of zero. Normalize signed zero after rounding, before hashing.
            return [[0.0 if isinstance(y,float) and y==0 else y
                     for y in (round(x,4) for x in row)] for row in values]
        return values
    def fingerprint(values):
        return digest(rounded(values))
    unique=set()
    def accept(path,values):
        key=fingerprint(values)
        if key in unique or key in all_signatures or len({dump(x) for x in values})<4:
            return False
        if len(path)>1:
            # Defeat shortcuts that skip a stage, including order-only no-ops.
            if any(sum(a!=b for a,b in zip(rounded(values),rounded(singles[j])))<8 for j in path):
                return False
            if key in basic:
                return False
        return True
    basic={fingerprint(x) for x in singles+[samples]}
    results=[]
    def add(path,values):
        key=fingerprint(values)
        unique.add(key)
        all_signatures.add(key)
        results.append((path,rounded(values)))
    if plan is None:
        for i,values in enumerate(singles):
            if accept([i],values) and values!=samples:
                add([i],values)
        rng=random.Random(131*topic)
        pairs=list(itertools.combinations(range(len(steps)),2))
        rng.shuffle(pairs)
        used=Counter()
        candidates=[]
        for a,b in pairs:
            options=[(a,b),(b,a)]
            rng.shuffle(options)
            for i,j in options:
                if steps[i][3]:
                    continue
                values=apply(j,singles[i])
                if accept([i,j],values):
                    candidates.append(([i,j],values))
                    break
        while candidates and len(results)<needed:
            pick=min(range(len(candidates)),key=lambda k:sum(used[j] for j in candidates[k][0]))
            path,values=candidates.pop(pick)
            if fingerprint(values) not in unique:
                add(path,values)
                used.update(path)
        if len(results)!=needed:
            print('Insufficient distinct tasks',topic,len(results),needed,flush=True)
    else:
        for path,expected in plan:
            values=singles[path[0]]
            for i in path[1:]:
                values=apply(i,values)
            assert accept(path,values) and fingerprint(values)==expected,(topic,path)
            add(path,values)
        assert len(results)==needed
    return desc,setup,samples,steps,results,[rounded(group) for group in singles]

def compile_bank(folder,select=False):
    if __package__:
        from .standalone import compile_replacements
    else:
        from standalone import compile_replacements
    emitted=set()
    replaced=0
    definitions=(HERE/'workshops.txt').read_text(encoding='utf8').strip().split('\n@')
    pinned=None if select else PIN.read_text(encoding='utf8').splitlines()
    catalog=[]
    signatures=set()
    ledger=[]
    for topic,definition in enumerate(definitions,1):
        lines=definition.strip().lstrip('@').splitlines()
        count=COUNTS[topic-1]
        plan=None if select else [json.loads(line) for line in pinned[len(catalog):len(catalog)+count]]
        desc,setup,samples,steps,results,singles=compile_topic(topic,lines,count,plan,signatures)
        questions=[]
        for path,values in results:
            ledger.append(dump([path,digest(values)]))
            title=' → '.join(steps[i][0] for i in path)
            code=[setup] if setup else []
            code.append('v = data')
            for i in path:
                code.append('v = '+steps[i][2])
            code.append('return [round(x,4) for x in v]' if topic in (15,16,17) else 'return v')
            actions=[steps[i][1] for i in path]
            qid=10001+len(catalog)
            context={
                12242:'The list data contains [arrival, duration] jobs. Group them without scheduling a worker.',
                13313:'The passages in data are already ranked. Each passage is a list of lowercase terms. Keep both passage order and term order.',
                13685:'The list data contains YYYY-MM-DD strings. Use the first date as day zero.'
            }.get(qid,desc)
            task=context+' '+actions[0][0].upper()+actions[0][1:]+'.'+(' Then '+actions[1]+'.' if len(path)>1 else '')
            if 'print ' not in actions[0].lower():
                task+=' Print the final result.'
            stage=steps[path[0]]
            example=next((n for n in (3,4,5,6,7,8,1) if values[n] and stage[-1](samples[n])!=samples[n]),4)
            hint=('Work through the first instruction on the example. Its intermediate result should be '+repr(stage[-1](samples[example]))+'. Apply the next instruction to that result.' if len(path)>1 else 'For a second check, try '+repr(samples[1])+'. Compare your result with '+repr(values[1])+'.')
            # Account for the subject and reasoning required, even on single tasks.
            advanced=topic in (5,6,9,13,14,16,17)
            length=sum(len(steps[i][2]) for i in path)
            if len(path)==1:
                level='Hard' if length>135 else 'Medium' if advanced or length>75 else 'Easy'
            else:
                level='Hard' if length>145 or (advanced and (steps[path[-1]][3] or length>110)) else 'Easy' if not advanced and length<=65 else 'Medium'
            # Give each exercise a counterexample beyond the demonstration.
            # Compare a plausible incomplete pipeline against the final result.
            skip = (qid % 2) if len(path)==2 else 0
            partial = singles[path[1-skip]] if len(path)==2 else samples
            choices = [n for n,v in enumerate(values) if n!=example and v!=partial[n]]
            witness = min(choices,key=lambda n:len(dump([samples[n],values[n],partial[n]])))
            diagnosis = dict(case=witness, incomplete=partial[witness], skipped=skip)
            questions.append(dict(id=qid,topic=topic,title=title,task=task,context=context,actions=actions,lesson=hint,diagnosis=diagnosis,solution='\n'.join(code),difficulty=level,example=example,outputs=values,args='data'))
            catalog.append(dict(id=qid,topic=topic,title=title,difficulty=level))
        start=len(catalog)-count
        for index,item in enumerate(compile_replacements(topic,10026+start),25):
            if index>=count or len(results[index][0])!=2 or questions[index]['id']!=item['id']:
                raise ValueError(('Unexpected replacement slot',item['id']))
            questions[index]=item
            catalog[start+index].update(title=item['title'],difficulty=item['difficulty'],standalone=True)
            replaced+=1
        for q in questions:
            key=digest(q['outputs'])
            if key in emitted: raise ValueError(('Duplicate output series',q['id']))
            emitted.add(key)
        body=dict(inputs=samples,questions=questions)
        file=f'applied-{topic+100}-{digest(body)[:16]}.json'
        (folder/file).write_text(dump(body),encoding='utf8')
        for item in catalog[-len(results):]:
            item['file']=file
    if select and len(ledger)==4028:
        PIN.write_text('\n'.join(ledger)+'\n',encoding='utf8')
    if not select:
        assert len(ledger)==len(signatures)==4028 and ledger==pinned
    (folder/'workshops.json').write_text(dump(catalog),encoding='utf8')
    print(replaced,'standalone problems,',3478-replaced,'combined drills remaining')
    print('Workshop bank',len(catalog),len(signatures),'distinct results',flush=True)

if __name__=='__main__':
    compile_bank(Path(sys.argv[1]),'--select' in sys.argv)
