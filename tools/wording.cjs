// Render the same prompt panel learners see for every active topic entry.
const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
module.exports=function verifyWording(days,bank,read){
    const ctx=vm.createContext({window:{},days,esc:String,examLink:()=>'',examFor:()=>''});
    for(const f of ['programs','course'])vm.runInContext(read('src/'+f+'.js').toString(),ctx);
    const p=ctx.window.programs;
    ctx.codeFor=p.answer;
    const audit=[],counts=new Map();
    for(const q of bank){
        const d=p.view(q),format=p.contract(q);
        const panel={querySelector:()=>null,querySelectorAll:()=>[]};
        ctx.lessonInfo(d,'description',panel);
        assert.ok(q.cases.length&&d.task.trim()&&d.title.trim(),q.id);
        assert.ok(q.cases.every(c=>c.args.length===format.inputs.length&&c.expected!==undefined),q.id);
        assert.ok(format.output&&format.inputs.every(name=>!name.endsWith('()')),q.id);
        assert.ok(panel.innerHTML.includes('Only the output is graded'),q.id);
        assert.ok(panel.innerHTML.includes(format.inputs.join(', ')),q.id);
        assert.ok(panel.innerHTML.includes(d.sample.expected_text),q.id);
        assert.ok(panel.innerHTML.includes(format.output),q.id);
        if(q.actions){
            assert.equal(q.actions.length,1);
            assert.ok(panel.innerHTML.includes(q.context),q.id);
            assert.ok(panel.innerHTML.includes(q.actions[0].slice(1)),q.id);
        }else assert.ok(panel.innerHTML.includes(d.task),q.id);
        counts.set(q.topic,1+(counts.get(q.topic)||0));
        audit.push({id:q.id,topic:q.topic,title:q.title,task:d.task,...format,
            example:d.sample.call,expected:d.sample.expected_text,cases:q.cases.length});
    }
    assert.equal(counts.size,22);
    assert.ok([...counts.values()].every(n=>n===200));
    assert.equal(new Set(audit.map(x=>x.id)).size,4400);
    const cases=id=>days[id-1].cases;
    for(const args of [[0,0,4],[0,5,0]]){
        assert.ok(cases(58).some(c=>String(c.args)===String(args)&&String(c.expected)==='0,0'));
    }
    assert.ok(cases(87).some(c=>c.expected==='Paris'&&JSON.parse(c.args[0]).source==='atlas'));
    assert.ok(cases(10495).some(c=>c.args[0]==='()['&&c.expected===2));
    assert.ok(cases(11887).some(c=>typeof c.expected==='object'&&Object.keys(c.expected).length>=2));
    assert.ok(cases(11887).some(c=>Number.isInteger(c.expected)&&c.expected>=2));
    assert.match(p.start(days[11632]),/CREATE TABLE events/);
    if(process.env.PYGROUND_WORDING_REPORT)
        fs.writeFileSync(process.env.PYGROUND_WORDING_REPORT,JSON.stringify(audit,null,2));
    console.log('Verified wording panels for',audit.length,'exercises across',counts.size,'topics');
};
