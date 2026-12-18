"""Run the exact workshop wrappers and inputs presented to learners."""
import json
import subprocess

cases = json.loads(subprocess.check_output(["node", "-e", """
const fs=require('fs'),vm=require('vm');
const data=vm.runInNewContext(fs.readFileSync('src/foundations.js','utf8')+
  '\\nfoundations.map(u=>[u.explain,u.trace,u.mistake,[u.fix,u.bug,u.answer,u.start].map((s,i)=>foundationPayload(s,i<2?u.checks:u.cases))])');
console.log(JSON.stringify(data));
"""]))
assert len(cases) == 10
for day, (explain, trace, mistake, tasks) in enumerate(cases, 1):
    assert len(' '.join([explain, trace, mistake]).split()) >= 150, day
    for index, task in enumerate(tasks):
        ns = {}
        exec(task["code"], ns)
        results = []
        for case in task['cases']:
            # A valid but incomplete starter must not earn a pass.
            actual = ns["solve"](*case["args"])
            results.append(actual == case["expected"])
        assert all(results) == (index in [0, 2]), (day, index, results)
print("10 repairs and 10 transfer tasks passed. All 20 unfinished programs rejected.")
repairs = json.loads(subprocess.check_output(["node","tests/course.cjs"]))["repairs"]
assert len(repairs) == 90
for day, pair in enumerate(repairs,11):
    for index, task in enumerate(pair):
        ns = {}
        exec(task["code"], ns)
        case, = task["cases"]
        try:
            actual = ns["solve"](*case["args"])
        except (KeyError, ValueError):
            assert index and day in (34,49), day
            continue
        assert (actual == case["expected"]) == (index == 0), (day,actual,case)
print("Days 11 through 100 passed all 90 repairs and rejected all 90 faulty examples.")
