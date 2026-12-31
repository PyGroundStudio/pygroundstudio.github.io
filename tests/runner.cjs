const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

function fixture(){
    const instances=[];
    class Worker {
        constructor(url){
            this.url=url;instances.push(this);
            queueMicrotask(()=>this.onmessage({data:{ready:true}}));
        }
        terminate(){this.terminated=true}
        postMessage(request){
            assert.deepEqual(request.cases.map(c=>c.args),[[]]);
            assert.ok(!Object.hasOwn(request.cases[0],'expected'));
            assert.ok(!Object.hasOwn(request,'python_sample'));
            this.request=request;
            const {id,code}=request;
            const results=[{call:'No input',value:code,actual:String(code)}];
            const deliver=data=>this.onmessage({data});
            queueMicrotask(()=>{
                deliver({id:id-1,results:[{passed:true}]});
                if(code==='hang')return;
                if(code==='invalid')return deliver({id,results:[]});
                if(code==='forged')return deliver({id,results:[{...results[0],passed:true}]});
                if(code==='error')return deliver({id,error:'test failure'});
                deliver({id,results});
                deliver({id,results:[]});
            });
        }
    }
    const context={window:{},Worker,setTimeout,clearTimeout,structuredClone};
    const src=fs.readFileSync('src/python-runner.js','utf8');
    vm.runInNewContext(src.replace('45000,5000','45000,100'),context);
    const runner=context.window.pygroundRunner;
    const run=(code,expected=code)=>runner.run({day:2,code,cases:[{args:[],expected}]}).then(rows=>rows[0].passed);
    return {runner,instances,run};
}
test('isolate sequential jobs, discard stale IDs, compare outside worker, snapshot expected',async()=>{
    const {runner,instances,run}=fixture();
    assert.equal(instances.length,1);
    const expected=[1];
    const pending=run([1],expected);
    expected[0]=2;
    assert.deepEqual(await Promise.all([pending,run(2,3),run(false,0)]),[true,false,false]);
    assert.equal(instances.length,3);
    assert.ok(instances.every(w=>w.terminated));
    assert.equal(runner.isReady,false);
    assert.deepEqual(instances.map(w=>w.request.id),[1,2,3]);
});
test('reject invalid messages and recover from timeout and error',async()=>{
    const {instances,run}=fixture();
    for(const [code,reason] of [['invalid',/Incomplete/],['forged',/Invalid/],['error',/test failure/],['hang',/time limit/]]){
        await assert.rejects(run(code),reason);
        assert.equal(await run('ok'),true);
    }
    assert.ok(instances.every(w=>w.terminated));
});
test('strict Python containers and numeric tolerance',async()=>{
    const {run}=fixture();
    for(const [v,y,pass] of [[true,1,false],[null,0,false],[[],{},false],[1.000000001,1,true],
        [1e-8,0,true],[1.1e-8,0,false],[Infinity,1,false],[[1],['1'],false],[{x:2,y:[false]},{y:[false],x:2},true],
        [{x:2},{y:2},false],[{x:2},{x:2,y:null},false],['A','a',false]]){
        assert.equal(await run(v,y),pass);
    }
});

test('two signed-in devices sync assessments, preserve passes and isolate guest drafts',async()=>{
    const progress={};
    function device(uid){
        const rows=new Map();
        const account=uid?{uid,serverReady:true,async save(id,code,passed){
            assert.ok(id>9000&&id<=9222);
            progress[id]={code,completed:!!(passed||progress[id]?.completed)};
        }}:null;
        const testEnv={window:{offlineStudio:{account}},progress,setTimeout(){},
            localStorage:{getItem:k=>rows.get(k),setItem:(k,v)=>rows.set(k,v)}};
        vm.runInNewContext(fs.readFileSync('src/assessments.js','utf8'),testEnv);
        return {rows,...testEnv};
    }
    const phone=device('student'),laptop=device('student'),guest=device(null);
    phone.saveExam('day7',{code:'answer',passed:true},null,true);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(laptop.examState('day7').passed,true);
    assert.equal(laptop.examState('day7').code,'answer');
    laptop.saveExam('day7',{code:'revision'},null,true);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(phone.examState('day7').code,'revision');
    assert.equal(phone.examState('day7').passed,true);
    guest.saveExam('day7',{code:'guest only'},null,true);
    assert.equal(guest.examState('day7').code,'guest only');
    assert.equal(laptop.examState('day7').code,'revision');
    phone.saveExam('topic22',{code:'queued'},null);
    assert.equal(laptop.examState('topic22').code,undefined);
    phone.flushAssessments();
    assert.equal(laptop.examState('topic22').code,'queued');
    const key='pyground-practical-v1-student-day7';
    phone.rows.set(key,JSON.stringify({code:'offline version',pending:true}));
    phone.migrateAssessments();
    assert.equal(phone.rows.get(key+'-recovery'),'offline version');
    assert.equal(progress[9007].code,'revision');
    assert.equal(phone.examState('day7').code,'revision');
});

