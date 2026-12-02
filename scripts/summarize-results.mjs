// Lê o relatório JSON do Playwright e escreve um resumo em Markdown.
// No GitHub Actions, o resumo aparece na página da execução ($GITHUB_STEP_SUMMARY).
// Taxa de sucesso limpo = testes que passaram de primeira / testes executados (sem os pulados).
// Testes instáveis (flaky) passaram só depois de uma nova tentativa, então não contam como sucesso limpo.
import { readFileSync, appendFileSync } from 'node:fs';

const resultsPath = process.argv[2] ?? 'test-results/results.json';
const report = JSON.parse(readFileSync(resultsPath, 'utf8'));

const byProject = {};
const problems = [];

function walk(suites) {
  for (const suite of suites ?? []) {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        const project = test.projectName;
        byProject[project] ??= { expected: 0, unexpected: 0, flaky: 0, skipped: 0 };
        byProject[project][test.status] += 1;
        if (test.status === 'unexpected' || test.status === 'flaky') {
          problems.push(`- **${test.status}** [${project}] ${spec.file} › ${spec.title}`);
        }
      }
    }
    walk(suite.suites);
  }
}
walk(report.suites);

const totals = { expected: 0, unexpected: 0, flaky: 0, skipped: 0 };
for (const counts of Object.values(byProject)) {
  for (const key of Object.keys(totals)) totals[key] += counts[key];
}

const total = totals.expected + totals.unexpected + totals.flaky + totals.skipped;
const executed = total - totals.skipped;
const rate = executed === 0 ? 0 : (totals.expected / executed) * 100;

const seconds = Math.round((report.stats?.duration ?? 0) / 1000);
const duration = `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`;

const lines = [
  '## Playwright results',
  '',
  '| Metric | Value |',
  '|---|---|',
  `| Total tests | ${total} |`,
  `| Passed | ${totals.expected} |`,
  `| Failed | ${totals.unexpected} |`,
  `| Flaky | ${totals.flaky} |`,
  `| Skipped | ${totals.skipped} |`,
  `| Duration | ${duration} |`,
  `| Clean pass rate | ${rate.toFixed(1)}% |`,
  '',
  '### By project',
  '',
  '| Project | Passed | Failed | Flaky | Skipped |',
  '|---|---|---|---|---|',
  ...Object.entries(byProject).map(
    ([name, c]) => `| ${name} | ${c.expected} | ${c.unexpected} | ${c.flaky} | ${c.skipped} |`,
  ),
];

if (problems.length > 0) {
  lines.push('', '### Failed and flaky tests', '', ...problems);
}

const markdown = lines.join('\n') + '\n';
console.log(markdown);

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
}