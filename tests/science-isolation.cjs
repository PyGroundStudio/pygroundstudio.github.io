const path=require("node:path"),fs=require("node:fs"),assert=require("node:assert/strict");
const {chromium}=require("playwright");
const http=require("node:http");
const root=path.resolve(process.argv[2]);
const server=http.createServer((req,res)=>{
    const name=new URL(req.url,"http://localhost").pathname;
    const local=path.resolve(".pyground-science",path.basename(name));
    const file=name.startsWith("/src/workers/runtime-")&&fs.existsSync(local)?local:path.resolve(root,"."+name);
    if(!fs.existsSync(file)||!fs.statSync(file).isFile()||(!file.startsWith(root+path.sep)&&file!==local))return res.writeHead(404).end();
    res.setHeader("Content-Type",({".wasm":"application/wasm",".js":"text/javascript",".html":"text/html",".json":"application/json",".css":"text/css"})[path.extname(file)]||"application/octet-stream");
    fs.createReadStream(file).pipe(res);
});
(async()=>{
    await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
    const browser=await chromium.launch({channel:process.env.PYGROUND_BROWSER||undefined});
    try{
        const page=await browser.newPage();
        const base="http://127.0.0.1:"+server.address().port+"/";
        await page.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
        await page.goto(base+"index.html#home");
        await page.waitForSelector("h1");
        const rows=await page.evaluate(async()=>{
            const run=async code=>(await window.pygroundScienceRunner.run({code}))[0].output.trim();
            return [await run("import sys,pandas as pd\nsys.marker_qa=1\nprint(pd.Series([1,2,3]).sum())"),
                await run("import sys\nfrom sklearn.metrics import accuracy_score\nprint(hasattr(sys,'marker_qa'),accuracy_score([1,2],[1,1]))")];
        });
        console.log("Fresh science sessions",rows);
        assert.deepEqual(rows,["6","False 0.5"]);
    }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
