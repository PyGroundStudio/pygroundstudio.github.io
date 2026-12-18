// Stream the actual editor scripts, starters and learner-facing examples.
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window={};
require('../src/programs.js');
const p=window.programs, folder=process.argv[2];
const topics=require('../curriculum/topics.json'), seen=new Set(), sizes=Array(23).fill(0);
function emit(q){
    const source=p.answer(q),starter=p.start(q);
    if(q.topic)sizes[q.topic]++;
    console.log(JSON.stringify({id:q.id,args:q.args,starter,source,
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
const originals=require("../src/originals.js")();
const index=JSON.parse(fs.readFileSync(folder+'/workshops.json'));
for(const file of new Set(index.map(q=>q.file))){
    const pack=JSON.parse(fs.readFileSync(folder+'/'+file));
    for(const q of pack.questions){
        assert.equal(new Set(pack.inputs.map(x=>JSON.stringify(x))).size,50);
        const cases=q.outputs.map((expected,k)=>({args:[pack.inputs[k]],expected}));
        emit({...q,cases,sample:cases[q.example]});
    }
}
for(const q of originals){
    assert.equal(new Set(q.cases.map(c=>JSON.stringify(c.args))).size,50);
    emit(q);
}
assert.ok(sizes.slice(1).every(n=>n===200),sizes.join(','));
