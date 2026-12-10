const isEnglish = document.documentElement.lang === 'en';
const menuBtn = document.getElementById('menuBtn');
const closeBtn = document.getElementById('closeBtn');
const navDrawer = document.getElementById('navDrawer');

// Native language links remain usable without JavaScript or browser storage.
document.querySelectorAll('[data-language-link]').forEach(link => {
    const syncLanguageTarget = () => {
        const target = new URL(link.href);
        target.search = window.location.search;
        target.hash = window.location.hash;
        link.href = target.href;
    };
    syncLanguageTarget();
    link.addEventListener('click', syncLanguageTarget);
});

if (menuBtn && closeBtn && navDrawer) {
    const setMenuOpen = (open, restoreFocus = false) => {
        if (!open && navDrawer.contains(document.activeElement)) menuBtn.focus();
        navDrawer.inert = !open;
        navDrawer.classList.toggle('active', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        if (open) closeBtn.focus();
        else if (restoreFocus) menuBtn.focus();
    };
    menuBtn.addEventListener('click', () => setMenuOpen(true));
    closeBtn.addEventListener('click', () => setMenuOpen(false, true));
    navDrawer.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setMenuOpen(false));
    });
    navDrawer.addEventListener('keydown', event => {
        if (event.key === 'Escape') setMenuOpen(false, true);
        if (event.key !== 'Tab') return;
        const controls = navDrawer.querySelectorAll('button, a[href]');
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
    window.matchMedia('(min-width: 769px)').addEventListener('change', event => {
        if (event.matches) setMenuOpen(false);
    });
}

// === GitHub Pinned Projects 동적 연동 로직 ===

const LOCAL_JSON_URL = 'pinned-repos.json';
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

let isFetching = false;

// 기본 대표 이미지 매핑 테이블
const PROJECT_IMAGES = {
    'Magnolia': './img/IMG_8978.jpg',
    'sobdm-project': 'https://images.unsplash.com/photo-1557223562-6c77ef16210f?q=80&w=800', // 성남시 109번 마을버스와 유사한 한국식 초록색 버스 이미지
    'ConvDDI': 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?q=80&w=800',     // 약물 상호작용 관련 알약/의약 이미지
    'junho.art': './img/portfolio_preview.png',                                               // 포트폴리오 웹사이트 이미지
    'TrendXiv': './img/trendxiv_preview.png'                                                  // 트렌드 예측 프로젝트 이미지
};

// Keep the description aligned with what each repository implements.
const PROJECT_DESCRIPTIONS = isEnglish ? {
    'Magnolia': '(On hold) A notification-processing project with Rust and Go decryption modules, aimed at KakaoTalk integration.',
    'sobdm-project': 'An MLP bus-arrival-time prediction project combining bus, traffic, weather, and cyclic time features.',
    'ConvDDI': 'A project combining CNN pill-image classification with ingredient mapping and rule-based contraindication database lookup.',
    'junho.art': 'A bilingual research portfolio built with HTML, CSS, and JavaScript, with GitHub project synchronization.',
    'TrendXiv': 'An exploratory arXiv metadata project using PCA, trend-level classifiers, and comparisons of random and time-based evaluation.',
    'voice-mind': 'A web-based mental-health self-check, usable on any PC, tablet, or phone without installation, that shows depressive tendency from features of the voice (Bronze Prize, Smart IT Creative Work Competition).'
} : {
    'Magnolia': '(일시중단) Rust·Go 복호화 모듈을 구현한 알림 데이터 처리 프로젝트입니다. 카카오톡 연동을 목표로 합니다.',
    'sobdm-project': '버스·교통·날씨 데이터와 주기적 시간 특징을 결합한 MLP 기반 버스 도착 시각 예측 프로젝트입니다.',
    'ConvDDI': 'CNN 약품 이미지 분류, 성분명 매핑, 규칙 기반 병용금기 DB 조회를 연결한 프로젝트입니다.',
    'junho.art': 'HTML·CSS·JavaScript로 만든 국·영문 연구 포트폴리오입니다. GitHub 프로젝트 동기화를 지원합니다.',
    'TrendXiv': 'arXiv 메타데이터에 PCA와 트렌드 수준 분류 모델을 적용하고 무작위 분할과 시간 기반 평가를 비교한 탐색 프로젝트입니다.',
    'voice-mind': '설치 없이 PC·태블릿·스마트폰 어디서든 웹으로 접속해, 목소리의 특징으로 우울 경향을 확인해 보는 마음 건강 자가점검 서비스입니다 (Smart IT 창작물 경진대회 동상).'
};

// 기본 프로젝트 목록 (JSON 생성 전 또는 연동 실패 시 Fallback으로 표시할 고정 정보)
const DEFAULT_PROJECTS = [
    {
        name: 'Magnolia',
        description: PROJECT_DESCRIPTIONS['Magnolia'],
        url: 'https://github.com/4season/Magnolia',
        image: PROJECT_IMAGES['Magnolia'],
        tags: ['Rust', 'Go', 'API', 'KakaoTalk']
    },
    {
        name: 'sobdm-project',
        description: PROJECT_DESCRIPTIONS['sobdm-project'],
        url: 'https://github.com/4season/sobdm-project',
        image: PROJECT_IMAGES['sobdm-project'],
        tags: ['Python', 'Rust', 'R', 'MLP', 'Machine-Learning']
    },
    {
        name: 'ConvDDI',
        description: PROJECT_DESCRIPTIONS['ConvDDI'],
        url: 'https://github.com/4season/ConvDDI',
        image: PROJECT_IMAGES['ConvDDI'],
        tags: ['Python', 'Deep-Learning', 'CNN']
    },
    {
        name: 'Portfolio Website',
        description: PROJECT_DESCRIPTIONS['junho.art'],
        url: 'https://github.com/4season/junho.art',
        image: PROJECT_IMAGES['junho.art'],
        tags: ['HTML', 'CSS', 'JavaScript']
    },
    {
        name: 'TrendXiv',
        description: PROJECT_DESCRIPTIONS['TrendXiv'],
        url: 'https://github.com/4season/TrendXiv',
        image: PROJECT_IMAGES['TrendXiv'],
        tags: ['Python', 'Machine-Learning', 'Data-Analysis']
    }
];

// 프로젝트 카드 HTML 동적 생성 및 렌더링 함수
function renderProjects(projects) {
    const projectGrid = document.getElementById('projectGrid');
    if (!projectGrid) return;

    const fragment = document.createDocumentFragment();
    projects.forEach(project => {
        const card = document.createElement('div');
        card.className = 'project-card glass-card';
        const image = document.createElement('img');
        image.src = project.image;
        image.alt = isEnglish ? `${project.name} project image` : `${project.name} 프로젝트 이미지`;
        image.loading = 'lazy';
        image.addEventListener('error', () => {
            // A failed remote image must not leave a broken-image icon in the card.
            image.hidden = true;
        }, { once: true });
        const header = document.createElement('div');
        header.className = 'project-card-header';
        const title = document.createElement('h3');
        title.textContent = project.name;
        header.append(title);
        const description = document.createElement('p');
        description.textContent = project.description || (isEnglish
            ? 'No detailed description provided on GitHub.' : 'GitHub 프로젝트 상세 설명이 제공되지 않았습니다.');
        const tags = document.createElement('div');
        tags.className = 'tags';
        project.tags.forEach(tag => {
            const label = document.createElement('span');
            label.textContent = tag;
            tags.append(label);
        });
        const link = document.createElement('a');
        link.href = project.url;
        link.className = 'project-link';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = isEnglish ? 'View Details →' : '자세히 보기 →';
        card.append(image, header, description, tags, link);
        fragment.append(card);
    });
    projectGrid.replaceChildren(fragment);
}

async function loadGitHubProjects() {
    if (isFetching) return;
    isFetching = true;
    try {
        // 캐시 방지를 위해 타임스탬프 쿼리 매개변수를 추가하여 매번 최신 데이터를 받아오도록 합니다.
        const response = await fetch(`${LOCAL_JSON_URL}?t=${new Date().getTime()}`);
        if (!response.ok) {
            throw new Error(`정적 JSON 파일 읽기 실패 (상태 코드: ${response.status})`);
        }
        
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error('Invalid project data');
        const pinnedRepos = data.filter(repo => {
            if (!repo || typeof repo.name !== 'string' || typeof repo.url !== 'string') return false;
            try {
                const url = new URL(repo.url);
                return url.protocol === 'https:' && url.hostname === 'github.com';
            } catch (_) { return false; }
        });
        
        if (!Array.isArray(pinnedRepos) || pinnedRepos.length === 0) {
            throw new Error("가져온 핀 저장소 데이터가 비어있거나 올바르지 않습니다.");
        }

        // 로컬 JSON 데이터를 포트폴리오 모델 구조로 매핑
        const projects = pinnedRepos.map(repo => {
            // 태그 설정 (토픽이 있으면 사용하고, 없으면 language를 기본 태그로 사용)
            let tags = Array.isArray(repo.topics) ? repo.topics.filter(t => typeof t === 'string' && t !== 'portfolio') : [];
            if (tags.length === 0 && typeof repo.language === 'string') {
                tags = [repo.language];
            }

            // 대표 이미지: 매핑 테이블 > 동기화 스크립트가 고른 이미지(README 첫 이미지 등) > GitHub og:image
            const owner = repo.nameWithOwner || `4season/${repo.name}`;
            const image = PROJECT_IMAGES[repo.name] || repo.image
                || `https://opengraph.githubassets.com/1/${owner.split('/').map(encodeURIComponent).join('/')}`;

            // 설명 영어 통일 및 매핑 (로컬 매핑 테이블에 영어 설명이 지정되어 있다면 우선 채움)
            const description = (Object.hasOwn(PROJECT_DESCRIPTIONS, repo.name) ? PROJECT_DESCRIPTIONS[repo.name] : null) || (typeof repo.description === 'string' ? repo.description : '');

            // 영어 명칭 특별 맵핑 (junho.art인 경우 화면에 Portfolio Website로 표시)
            const displayName = repo.name === 'junho.art' ? 'Portfolio Website' : repo.name;

            return {
                name: displayName,
                description: description,
                url: repo.url,
                image: image,
                tags: tags
            };
        });

        renderProjects(projects);
        isTimelineLayoutCached = false;
        updateTimelineProgress();
    } catch (error) {
        console.warn('GitHub Pinned 연동 실패 (서버 생성 전이거나 오류), 기본 캐시 데이터로 표시합니다:', error);
        renderProjects(DEFAULT_PROJECTS);
        isTimelineLayoutCached = false;
        updateTimelineProgress();
    } finally {
        isFetching = false;
    }
}

// DOM이 완전히 로드되었는지 확인하고 GitHub 프로젝트 로딩 시작
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        loadGitHubProjects();
        updateTimelineNowNode();
        updateTimelineProgress();
        setInterval(loadGitHubProjects, REFRESH_INTERVAL_MS);
    });
} else {
    loadGitHubProjects();
    updateTimelineNowNode();
    updateTimelineProgress();
    // 5분(300,000ms)마다 백그라운드에서 자동으로 핀 프로젝트 정보를 최신으로 갱신합니다.
    setInterval(loadGitHubProjects, 300000);
}

