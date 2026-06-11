import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 10000,

  // 리포트 설정
  // - list: 터미널에 실시간 진행 상황 출력
  // - html: 사람이 보는 리포트 (스텝별 트리, 스크린샷, trace 링크 포함)
  // - json: 기계가 읽는 결과 (후속 분석 및 CI 연동용)
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],

  use: {
    baseURL: 'https://the-internet.herokuapp.com',
    headless: true,

    // 실패한 테스트만 스크린샷 저장
    screenshot: 'only-on-failure',

    // 실패한 테스트의 trace 보관 (Trace Viewer로 단계별 되감기 가능)
    trace: 'retain-on-failure',

    // 실패한 테스트의 비디오 보관
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
