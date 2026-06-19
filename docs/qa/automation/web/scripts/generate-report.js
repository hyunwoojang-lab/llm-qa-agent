#!/usr/bin/env node
/**
 * 테스트 경로(또는 'full')를 받아 거기에 맞는 이름의 Playwright HTML 리포트를 생성한다.
 * - 리포트 이름은 입력한 경로에서 자동으로 뽑아낸다 (예: tests/login-flow -> login-flow_1.html)
 * - 같은 경로로 다시 실행하면 기존 파일을 덮어쓰지 않고 _2, _3 ... 로 번호를 늘린다
 * - 새 feature 폴더가 생겨도 이 스크립트나 package.json을 수정할 필요가 없다.
 *
 * 사용법:
 *   node scripts/generate-report.js full
 *   node scripts/generate-report.js tests/login-flow
 *   node scripts/generate-report.js tests/add-remove-elements
 *   node scripts/generate-report.js tests/login-flow/logout.spec.ts
 *   node scripts/generate-report.js tests/login-flow --grep @P0   (추가 인자는 playwright test로 그대로 전달)
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const [target, ...extraArgs] = process.argv.slice(2);

if (!target) {
  console.error('사용법: node scripts/generate-report.js <full|테스트 경로> [추가 playwright test 인자...]');
  process.exit(1);
}

const isFull = target === 'full';

/** 입력 경로에서 리포트 이름을 뽑아낸다. tests/ 접두사와 .spec.ts 확장자를 제거하고, 남은 '/'는 '-'로 바꾼다. */
function deriveReportName(testTarget) {
  if (isFull) return 'fullTestResult';
  return testTarget
    .replace(/\/+$/, '')
    .replace(/^tests\//, '')
    .replace(/\.spec\.ts$/, '')
    .replace(/\//g, '-');
}

const reportName = deriveReportName(target);
const reportRoot = path.join(__dirname, '..', 'playwright-report');
fs.mkdirSync(reportRoot, { recursive: true });

// 같은 reportName으로 시작하는 기존 폴더(login-flow_1, login-flow_2 ...)를 찾아 다음 번호를 정한다.
const existing = fs.readdirSync(reportRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name.startsWith(`${reportName}_`))
  .map((entry) => Number(entry.name.slice(reportName.length + 1)))
  .filter((n) => Number.isInteger(n));

const nextIndex = existing.length > 0 ? Math.max(...existing) + 1 : 1;
const outDirName = `${reportName}_${nextIndex}`;
const outDir = path.join(reportRoot, outDirName);

const playwrightArgs = ['playwright', 'test', ...(isFull ? [] : [target]), ...extraArgs];

const result = spawnSync('npx', playwrightArgs, {
  cwd: path.join(__dirname, '..'),
  stdio: 'inherit',
  env: { ...process.env, PLAYWRIGHT_HTML_REPORT: outDir },
});

const generatedHtml = path.join(outDir, 'index.html');
const namedHtml = path.join(outDir, `${outDirName}.html`);

// index.html은 그대로 둔다 (npx playwright show-report가 자동으로 이걸 열기 때문).
// 식별하기 쉬운 이름의 복사본을 추가로 만든다.
if (fs.existsSync(generatedHtml)) {
  fs.copyFileSync(generatedHtml, namedHtml);
  console.log(`\n리포트 생성 완료: playwright-report/${outDirName}/${outDirName}.html`);
  console.log(`(또는 npx playwright show-report playwright-report/${outDirName} 로 바로 열기)`);
} else {
  console.warn(`\n경고: ${generatedHtml} 를 찾을 수 없어 리포트 복사본을 만들지 못했습니다.`);
}

process.exit(result.status ?? 1);
