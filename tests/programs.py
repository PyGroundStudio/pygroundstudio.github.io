"""Run the examples shown to learners through the same adapter as the browser."""
import json
import pathlib
import re
import subprocess
from reference import check

root = pathlib.Path(__file__).resolve().parents[1]
script = """
global.window={};
require('./src/programs.js');
const p=window.programs, bank=require('./curriculum/topics.json');
for(const q of [...require('./curriculum/lessons.json'),...bank,...require('./src/extra-questions.js')(bank)]){
    if(q.id===1)continue;
    const answer=p.answer(q);
    if(q.id<19 && /\\bdef\\b|solve\\(/.test(answer+p.start(q)))throw Error(q.title);
    console.log(JSON.stringify([q.id,q.title,p.wrap(q,answer),q.cases]));
}
"""
child = subprocess.Popen(['node','-e',script],cwd=root,stdout=subprocess.PIPE,text=True,encoding='utf8')
failures = []
total = 0
for line in child.stdout:
    day,title,code,cases = json.loads(line)
    results = json.loads(check({'day':day,'code':code,'cases':cases}))
    failure = next((r for r in results if not r['passed']), None)
    if failure:
        failures.append((day,title,str(failure.get('error',failure.get('actual')))[:100]))
    total += len(results)
assert child.wait() == 0 and day == 4500
print('Script checks:',total,'failures:',len(failures),failures[:15])
assert not failures