// === CSS view-timeline 미지원 브라우저용 스크롤 리빌 폴백 ===
function initScrollRevealFallback() {
    // 브라우저가 view-timeline을 지원하는지 체크
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const supportsViewTimeline = CSS.supports && CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    
    if (!supportsViewTimeline) {
        // 미지원 브라우저일 때 HTML/Body에 no-view-timeline 클래스 부여
        document.documentElement.classList.add('no-view-timeline');
        
        // IntersectionObserver를 이용한 인뷰(in-view) 체크
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.15 // 15% 이상 보일 때 활성화
        };
        
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    // 한번 보이면 관찰을 중단하여 성능 확보 (일방향 페이드인 효과)
                    obs.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        // 대상 요소 관찰 시작
        document.querySelectorAll('.reveal-on-scroll').forEach(el => {
            observer.observe(el);
        });
    }
}

// 초기화 함수 실행 등록
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollRevealFallback);
} else {
    initScrollRevealFallback();
}

// 여정 타임라인의 현재 시점 실시간 업데이트 함수
function updateTimelineNowNode() {
    const nowBadge = document.querySelector('.timeline-now-node .now-badge');
    if (!nowBadge) return;
    
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1; // 0-indexed
    
    if (isEnglish) {
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const engMonth = monthNames[today.getMonth()];
        nowBadge.innerHTML = `<i class="fa-solid fa-location-crosshairs fa-spin" aria-hidden="true"></i> Current Journey (${engMonth} ${year})`;
    } else {
        nowBadge.innerHTML = `<i class="fa-solid fa-location-crosshairs fa-spin" aria-hidden="true"></i> 현재 여정 (${year}년 ${month}월)`;
    }
}

