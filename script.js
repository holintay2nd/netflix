// API 설정
const API_KEY = '784edc0afb3fe333764a07755c9b3198';
const API_BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// DOM 요소들
const moviesGrid = document.getElementById('moviesGrid');
const loading = document.getElementById('loading');

// 현재 상영 중인 영화 데이터를 가져오는 함수
async function fetchNowPlayingMovies() {
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=1`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error('영화 데이터를 가져오는 중 오류 발생:', error);
        showError('영화 정보를 불러오는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
        return [];
    } finally {
        showLoading(false);
    }
}

// 영화 카드를 생성하는 함수
function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    
    // 포스터 이미지 URL 생성
    const posterUrl = movie.poster_path 
        ? `${IMAGE_BASE_URL}${movie.poster_path}`
        : 'https://via.placeholder.com/300x450/333333/ffffff?text=No+Image';
    
    // 개봉일 포맷팅
    const releaseDate = movie.release_date 
        ? new Date(movie.release_date).toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
        : '개봉일 미정';
    
    // 평점 포맷팅
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
    
    card.innerHTML = `
        <img src="${posterUrl}" alt="${movie.title}" class="movie-poster" loading="lazy">
        <div class="movie-rating">⭐ ${rating}</div>
        <div class="movie-info">
            <h4 class="movie-title">${movie.title}</h4>
            <p class="movie-release-date">${releaseDate}</p>
        </div>
    `;
    
    // 카드 클릭 이벤트 (선택사항)
    card.addEventListener('click', () => {
        showMovieDetails(movie);
    });
    
    return card;
}

// 영화 상세 정보 모달 (간단한 alert로 구현)
function showMovieDetails(movie) {
    const overview = movie.overview || '줄거리 정보가 없습니다.';
    const genreNames = movie.genre_ids ? '장르 정보 로딩 중...' : '장르 정보 없음';
    
    alert(`
🎬 ${movie.title}

📅 개봉일: ${movie.release_date ? new Date(movie.release_date).toLocaleDateString('ko-KR') : '미정'}
⭐ 평점: ${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}/10
👥 관객 수: ${movie.vote_count ? movie.vote_count.toLocaleString() : 'N/A'}명

📖 줄거리:
${overview}
    `);
}

// 영화 그리드에 카드들을 추가하는 함수
function displayMovies(movies) {
    moviesGrid.innerHTML = '';
    
    if (movies.length === 0) {
        showError('현재 상영 중인 영화가 없습니다.');
        return;
    }
    
    movies.forEach(movie => {
        const movieCard = createMovieCard(movie);
        moviesGrid.appendChild(movieCard);
    });
}

// 로딩 상태 표시/숨김
function showLoading(show) {
    if (show) {
        loading.classList.remove('hidden');
    } else {
        loading.classList.add('hidden');
    }
}

// 에러 메시지 표시
function showError(message) {
    moviesGrid.innerHTML = `
        <div class="error-message">
            <p>${message}</p>
        </div>
    `;
}

// 헤더 스크롤 효과
function handleHeaderScroll() {
    const header = document.querySelector('.header');
    const scrolled = window.scrollY > 100;
    
    if (scrolled) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

// 페이지 초기화 함수
async function init() {
    try {
        // 현재 상영 중인 영화 데이터 가져오기
        const movies = await fetchNowPlayingMovies();
        
        // 영화 카드들 표시
        displayMovies(movies);
        
        console.log(`${movies.length}개의 현재 상영 중인 영화를 로드했습니다.`);
    } catch (error) {
        console.error('페이지 초기화 중 오류 발생:', error);
    }
}

// 이벤트 리스너 등록
window.addEventListener('scroll', handleHeaderScroll);

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', init);

// 네비게이션 링크 클릭 이벤트 (기본 동작 방지)
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        
        // 활성 링크 업데이트
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        // 여기에 각 섹션으로 스크롤하는 로직을 추가할 수 있습니다
        console.log(`${link.textContent} 클릭됨`);
    });
});

// 무한 스크롤 기능 (선택사항)
let isLoadingMore = false;
let currentPage = 1;

async function loadMoreMovies() {
    if (isLoadingMore) return;
    
    isLoadingMore = true;
    currentPage++;
    
    try {
        const response = await fetch(`${API_BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=${currentPage}`);
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            data.results.forEach(movie => {
                const movieCard = createMovieCard(movie);
                moviesGrid.appendChild(movieCard);
            });
        }
    } catch (error) {
        console.error('추가 영화 로드 중 오류:', error);
    } finally {
        isLoadingMore = false;
    }
}

// 스크롤 이벤트로 무한 스크롤 구현
window.addEventListener('scroll', () => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 1000) {
        loadMoreMovies();
    }
});
