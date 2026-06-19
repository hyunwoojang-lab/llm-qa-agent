/**
 * Add/Remove Elements 기능의 테스트 데이터.
 *
 * 셀렉터/URL/매직넘버를 테스트 코드에서 하드코딩하지 않고 이곳에 모은다.
 * 대상 사이트 URL의 path 부분만 보관하고, origin(baseURL)은
 * playwright.config.ts의 use.baseURL에서 주입된다.
 */
export const addRemoveElements = {
  // 페이지 경로(baseURL 기준 상대 경로)
  path: '/add_remove_elements/',

  // 케이스별로 미리 만들어 둘 Delete 버튼 개수
  counts: {
    single: 1,
    double: 2,
    triple: 3,
    five: 5,
    seven: 7,
    nineBoundary: 9,
    tenBoundary: 10,
    fourTabState: 4,
    sixTabState: 6,
    fiftyLimit: 50,
  },

  // 0-based 인덱스로 표현한 클릭 대상 위치
  targetIndex: {
    first: 0,
    second: 1,
    third: 2,
  },
};