// 타임라인 좌표 및 높이를 캐시하여 스크롤 성능 향상 (레이아웃 스래싱 방지)
let cachedTimelinePageTop = 0;
let cachedTimelineHeight = 0;
let cachedNowNodeOffsetTop = 0;
let isTimelineLayoutCached = false;

function cacheTimelineLayout() {
    const timeline = document.querySelector('.timeline');
    const nowNode = document.querySelector('.timeline-now-node');
    if (!timeline) return;

    // 절대 페이지 탑 좌표 계산
    let top = 0;
    let el = timeline;
    while (el) {
        top += el.offsetTop;
        el = el.offsetParent;
    }
    cachedTimelinePageTop = top;
    cachedTimelineHeight = timeline.offsetHeight;

    if (nowNode) {
        // .timeline-now-node의 offsetTop은 부모인 .timeline 기준
        cachedNowNodeOffsetTop = nowNode.offsetTop + (nowNode.offsetHeight / 2);
    }
    isTimelineLayoutCached = true;
}

// 타임라인 스크롤 프로그래스바 업데이트 함수
function updateTimelineProgress() {
    const timeline = document.querySelector('.timeline');
    const progressLine = document.querySelector('.timeline-line-progress');
    const nowNode = document.querySelector('.timeline-now-node');
    if (!timeline || !progressLine) return;
    
    // 캐시가 유효하지 않으면 갱신
    if (!isTimelineLayoutCached) {
        cacheTimelineLayout();
    }
    
    const scrollTop = window.scrollY || window.pageYOffset;
    const windowHeight = window.innerHeight;
    const startY = windowHeight * 0.8;
    
    let progress = 0;
    // 타임라인 시작점이 화면 80%에 걸릴 때부터 진행률 업데이트 시작
    if (scrollTop + startY > cachedTimelinePageTop) {
        const scrolled = (scrollTop + startY) - cachedTimelinePageTop;
        progress = (scrolled / cachedTimelineHeight) * 100;
    }
    
    // 현재 여정 노드(nowNode)가 존재할 경우, 선이 이 노드를 초과하여 나아가지 못하게 제한
    if (nowNode && cachedNowNodeOffsetTop > 0) {
        const maxProgress = (cachedNowNodeOffsetTop / cachedTimelineHeight) * 100;
        progress = Math.min(progress, maxProgress);
    }
    
    progress = Math.max(0, Math.min(100, progress));
    progressLine.style.height = `${progress}%`;
    const progressHeight = (progress / 100) * cachedTimelineHeight;
    const items = document.querySelectorAll('.timeline-item');

    items.forEach((item, index) => {
        const dot = item.querySelector('.timeline-dot');
        if (!dot) return;
        
        // 아이템의 top 좌표에 40px(점의 세로 중간값)을 더해 판정 높이 계산
        const itemY = item.offsetTop + 40; 
        
        const isActive = progressHeight >= itemY;
        
        if (isActive) {
            dot.classList.add('active');
            item.classList.add('active');
        } else {
            dot.classList.remove('active');
            item.classList.remove('active');
        }
    });
}

// 스크롤 및 브라우저 크기 변경 리스너 등록
window.addEventListener('scroll', updateTimelineProgress);

let lastWidth = window.innerWidth;
window.addEventListener('resize', () => {
    // 모바일 스크롤 시 주소창 여닫힘에 따른 높이(height) 단독 변화 시의 레이아웃 재계산(스래싱) 방지
    if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        isTimelineLayoutCached = false; // 가로 크기가 변경되었을 때만 캐시 무효화
        updateTimelineProgress();
    }
});

window.addEventListener('load', () => {
    isTimelineLayoutCached = false; // 이미지/폰트 등 모든 리소스 로드 시 캐시 무효화
    updateTimelineProgress();
});


