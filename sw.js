/* 완벽한 여행 v99 — 서비스워커(오프라인 · 앱 설치 지원 · TourAPI 실시간 연동 · 보고서 통일 · 금액 콤마 · 국내 미선택 고정 바 · 상단 헤더 통일)
   · 첫 화면(index.html)과 핵심 파일(manifest·Leaflet·아이콘·catalog)만 먼저 저장하고 바로 활성화합니다.
   · 앱을 열 때(창 이동)는 저장해 둔 index.html 을 즉시 보여 주고, 새 화면은 뒤에서 조용히 갱신합니다(stale-while-revalidate).
     → 네트워크를 기다리며 시작 화면(스플래시)이 멈추는 일이 없습니다.
   · cities/*.json 도시 자료는 한 번 불러올 때 저장해 두고, 다음에는 저장본을 바로 보여 준 뒤 뒤에서 갱신합니다.
   · 다른 사이트(지도 타일·위키미디어 사진·Open-Meteo 날씨 등) 요청은 저장하지 않습니다.
   · v88 — 쿼리가 붙은 내비게이션도 저장해 둔 index.html 로 응답(ignoreSearch)합니다.
   · v89 — 5 숙박 1탭 예약 직행 버튼 정리(국내 놀(NOL)·트립닷컴·여기어때 / 해외 트립닷컴·호텔스닷컴·에어비앤비·구글 호텔).
   · v90 — 국내 최종 보고서 해외 양식 통일 · 직접 입력 도시 TourAPI 조회/전체 목록 보기 수정 · ＋ 일정에 추가 스크롤 튕김 0 · 모든 금액 입력란 천단위 콤마 · 내 여행 출발지~여행지 줄 통일.
   · v91 — 국내 미선택(no-city)에서도 하단 고정 바 항상 표시 · #legalFooter 숙소 사진/외부 검색 링크 최신화 · 국내 9 경비 KPI 6장(1인당 금액 추가).
   · v92 — 3·4·5·6 카드 일정 추가·일차 선택 클릭 시 맛집 상세 모달 오열림 버그 수정 · 해외 8 자동 코스 만들기 버튼 확대 · 🔓 고정 풀고 전체 다시 짜기 / 🧭 같은 날 순서만 정렬 이름 + ? 말풍선 설명.
   · v93 — 상단 유리 헤더 6버튼 100% 통일(국내·해외, 미선택·선택) · '탭창으로 보기' 라벨 · 해외 전체 펼치기 ↔ 탭창으로 보기 · 해외 상단 저장.
   · v94 — 초간단 리뉴얼: 첫 화면 딱 3가지만 크게(국내/해외 · 출발지~여행지 · 날짜+인원) · 나머지는 ⚙️ 상세 옵션(기본 접힘) · 상단 4버튼/하단 고정 바 4버튼 일원화 · 1줄 흐름 안내 + ✨ 강릉 1박 2일 샘플 보기 · 해외 추천 도시 비교 기본 접힘.
   · v95 — 보고서·9 경비 KPI 카드 클릭 이동(총 예산→예산 입력칸 · 예상 지출→3 관광명소 · 실제 지출→빠른 지출 기록 팝업) + 빠른 지출 팝업에 저장된 지출 내역 목록 표시 + 예상 지출 합산 범위(5 숙박·7 교통·3·4·6) 문구 정리.
   · v96 — 전체 펼치기(국내·해외) 탭 고정 버그(9 경비로 튀던 문제) 근본 수정 · 헤더 아래 기준선 실시간 스크롤 추적 · 탭/이전·다음 이동 중 스파이 잠금 · 해외 펼침 재렌더 제거.
   · v97 — 첫 화면 1·2·3·4 배치 정리(국내·해외 공통): 강릉 1박 2일 샘플 버튼 제거 · 1줄 흐름 안내 오른쪽 · 날짜 요약 배지 왼쪽 · 박수 드롭다운 CSS 숨김(내부 계산·동기화 100% 유지).
   · v98 — 해외 추천 카드(3 관광명소 · 4 맛집 · 6 사진명소)의 ＋ 내 목록 버튼 제거 → 🟢 네이버 검색 · ▶ 유튜브 2버튼 가로 정렬(내 목록·예약 링크·일정에 담기·국내는 그대로).
   · v99 — 상단 헤더 버전·최종 수정 날짜 배지 추가(국내·해외 공통, "v99 · 최종 수정 26.12.28") + 사용법 팝업 맨 위 현재 버전·최종 수정일 한 줄. */
