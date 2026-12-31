(() => {
// Download only fixed distribution files. Never proxy requests from learner code.
async function runtimeBundle(url,signal){
    const base=new URL('./src/workers/runtime-v0.27.7/',location.href);
    const science=url.includes('science-worker');
    const read=async path=>{
        const response=await fetch(path,{signal,credentials:'omit'});
        if(!response.ok)throw Error('Python package unavailable. Check your connection and retry.');
        return response;
    };
    const getText=async path=>(await read(path)).text();
    const assets=Object.create(null);
    const asset=async (name,entry)=>{
        if(!/^[\w.+-]+$/.test(name))throw Error('Invalid runtime file');
        const local=new URL(name,base);
        let response=await fetch(local,{signal,credentials:'omit'});
        if(!response.ok && science && entry){
            response=await read('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'+name);
        }
        if(!response.ok)throw Error('Could not download the Python runtime.');
        const bytes=await response.arrayBuffer();
        if(entry){
            const digest=await crypto.subtle.digest('SHA-256',bytes);
            const hex=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
            if(hex!==entry.sha256)throw Error('The Python package integrity check failed.');
        }
        assets[name]=bytes;
    };
    const packages=async()=>{
        await asset('pyodide-lock.json');
        const lock=JSON.parse(new TextDecoder().decode(assets['pyodide-lock.json'])).packages;
        const needed=new Set();
        function add(name){
            if(needed.has(name))return;
            needed.add(name);
            lock[name].depends.forEach(add);
        }
        (science?['scikit-learn','pandas']:['sqlite3']).forEach(add);
        await Promise.all([...needed].map(key=>asset(lock[key].file_name,lock[key])));
    };
    let [source]=await Promise.all([getText(url),packages(),asset('python_stdlib.zip'),asset('pyodide.asm.wasm')]);
    if(science && source.startsWith('importScripts(')){
        const core=await getText('./src/workers/python-worker.js');
        source=core.slice(0,core.lastIndexOf('(async () => {'))+source.slice(source.indexOf('\n'))
            .replace('loadPyodide()', 'loadPyodide({indexURL:"https://runtime.invalid/"})');
    }
    source=source.replace('new URL("./runtime-v0.27.7/",self.location.href).href','"https://runtime.invalid/"');
    const bootstrap=String.raw`
(()=>{
let acceptAssets;
const runtimeFiles=new Promise(resolve=>{acceptAssets=resolve});
self.fetch=async input=>{
    const files=await runtimeFiles;
    const name=new URL(input.url||input).pathname.slice(1);
    if(!Object.hasOwn(files,name))throw Error('Only bundled Python packages are available.');
    return new Response(files[name],{headers:{'Content-Type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream'}});
};
self.onmessage=({data,ports})=>{
    self.onmessage=null;
    const control=ports[0];
    const reply=control.postMessage.bind(control);
    acceptAssets(data);
`;
    // Only the trusted bootstrap receives the private port. Global worker
    // messages have no listener in the frame. Keep Pyodide's vendor code intact.
    const pos=source.lastIndexOf('(async () => {');
    if(pos<0)throw Error('Missing interpreter entry point.');
    if(!science){
        const python=await getText('./src/workers/execute.py?v=stage1');
        source=source.replace('/*EXECUTOR*/',()=>JSON.stringify(python));
    }
    return {source:source.slice(0,pos)+bootstrap+source.slice(pos)+'\n};\n})();',assets};
}
// Reuse immutable distribution bytes only. Every job gets its own copy and
// WebAssembly memory. Do not retain the much larger optional science bundle.
let coreAssets;
async function freshBundle(url,signal){
    if(url.includes('science-worker'))return runtimeBundle(url,signal);
    if(!coreAssets){
        coreAssets=runtimeBundle(url,signal).catch(error=>{coreAssets=undefined;throw error});
    }
    return structuredClone(await coreAssets);
}
function isolatedWorker(url){
    const frame=document.createElement('iframe');
    frame.hidden=true;
    frame.title='Isolated Python interpreter';
    frame.setAttribute('sandbox','allow-scripts');
    frame.setAttribute('referrerpolicy','no-referrer');
    const channel=new MessageChannel();
    const controller=new AbortController();
    const client={
        postMessage:data=>channel.port1.postMessage(data),
        terminate(){
            controller.abort();
            channel.port1.close();
            frame.remove();
        }
    };
    channel.port1.onmessage=e=>client.onmessage?.(e);
    channel.port1.onmessageerror=()=>client.onerror?.({message:'Unreadable Python result.'});
    const loaded=new Promise(resolve=>frame.addEventListener('load',resolve,{once:true}));
    frame.src='./src/runtime.html';
    document.body.append(frame);
    Promise.all([loaded,freshBundle(url,controller.signal)]).then(([,bundle])=>{
        if(controller.signal.aborted)return;
        frame.contentWindow.postMessage('pyground-runtime','*',[channel.port2]);
        channel.port1.postMessage(bundle,Object.values(bundle.assets));
    }).catch(error=>{
        if(!controller.signal.aborted)client.onerror?.(error);
    });
    return client;
}
// Compare the original cases here. No Python "passed" flag crosses this boundary.
function matches(actual, expected) {
    if (typeof expected === 'number') {
        return Number.isFinite(actual) && Number.isFinite(expected) &&
            Math.abs(actual-expected) <= Math.max(1e-8, 1e-7*Math.max(Math.abs(actual),Math.abs(expected)));
    }
    if (expected === null || typeof expected !== 'object') return actual === expected;
    if (!actual || typeof actual !== 'object' || Array.isArray(actual)!==Array.isArray(expected)) return false;
    const keys=Object.keys(expected);
    return keys.length===Object.keys(actual).length &&
        keys.every(k=>Object.hasOwn(actual,k) && matches(actual[k],expected[k]));
}
function pythonValue(v) {
    if (v===null) return 'None';
    if (typeof v==='boolean') return v?'True':'False';
    if (Array.isArray(v)) return '['+v.map(pythonValue).join(', ')+']';
    if (typeof v==='object') return '{'+Object.entries(v).map(([k,x])=>JSON.stringify(k)+': '+pythonValue(x)).join(', ')+'}';
    return JSON.stringify(v);
}
function grade(payload, rows) {
    if (!Array.isArray(rows) || !rows.length || rows.length!==payload.cases.length)
        throw Error('Incomplete Python response.');
    return rows.map((row,i)=>{
        const sample=payload.python_sample!=null;
        if (!row || typeof row.call!=='string' || Object.hasOwn(row,'passed') ||
            (Object.hasOwn(row,'error') ? typeof row.error!=='string'||!row.error :
                typeof row.actual!=='string'||!Object.hasOwn(row,'value')) ||
            (!sample && Object.hasOwn(row,'sample_value')))
            throw Error('Invalid Python output.');
        const test=payload.cases[i];
        const expected=sample?row.sample_value:test.expected;
        const passed=!row.error && expected!==undefined && matches(row.value,expected);
        return {passed,call:row.call,expected_text:sample?row.expected_text:pythonValue(expected),
            actual:row.actual,output:row.output,error:row.error,...(sample?{}:{args:test.args,expected})};
    });
}
function createRunner(url, startupLimit, executionLimit) {
    const science=url.includes('science-worker');
    let worker,ready,isReady=false,sequence=0;
    let queue=Promise.resolve();
    function release(instance){
        if(worker!==instance)return;
        instance.onmessage=instance.onerror=()=>{};
        worker=ready=undefined;
        isReady=false;
        instance.terminate();
    }
    function start(){
        if(ready)return ready;
        const instance=typeof document==='undefined'?new Worker(url):isolatedWorker(url);
        worker=instance;
        ready=new Promise((resolve,reject)=>{
            const fail=message=>{
                clearTimeout(timer);
                release(instance);
                reject(Error(message));
            };
            const timer=setTimeout(()=>fail('Python could not start. Check your connection and retry.'),startupLimit);
            instance.onerror=e=>fail(e.message||'Python could not start.');
            instance.onmessage=({data})=>{
                if(data?.ready!==true)return fail(data?.error||'Unexpected startup response.');
                clearTimeout(timer);
                isReady=true;
                instance.onmessage=()=>{};
                instance.onerror=()=>release(instance);
                resolve(instance);
            };
        });
        return ready;
    }
    function run(input) {
        const payload=structuredClone(input);
        const id=++sequence;
        const result=queue.then(async()=>{
            const instance=await start();
            isReady=false;
            try{
                return await new Promise((resolve,reject)=>{
                    const timer=setTimeout(()=>fail('The execution time limit was reached. Check whether a loop can finish.'),executionLimit);
                    function fail(message){clearTimeout(timer);reject(Error(message))}
                    instance.onerror=e=>fail(e.message||'Python stopped unexpectedly.');
                    instance.onmessage=({data})=>{
                        if(data?.id!==id)return; // stale or unsolicited message
                        clearTimeout(timer);
                        if(data.error)return fail(String(data.error));
                        try{
                            if(science){
                                if(data.results?.length!==1||typeof data.results[0].output!=='string')
                                    throw Error('Invalid science output.');
                                resolve([{output:data.results[0].output}]);
                            }else resolve(grade(payload,data.results));
                        }catch(error){reject(error)}
                    };
                    try{
                        const request={id,code:payload.code};
                        if(!science){
                            request.day=payload.day;
                            request.cases=payload.cases.map(test=>({args:test.args}));
                            // Custom literals belong only to Run. Submit never supplies them.
                            if(payload.python_sample)request.python_sample=payload.python_sample;
                        }
                        instance.postMessage(request);
                    }catch(error){fail(error.message)}
                });
            }finally{
                // A single submission owns this interpreter, including its module cache.
                release(instance);
            }
        });
        queue=result.catch(()=>{});
        return result;
    }
    return {run,warm:()=>start().catch(()=>{}),get isReady(){return isReady}};
}
if(typeof module!=='undefined' && module.exports){
    module.exports={grade};
    return;
}
window.pygroundRunner = createRunner("./src/workers/python-worker.js?v=stage1",45000,5000);
window.pygroundScienceRunner = createRunner("./src/workers/science-worker.js?v=stage1",120000,20000);
// Browser routes with editors prewarm on entry.
if(typeof document==='undefined') window.pygroundRunner.warm();
})();
