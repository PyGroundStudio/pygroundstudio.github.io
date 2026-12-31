// The offline Python oracle labels the rows. Strip those labels before passing
// the same raw outputs to the production comparator, then check every decision.
const assert = require('node:assert/strict');
const {grade} = require('../src/python-runner.js');
const lines = require('node:readline').createInterface({input:process.stdin});
const tasks = new Set();
let accepted = 0, rejected = 0;
lines.on('line', line => {
    const {id,expected,rows} = JSON.parse(line);
    const raw = rows.map(({passed,...output}) => output);
    const results = grade({cases:expected.map(value=>({expected:value}))},raw);
    results.forEach((row,i) => {
        assert.equal(row.passed,rows[i].passed,'Grading mismatch on '+id+' at row '+i);
        if(row.passed) accepted++;
        else rejected++;
    });
    tasks.add(id);
});
lines.on('close', () => {
    assert.equal(tasks.size,4500);
    assert.ok(accepted && rejected);
    console.log('Browser and offline grading agree', {tasks:tasks.size,accepted,rejected});
});
