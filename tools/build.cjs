// Prepare a static distribution. Run from the repository root after copying site assets.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dir=process.argv[2]||'_site';
const base=require('../curriculum/topics.json'),daily=require('../curriculum/lessons.json');
const all=[...daily,...base,...require('../src/extra-questions.js')(base)];
const first=new Map(),list=[];
const hash=data=>crypto.createHash('sha256').update(data).digest('hex').slice(0,16);
const write=(name,value)=>fs.writeFileSync(path.join(dir,name),value);
const read=name=>fs.readFileSync(path.join(dir,name));
// Serve the lockfile-verified science runtime from the same origin on Pages.
// Local builds opt into this separately using tools/local.py --science.
if(process.env.GITHUB_ACTIONS==='true' && dir==='_site'){
    require('node:child_process').execFileSync('python',[
        '-c','from pathlib import Path; from tools.local import science; science(Path("_site/src/workers"))'
    ],{stdio:'inherit'});
}
const topics={};
for(const q of all){
    const key=JSON.stringify([q.args,q.task.trim(),q.solution.trim()]);
    if(!first.has(key)) first.set(key,q.id);
    if(q.topic){
        const {id,topic,track,title,difficulty,number}=q;
        list.push({id,topic,track,title,difficulty,number,canonical:first.get(key)});
    }
}
if(first.size!==3858 || list.length!==4400) throw Error('Review the question count before publishing');
for(const topic of new Set(base.map(q=>q.topic))){
    const rows=base.filter(q=>q.topic===topic);
    const copy=require('../src/extra-questions.js')(rows);
    const expected=all.filter(q=>q.topic===topic && q.number>100);
    if(copy.length!==expected.length || copy.some((q,i)=>q.title!==expected[i].title || q.task!==expected[i].task))throw Error('Expansion mismatch');
    const json=JSON.stringify(rows);
    const name='bank-'+topic+'-'+hash(json)+'.json';
    write('curriculum/'+name,json);
    topics[topic]=name;
}
require('node:child_process').execFileSync(process.env.PYGROUND_PYTHON||'python',['tools/applied.py',path.join(dir,'curriculum')],{stdio:'inherit'});
const applied=JSON.parse(read('curriculum/applied.json'));
// Store repeated file paths and track labels once per topic.
const workshops=JSON.parse(read('curriculum/workshops.json'));
// Encode repeated title fragments once. Preserve ordering, IDs and canonical links.
const fragments=new Map();
function pack(title,delimiter){
    return title.split(delimiter).map(part=>{
        if(!fragments.has(part))fragments.set(part,fragments.size);
        return fragments.get(part);
    });
}
const levels=['Easy','Medium','Hard'];
const catalog=JSON.stringify({
    standalone:workshops.filter(q=>q.standalone).map(q=>q.id),
    paths:workshops.map(q=>[q.topic,levels.indexOf(q.difficulty),...pack(q.title," → ")]),
    workshopFiles:Object.fromEntries(workshops.map(q=>[q.topic,q.file])),
    topics,
    tracks:Object.fromEntries(list.map(q=>[q.topic,q.track])),
    packs:Object.fromEntries(applied.map(q=>[q.topic,q.file])),
    rows:list.map(q=>[q.topic,levels.indexOf(q.difficulty),q.number,q.canonical,...pack(q.title," · ")]),
    current:applied.map(q=>[q.topic,levels.indexOf(q.difficulty),q.number,...pack(q.title," — ")]),
    fragments:[...fragments.keys()],levels
});
if(Buffer.byteLength(catalog)>=500000)throw Error('Review startup catalog size');
const manifest='catalog-'+hash(catalog)+'.json';
write('curriculum/'+manifest,catalog);
// Exercise the same lazy loader that runs in the published site.
async function verifyBanks(){
    const ctx={window:{document:{querySelector:()=>({content:manifest})},addEventListener(){},
        expandTopicQuestions:require('../src/extra-questions.js'),pygroundRunner:{warm(){}}},
        pygroundAccount:{openProgress:async()=>null},localStorage:{getItem:()=>null},location:{hash:''},
        fetch:async file=>({ok:true,json:async()=>JSON.parse(read(file))})};
    require('node:vm').runInNewContext(read('src/originals.js').toString(),ctx);
    require('node:vm').runInNewContext(read('src/browser.js').toString(),ctx);
    const api=ctx.window.offlineStudio, {days}=await api.data;
    for(const topic of Object.keys(topics))await api.openTopic(Number(topic));
    for(const entry of [...list,...applied,...workshops]){
        const loaded=days[entry.id-1];
        if(!loaded || !loaded.difficulty || loaded.difficulty!==entry.difficulty ||
            loaded.topic!==entry.topic || loaded.title!==entry.title)throw Error('Bad catalog row '+entry.id);
    }
    const active=days.slice(0,4500).filter(q=>q.canonical===q.id);
    if(active.length!==3758||new Set(active.map(q=>q.title)).size!==active.length)throw Error('Check duplicate titles');
    if(days.length!==14028||days.filter(q=>q.retired).length!==4140)throw Error('Missing applied topics');
    const main=active.filter(q=>!q.title.includes(' · ')).concat(days.slice(4500).filter(q=>!q.retired));
    if(main.length!==4400||new Set(main.map(q=>q.title)).size!==4400)throw Error('Check current questions');
    for(let id=1;id<=22;id++){
        const group=main.filter(q=>q.topic===id);
        if(group.length!==200||group.filter(q=>q.authored).length<1||!group.some(q=>q.workshop)||group.some(q=>!q.sample||!q.solution))throw Error('Incomplete topic '+id);
    }
    const fresh=main.filter(q=>q.workshop);
    require('./wording.cjs')(days,main,read);
    // Parse actual sample text with Python so a JavaScript-only value cannot
    // silently make it into the worked examples.
    const examples=main.filter(q=>q.standalone||q.authored).map(q=>[q.id,q.sample]);
    if(examples.length){
        require('node:child_process').execFileSync(process.env.PYGROUND_PYTHON||'python',['-c',`
import ast,json,sys
for qid,s in json.load(sys.stdin.buffer):
    call=s['call']
    assert call.startswith('solve(') and call.endswith(')'),qid
    for text,value in [('['+call[6:-1]+']',s['args']),(s['expected_text'],s['expected'])]:
        assert json.dumps(ast.literal_eval(text),sort_keys=True)==json.dumps(value,sort_keys=True),qid
print('Python sample literals verified')
`],{input:JSON.stringify(examples),stdio:['pipe','inherit','inherit']});
    }
    for(const field of ['task','solution']){
        if(new Set(fresh.map(q=>q[field])).size!==4028)throw Error('Repeated '+field);
    }
    for(const [i,q] of days.slice(0,4500).entries()){
        const source=all[i];
        if(q.id!==i+1||q.solution!==source.solution||q.task!==source.task||!q.sample||q.lesson.startsWith('Try the smallest'))throw Error('Mismatch at '+q.id);
    }
}
verifyBanks().catch(error=>{console.error(error);process.exitCode=1});
let html=read('index.html').toString().replace('<head>','<head><meta name="catalog" content="'+manifest+'">');
let runner=read('src/python-runner.js').toString()
    .replace('execute.py?v=stage1','execute.py?v='+hash(read('src/workers/execute.py')))
    .replace('./src/runtime.html','./src/runtime.html?v='+hash(read('src/runtime.html')))
    .replace(/(src\/workers\/[\w-]+\.js)\?v=[\w-]+/g,(_,file)=>file+'?v='+hash(read(file)));
write('src/python-runner.js',runner);
for(const page of ['index.html','account.html','reset-password.html']){
    const input=page==='index.html'?html:read(page).toString();
    write(page,input.replace(/((?:src|href)="\.\/)(src\/[\w./-]+\.(?:js|css))(?:\?v=[\w-]+)?"/g,(_,prefix,file)=>prefix+file+'?v='+hash(read(file))+'"'));
}
console.log('Built',Object.keys(topics).length,'banks. Initial catalog bytes',Buffer.byteLength(catalog));
