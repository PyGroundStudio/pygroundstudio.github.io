// Generate a deterministic, blinded review without distributing reference answers.
const fs=require('node:fs'), assert=require('node:assert/strict'), path=require('node:path');
global.window={};
require('../src/programs.js');
const [bank,output,response]=process.argv.slice(2);
const samples=[];
function include(q) {
  const args=q.args.split(',').map(x=>x.trim()).filter(Boolean);
  // Prefer contrasting examples. Do not distribute the solution or graded output.
  const candidates=[0,Math.floor(q.cases.length/2),q.cases.length-1,...q.cases.keys()];
  const distinct=new Map();
  for(const i of candidates){
    const value=JSON.stringify(q.cases[i].expected);
    if(!distinct.has(value))distinct.set(value,i);
  }
  const tests=[...new Set([...distinct.values(),...candidates])].slice(0,3);
  const starter=q.standalone && q.starter?{starter:q.starter}:{};
  samples.push({id:q.id,title:q.title,task:q.actions||q.standalone?q.task:window.programs.view(q).task,arguments:args,...starter,
    inputs:tests.map(i=>q.cases[i].args), expected:tests.map(i=>q.cases[i].expected)});
}
const daily=require('../curriculum/lessons.json');
for(const i of [3,11,20,27,30,34,39,45,50,55,58,64,65,70,75,79,84,87,95,98,99,100])include(daily[i-1]);
const originals=require('../src/originals.js')();
const legacy=require('../curriculum/topics.json');
const workshop=JSON.parse(fs.readFileSync(path.join(bank,'workshops.json')));
const seen=new Set(),core=[];
for(const q of [...daily,...legacy,...require('../src/extra-questions.js')(legacy)]){
 const key=JSON.stringify([q.args,q.task.trim(),q.solution.trim()]);
 if(q.topic&&!seen.has(key)&&!q.title.includes(' · '))core.push(q);
 seen.add(key);
}
for(let t=1;t<=22;t++){
 include(originals.find(q=>q.topic===t));
 const pack=JSON.parse(fs.readFileSync(path.join(bank,workshop.find(q=>q.topic===t).file)));
 const at=index=>{
   const q=pack.questions[index];
   include({...q,cases:q.outputs.map((expected,i)=>({args:[(q.inputs??pack.inputs)[i]],expected}))});
 };
 at((t*7)%25);at(25+((t*31)%(pack.questions.length-25)));
}
for(const t of [1,2,3,5,7,9,11,14,15,16,18,21])include(core.find(q=>q.topic===t));
assert.equal(new Set(samples.map(q=>q.id)).size,100);
const blind=samples.map(({expected,...q})=>({...q,expected:null,notes:''}));
if(!response){
 fs.writeFileSync(output,JSON.stringify(blind,null,2));
}else{
 const read=JSON.parse(fs.readFileSync(response));
 assert.equal(read.length,100);
 const issues=[];
 for(let i=0;i<100;i++){
   const given=read[i],q=samples[i];
   assert.equal(given.id,q.id);
   assert.deepEqual(given.inputs,q.inputs);
   assert.equal(given.task,q.task);
   if(!Array.isArray(given.expected)||given.expected.length!==3)throw Error('Incomplete review '+q.id);
   for(let j=0;j<3;j++){
     try{assert.deepEqual(given.expected[j],q.expected[j])}
     catch{issues.push({id:q.id,input:q.inputs[j],reviewer:given.expected[j],reference:q.expected[j]})}
   }
   if(given.notes)issues.push({id:q.id,notes:given.notes});
 }
 fs.writeFileSync(output,JSON.stringify(issues,null,2));
 console.log('300 comparisons. Differences and reviewer notes:',issues.length);
 if(issues.length)process.exitCode=1;
}