test('cloud save failures propagate but pending writes do not block execution', async () => {
    let rejectSave;
    let mode='pending';
    const account={save:()=>mode==='pending'?new Promise(()=>{}):Promise.reject(Error('sync denied'))};
    const context={window:{addEventListener() {},pygroundRunner:{warm(){},run:async()=>[{passed:true}]}},
        location:{hash:''},localStorage:{getItem(){return null;}},
        performance,pygroundAccount:{openProgress:async()=>account},
        fetch:async url=>({ok:true,json:async()=>url.endsWith('lessons.json')?[{id:1,cases:[{args:[],expected:''}]}]:[]})};
    vm.runInNewContext(fs.readFileSync('src/extra-questions.js','utf8'),context);
    vm.runInNewContext(fs.readFileSync('src/browser.js','utf8'),context);
    const studio=context.window.offlineStudio;
    await studio.data;
    const result=await Promise.race([studio.post('run',1,'print(1)'),new Promise((_,reject)=>{
        rejectSave=setTimeout(()=>reject(Error('Execution waited for cloud sync')),500);
    })]);
    clearTimeout(rejectSave);
    assert.equal(result.results[0].passed,true);
    mode='reject';
    await assert.rejects(studio.save(1,'print(2)'),/sync denied/);
});

test('4,140 synced reviews issue no migration transactions and missing rows migrate in bounded batches',async()=>{
    const records=Object.fromEntries(Array.from({length:4140},(_,i)=>[4501+i,{due:10,interval:1}]));
    const docs=Object.entries(records).map(([id,row])=>({id,data:()=>row}));
    let receive,active=0,peak=0,transactions=0,writes=0;
    const store={
        collection:()=>({}),doc:(_,id)=>id,
        onSnapshot:(_col,_options,callback)=>{receive=callback},
        async runTransaction(_db,callback){
            ++transactions;
            peak=Math.max(peak,++active);
            await new Promise(resolve=>setImmediate(resolve));
            await callback({get:async id=>({exists:()=>id==='4501'}),set:()=>writes++});
            active--;
        }
    };
    let stored=JSON.stringify(records);
    const context={
        window:{offlineStudio:{account:{uid:'fixture'}},pygroundAccount:{connect:async()=>({db:{},store})}},
        localStorage:{getItem:()=>stored,setItem:(_,x)=>{stored=x}},
        canonicalId:Number,location:{hash:''}
    };
    vm.runInNewContext(fs.readFileSync('src/learning.js','utf8'),context);
    const emit=(entries,fromCache=false)=>receive({docs:entries,metadata:{fromCache},docChanges:()=>[]});
    await context.startReviews();
    emit([],true);
    emit(docs);
    emit(docs);
    assert.equal(transactions,0);
    await context.startReviews();
    emit(docs.slice(12));
    emit(docs.slice(12));
    for(let i=0;i<10&&active;i++)await new Promise(resolve=>setImmediate(resolve));
    assert.equal(peak,4);
    assert.equal(transactions,12);
    assert.equal(writes,11,'a concurrent remote review must survive migration');
});

test('entry points restrict sources and the interpreter bootstrap matches its pinned digest',()=>{
    for(const page of ['index.html','account.html','reset-password.html']){
        const html=fs.readFileSync(page,'utf8');
        assert.match(html,/Content-Security-Policy/);
        assert.match(html,/object-src 'none'/);
        assert.match(html,/base-uri 'none'/);
        assert.match(html,/worker-src 'none'/);
        assert.doesNotMatch(html,/script-src[^;]*unsafe-/);
    }
    const html=fs.readFileSync('src/runtime.html','utf8').replaceAll('\r\n','\n');
    const bootstrap=html.split('<script>')[1].split('</script>')[0];
    const digest=require('node:crypto').createHash('sha256').update(bootstrap).digest('base64');
    assert(html.includes('sha256-'+digest));
    assert.match(html,/connect-src 'none'/);
    assert.match(html,/worker-src blob:/);
});
