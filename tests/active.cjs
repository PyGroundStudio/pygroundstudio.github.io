// Stream the actual editor scripts, starters and learner-facing examples.
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window={};
require('../src/programs.js');
const p=window.programs, folder=process.argv[2];
const topics=require('../curriculum/topics.json'), seen=new Set(), sizes=Array(23).fill(0);
function emit(q){
    const source=p.answer(q),starter=p.start(q);
    if(q.standalone){
        const view=p.view({...q,sample:{...q.sample,call:'solve(data)'}});
        assert.equal(p.answer(view),source,'Solution panel mismatch '+q.id);
        assert.equal(p.start(view),starter,'Starter mismatch '+q.id);
        assert.equal(view.task,q.task,'Prompt changed '+q.id);
        assert.ok(!p.legacy(source),'Reference triggers legacy execution '+q.id);
    }
    if(q.topic)sizes[q.topic]++;
    console.log(JSON.stringify({id:q.id,standalone:!!q.standalone,args:q.args,starter,source,
        good:q.id===1?source:p.wrap(q,source),blank:q.id===1?starter:p.wrap(q,starter),
        cases:q.cases,sample:q.sample || q.cases[0]}));
}
for(const d of require('../curriculum/lessons.json')){
    seen.add(JSON.stringify([d.args,d.task.trim(),d.solution.trim()]));
    emit(d);
}
for(const q of [...topics,...require('../src/extra-questions.js')(topics)]){
    const key=JSON.stringify([q.args,q.task.trim(),q.solution.trim()]);
    if(!seen.has(key)&&!q.title.includes(' · '))emit(q);
    seen.add(key);
}
const regressions=require('../tools/standalone/regressions.json');
const originals=require("../src/originals.js")();
const index=JSON.parse(fs.readFileSync(folder+'/workshops.json'));
for(const file of new Set(index.map(q=>q.file))){
    const pack=JSON.parse(fs.readFileSync(folder+'/'+file));
    for(const q of pack.questions){
        const inputs=q.inputs??pack.inputs;
        const count=Object.hasOwn(regressions,q.id)?51:50;
        assert.equal(inputs.length,count,q.id);
        assert.equal(q.outputs.length,count,q.id);
        assert.equal(new Set(inputs.map(x=>JSON.stringify(x))).size,count,q.id);
        const cases=q.outputs.map((expected,k)=>({args:[inputs[k]],expected}));
        if(q.standalone){
            assert.ok(q.inputs && !q.actions);
            emit({...q,cases,sample:cases[q.example]});
            continue;
        }
        const probe=q.diagnosis;
        assert.ok(probe && probe.case!==q.example && q.actions[probe.skipped]);
        assert.notDeepEqual(probe.incomplete,cases[probe.case].expected);
        emit({...q,cases,sample:cases[q.example]});
    }
}
for(const q of originals){
    assert.equal(new Set(q.cases.map(c=>JSON.stringify(c.args))).size,50);
    emit(q);
}
assert.ok(sizes.slice(1).every(n=>n===200),sizes.join(','));