const VERSION = 'perfect-travel-99-v1';
const CORE = [
  './index.html',
  './manifest.json',
  './catalog.json',
  './vendor/leaflet/leaflet.css',
  './vendor/leaflet/leaflet.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

function putSafe(cache, key, res) {
  try {
    if (!res) return Promise.resolve(false);
    return cache.put(key, res.clone()).then(function () { return true; }).catch(function () { return false; });
  } catch (e) { return Promise.resolve(false); }
}

async function precacheCore(cache) {
  /* 본체는 한 번만 받아 './' 와 './index.html' 두 이름으로 저장합니다(모바일 데이터 절약). */
  try {
    const res = await fetch('./index.html', { cache: 'reload' });
    if (res && res.ok) { await putSafe(cache, './index.html', res); await putSafe(cache, './', res); }
  } catch (e) {}
  await Promise.all(CORE.filter(function (u) { return u !== './index.html' && u !== './'; }).map(async function (u) {
    try { const res = await fetch(u, { cache: 'reload' }); if (res && res.ok) await putSafe(cache, u, res); } catch (e) {}
  }));
}

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    try { const cache = await caches.open(VERSION); await precacheCore(cache); } catch (e) {}
    try { await self.skipWaiting(); } catch (e) {}
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try {
      const keys = await caches.keys();
      for (const k of keys) { if (k !== VERSION) { try { await caches.delete(k); } catch (e) {} } }
    } catch (e) {}
    try { await self.clients.claim(); } catch (e) {}
  })());
});

function refreshKey(cacheP, keys, url) {
  return (async function () {
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (res && res.ok) {
        const c = await cacheP;
        if (c) { for (const k of keys) await putSafe(c, k, res); }
        return res;
      }
    } catch (e) {}
    return null;
  })();
}

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;   /* 다른 사이트 요청은 손대지 않습니다 */

  if (req.mode === 'navigate') {
    /* 앱을 새로 열 때 저장해 둔 화면을 '즉시' 보여 줍니다(스플래시가 멈추지 않음).
       새 화면은 뒤에서 조용히 받아 두었다가 다음 실행부터 씁니다(stale-while-revalidate). */
    const cacheP = caches.open(VERSION).catch(function () { return null; });
    /* 실제 갱신 요청은 index.html 본체만 받아 저장 키('./index.html')와 맞춘다 */
    const refreshP = refreshKey(cacheP, ['./index.html', './'], new URL('./index.html', self.location.href).href);
    try { event.waitUntil(refreshP.catch(function () {})); } catch (e) {}
    event.respondWith((async function () {
      try {
        const c = await cacheP;
        let hit = null;
        /* 쿼리가 붙은 내비게이션도 저장해 둔 index.html 로 응답(ignoreSearch) */
        if (c) { try { hit = (await c.match('./index.html', { ignoreSearch: true })) || (await c.match('./', { ignoreSearch: true })); } catch (e) {} }
        if (hit) return hit;              /* 저장본 있음 → 네트워크를 기다리지 않고 바로 첫 화면 */
        const netRes = await refreshP;    /* 첫 방문(저장본 없음) → 새로 받기 */
        if (netRes) return netRes;
        return new Response('오프라인 상태이며 저장된 화면이 없습니다. 인터넷을 켜고 한 번 열어 주세요.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      } catch (e) {
        try {
          const c = await cacheP;
          const hit = c ? ((await c.match('./index.html', { ignoreSearch: true })) || (await c.match('./', { ignoreSearch: true }))) : null;
          if (hit) return hit;
        } catch (e2) {}
        return new Response('오프라인 상태이며 저장된 화면이 없습니다. 인터넷을 켜고 한 번 열어 주세요.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  /* 그 밖의 같은 사이트 요청(도시 JSON·Leaflet·아이콘·manifest) — cache-first + 뒤에서 갱신(stale-while-revalidate) */
  event.respondWith((async function () {
    let cache = null;
    try { cache = await caches.open(VERSION); } catch (e) {}
    let hit = null;
    if (cache) { try { hit = await cache.match(req, { ignoreSearch: true }); } catch (e) {} }
    if (hit) {
      try { event.waitUntil(refreshKey(Promise.resolve(cache), [req], req.url).catch(function () {})); } catch (e) {}
      return hit;
    }
    try {
      const res = await fetch(req);
      if (res && res.ok && cache) { try { await putSafe(cache, req, res); } catch (e) {} }
      return res;
    } catch (e) {
      const alt = cache ? await cache.match(req, { ignoreSearch: true }) : null;
      if (alt) return alt;
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
