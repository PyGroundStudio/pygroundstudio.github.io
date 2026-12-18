// Start tools/local.py --science --no-browser before this optional browser test.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {chromium}=require('playwright');
const port=Number(process.argv[2]||8770);
assert(Number.isInteger(port)&&port>0&&port<=65535);
const base='http://127.0.0.1:'+port+'/';
const guides=vm.runInNewContext(fs.readFileSync('src/labs.js','utf8')+';guidedProjects');
(async()=>{
    const browser=await chromium.launch({channel:process.env.PYGROUND_BROWSER||undefined});
    try{
        const page=await browser.newPage();
        page.setDefaultTimeout(150000);
        for(const [id,,,,starter,,,answer] of guides){
            await page.goto(base+'#labs/'+id);
            const result=page.locator('#dataResult'), button=page.locator('#checkStage');
            const check=async()=>{
                await button.click();
                await page.locator('#checkStage:enabled').waitFor();
                return result.innerText();
            };
            const editor=page.locator('#dataCode');
            await page.locator('#dataCode').waitFor({state:'attached'});
            assert.equal(await editor.inputValue(),starter);
            assert.match(await check(),/AssertionError/);
            await editor.fill(starter.replace(/^    return .+$/m,'    '+answer));
            assert.match(await check(),/checks passed/);
            console.log(id,'starter rejected and solution passed');
        }
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
