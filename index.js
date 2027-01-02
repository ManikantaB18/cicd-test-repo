const assert = require('node:assert/strict');
const vm = require('node:vm');

let failures = 0;

function runCheck(label, fn) {
  try {
    fn();
    console.log(`[PASS] ${label}`);
  } catch (err) {
    failures++;
    console.error(`[FAIL] ${label}: ${err.name}: ${err.message}`);
  }
}

// TC-09 (noise): 300 harmless lines to stress-test logPreprocessor.js
for (let i = 1; i <= 300; i++) {
  console.log(`[INFO] Processing batch record #${i}... OK`);
}

// TC-02: SyntaxError (isolated via vm.Script so the rest of the file still runs)
runCheck('TC-02 SyntaxError', () => {
  new vm.Script('console.log("Testing syntax error remediation";');
});

// TC-03: ReferenceError (typo: txa instead of tax)
runCheck('TC-03 ReferenceError', () => {
  const price = 100;
  const tax = 18;
  console.log('Total:', price + txa);
});

// TC-04: Logic bug (fix add(), NOT the assertion)
runCheck('TC-04 AssertionError', () => {
  function add(a, b) {
    return a - b;
  }
  assert.strictEqual(add(2, 3), 5);
});

// TC-05: Missing local module (MODULE_NOT_FOUND)
runCheck('TC-05 MODULE_NOT_FOUND', () => {
  const helper = require('./missing-helper.js');
  console.log(helper());
});

// TC-06: Invalid JSON trailing comma (SyntaxError)
runCheck('TC-06 InvalidJSON', () => {
  const rawConfig = '{"name":"cicd-test-repo","version":"1.0.0",}';
  JSON.parse(rawConfig);
});

// TC-09 (crash): Simulated runtime error
runCheck('TC-09 RuntimeError', () => {
  throw new Error('Database connection timeout on port 5432');
});

if (failures > 0) {
  console.error(`Error: ${failures} checks failed in one run.`);
  process.exitCode = 1;
} else {
  console.log('All combined checks passed!');
  console.log('All combined checks passed!')
}
