// Runs one test file against the correct build and against every seeded-bug build,
// then compares each outcome with what the task expects.
//
//   npm run eval -- --tool copilot --task 01-generate-tests
//
// A good AI-written suite PASSES on the correct build and FAILS on each bug build
// (a failing test on a bug build means the bug was caught).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: { tool: { type: 'string' }, task: { type: 'string' } },
});
const { tool, task } = values;
if (!tool || !task) {
  console.error('Usage: npm run eval -- --tool <copilot|claude|reference|...> --task <task-folder>');
  process.exit(1);
}
// Names end up in a shell command, so only allow plain folder names.
for (const [name, value] of Object.entries({ tool, task })) {
  if (!/^[\w.-]+$/.test(value)) {
    console.error(`Invalid --${name} "${value}": use letters, digits, dots, dashes or underscores.`);
    process.exit(1);
  }
}

const taskConfigPath = path.join('tasks', task, 'task.json');
if (!existsSync(taskConfigPath)) {
  console.error(`No task config at ${taskConfigPath}`);
  process.exit(1);
}
const taskConfig = JSON.parse(readFileSync(taskConfigPath, 'utf8'));
if (!taskConfig.autoScored) {
  console.log(`Task ${task} is scored by hand. See RUBRIC.md and results/scores.md.`);
  process.exit(0);
}

const specFile = tool === 'reference'
  ? path.join('reference', `${task}.spec.ts`)
  : path.join('submissions', tool, `${task}.spec.ts`);
if (!existsSync(specFile)) {
  console.error(`No test file at ${specFile}. Paste the tool's output there first.`);
  process.exit(1);
}

mkdirSync(path.join('results', '.tmp'), { recursive: true });
mkdirSync(path.join('results', 'auto'), { recursive: true });

// Turns Playwright's JSON report into "pass", "fail" or "error" (didn't run).
function outcomeOf(report) {
  if (!report) return 'error';
  const { expected = 0, unexpected = 0, flaky = 0 } = report.stats ?? {};
  if (unexpected > 0 || flaky > 0) return 'fail';
  if (expected > 0) return 'pass';
  return 'error';
}

// Titles of the tests that failed, so you can see which test caught which bug.
function failedTestTitles(report) {
  const titles = [];
  const walk = (suite, prefix) => {
    for (const spec of suite.specs ?? []) {
      if (!spec.ok) titles.push([...prefix, spec.title].filter(Boolean).join(' › '));
    }
    for (const child of suite.suites ?? []) walk(child, [...prefix, child.title]);
  };
  for (const suite of report?.suites ?? []) walk(suite, []);
  // Drop the file name that Playwright uses as the top-level suite title.
  return titles.map((t) => t.replace(/^[^›]*\.spec\.ts › /, ''));
}

const rows = [];
for (const [variant, expected] of Object.entries(taskConfig.expectations)) {
  const jsonFile = path.resolve('results', '.tmp', `${variant}.json`);
  rmSync(jsonFile, { force: true });

  process.stdout.write(`Running ${specFile} against "${variant}"... `);
  // One command string (not an args array) so it runs the same way on Windows, macOS and Linux.
  const command = `npx playwright test "${specFile.split(path.sep).join('/')}" --reporter=json`;
  spawnSync(command, {
    env: { ...process.env, APP_VARIANT: variant, PLAYWRIGHT_JSON_OUTPUT_NAME: jsonFile },
    encoding: 'utf8',
    shell: true,
  });

  const report = existsSync(jsonFile) ? JSON.parse(readFileSync(jsonFile, 'utf8')) : null;
  const outcome = outcomeOf(report);
  console.log(outcome);
  rows.push({ variant, expected, outcome, failedTests: failedTestTitles(report) });
}

const correctBuild = rows.find((r) => r.variant === 'good');
const correctBuildPasses = correctBuild?.outcome === 'pass';
const bugRows = rows.filter((r) => r.variant !== 'good');
// A "catch" only counts if the suite passes on the correct build;
// a suite that fails everywhere hasn't caught anything.
const bugsCaught = correctBuildPasses ? bugRows.filter((r) => r.outcome === 'fail').length : 0;

const verdict = (r) => {
  if (r.variant === 'good') {
    return { pass: '✅ passes', fail: '❌ fails on correct build', error: '❌ did not run' }[r.outcome];
  }
  if (!correctBuildPasses) return '— (not counted)';
  return { fail: '✅ caught', pass: '❌ missed', error: '❌ did not run' }[r.outcome];
};

console.log(`\n${tool} · ${task}`);
console.log('| Build | Result | Tests that failed |');
console.log('|---|---|---|');
for (const r of rows) {
  console.log(`| ${r.variant} | ${verdict(r)} | ${r.failedTests.join('; ') || '–'} |`);
}
console.log(`\nCorrect build passes: ${correctBuildPasses ? 'yes' : 'no'} · Bugs caught: ${bugsCaught}/${bugRows.length}`);

const result = {
  tool,
  task,
  ranAt: new Date().toISOString(),
  correctBuildPasses,
  bugsCaught,
  bugsTotal: bugRows.length,
  runs: rows,
};
const outFile = path.join('results', 'auto', `${tool}__${task}.json`);
writeFileSync(outFile, JSON.stringify(result, null, 2) + '\n');
console.log(`Saved ${outFile}`);
