const ACCESS_KEY = "exAlDsg0GhaOsU2k4r2wG8VCIfwLwQQGHiFoXzGuYOw";
const BASE_URL = "https://api.unsplash.com/search/photos";

// DOM Elements
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const filterOrientation = document.getElementById('filter-orientation');
const filterSort = document.getElementById('filter-sort');
const gallery = document.getElementById('image-gallery');
const skeletonGallery = document.getElementById('gallery-skeleton');
const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const retryBtn = document.getElementById('retry-btn');
const loadMoreSection = document.getElementById('load-more-section');
const loadMoreBtn = document.getElementById('load-more-btn');
const loadMoreSpinner = document.getElementById('load-more-spinner');
const loadMoreIcon = document.getElementById('load-more-icon');
const themeToggle = document.getElementById('theme-toggle');
const favoritesToggle = document.getElementById('favorites-toggle');
const favCount = favoritesToggle.querySelector('.count');
const scrollToTopBtn = document.getElementById('scroll-to-top');

// Modal Elements
const modal = document.getElementById('image-modal');
const modalImage = document.getElementById('modal-image');
const modalClose = modal.querySelector('.modal-close');
const modalBackdrop = modal.querySelector('.modal-backdrop');
const modalPhotographer = document.getElementById('modal-photographer');
const modalDescription = document.getElementById('modal-description');
const modalDetails = document.getElementById('modal-details');
const modalTags = document.getElementById('modal-tags');
const modalLikeBtn = document.getElementById('modal-like-btn');
const modalDownloadLink = document.getElementById('modal-download-link');

// App State
let currentQuery = '';
let page = 1;
const PER_PAGE = 24;
let favorites = JSON.parse(localStorage.getItem('unsplash_favorites') || '[]');
let isShowingFavorites = false;

// Initialization
function init() {
    setupEventListeners();
    updateFavUI();
    loadTheme();
}

function setupEventListeners() {
    searchForm.addEventListener('submit', handleSearch);
    loadMoreBtn.addEventListener('click', loadMoreImages);
    retryBtn.addEventListener('click', () => handleSearch({ preventDefault: () => {} }));
    
    // Filters auto-trigger search if query exists
    filterOrientation.addEventListener('change', () => { if(currentQuery) handleSearch({ preventDefault: () => {} }); });
    filterSort.addEventListener('change', () => { if(currentQuery) handleSearch({ preventDefault: () => {} }); });

    // Theme Toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Favorites Toggle
    favoritesToggle.addEventListener('click', toggleFavoritesView);

    // Modal
    modalClose.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    // Scroll
    window.addEventListener('scroll', handleScroll);
    scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Logic: Search & Fetch
async function handleSearch(e) {
    if (e) e.preventDefault();
    
    const query = searchInput.value.trim();
    if (!query && !isShowingFavorites) return;

    isShowingFavorites = false;
    currentQuery = query;
    page = 1;
    
    gallery.innerHTML = '';
    hideError();
    hideLoadMore();
    showSkeleton();
    
    await fetchImages();
}

async function loadMoreImages() {
    page++;
    showLoadMoreSpinner(true);
    await fetchImages(true);
    showLoadMoreSpinner(false);
}

async function fetchImages(append = false) {
    const orientation = filterOrientation.value;
    const sortBy = filterSort.value;
    
    let url = `${BASE_URL}?query=${encodeURIComponent(currentQuery)}&page=${page}&per_page=${PER_PAGE}&order_by=${sortBy}&client_id=${ACCESS_KEY}`;
    if (orientation) url += `&orientation=${orientation}`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(response.status === 403 ? "Rate limit reached" : `API Error: ${response.status}`);

        const data = await response.json();
        hideSkeleton();

        if (data.results.length === 0 && page === 1) {
            showError(`No results for "${currentQuery}". Try something else.`);
            return;
        }

        renderImages(data.results, append);
        
        if (page < data.total_pages) showLoadMore();
        else hideLoadMore();

    } catch (error) {
        hideSkeleton();
        showError(error.message);
    }
}

// Logic: Favorites
function toggleFavoritesView() {
    isShowingFavorites = !isShowingFavorites;
    if (isShowingFavorites) {
        gallery.innerHTML = '';
        if (favorites.length === 0) {
            gallery.innerHTML = '<div class="empty-state"><p>No favorites saved yet.</p></div>';
            hideLoadMore();
            return;
        }
        renderImages(favorites, false);
        hideLoadMore();
        scrollToTopBtn.click();
    } else {
        handleSearch();
    }
}

function toggleFavorite(photo, btn) {
    const index = favorites.findIndex(f => f.id === photo.id);
    if (index === -1) {
        favorites.push(photo);
        btn.classList.add('active');
        btn.innerHTML = '<i class="fa-solid fa-heart"></i>';
    } else {
        favorites.splice(index, 1);
        btn.classList.remove('active');
        btn.innerHTML = '<i class="fa-regular fa-heart"></i>';
        
        // If we are in favorites view, remove the card immediately
        if (isShowingFavorites) {
            const card = btn.closest('.image-card');
            card.style.opacity = '0';
            setTimeout(() => card.remove(), 300);
        }
    }
    localStorage.setItem('unsplash_favorites', JSON.stringify(favorites));
    updateFavUI();
}

// Rendering
function renderImages(images, append) {
    if (!append) gallery.innerHTML = '';
    
    images.forEach(photo => {
        const isFav = favorites.some(f => f.id === photo.id);
        
        const card = document.createElement('div');
        card.className = 'image-card';
        card.innerHTML = `
            <img src="${photo.urls.regular}" alt="${photo.alt_description || 'Unsplash'}" loading="lazy">
            <div class="image-overlay">
                <div class="photographer-info">
                    <img src="${photo.user.profile_image.small}" alt="${photo.user.name}">
                    <span class="photographer-name">${photo.user.name}</span>
                </div>
            </div>
            <div class="card-actions">
                <button class="action-btn fav-btn ${isFav ? 'active' : ''}" title="Favorite">
                    <i class="fa-${isFav ? 'solid' : 'regular'} fa-heart"></i>
                </button>
                <a href="${photo.links.download}?force=true" target="_blank" class="action-btn" title="Download">
                    <i class="fa-solid fa-arrow-down"></i>
                </a>
            </div>
        `;

        // Card Clicks
        card.querySelector('.fav-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFavorite(photo, e.currentTarget);
        });
        
        card.addEventListener('click', () => openModal(photo));

        gallery.appendChild(card);
    });
}

// Modal Logic
function openModal(photo) {
    modalImage.src = photo.urls.regular;
    modalImage.alt = photo.alt_description || 'Unsplash Image';
    
    modalPhotographer.innerHTML = `
        <img src="${photo.user.profile_image.medium}" alt="${photo.user.name}">
        <div>
            <div class="photographer-name">${photo.user.name}</div>
            <a href="${photo.user.links.html}" target="_blank" style="font-size: 0.8rem">@${photo.user.username}</a>
        </div>
    `;

    modalDescription.textContent = photo.description || photo.alt_description || 'No description available.';
    
    modalDetails.innerHTML = `
        <div class="detail-item">
            <span class="detail-label">Views</span>
            <span class="detail-value">${photo.views?.toLocaleString() || 'N/A'}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Downloads</span>
            <span class="detail-value">${photo.downloads?.toLocaleString() || 'N/A'}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Camera</span>
            <span class="detail-value">${photo.exif?.model || 'N/A'}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Location</span>
            <span class="detail-value">${photo.location?.name || 'Unknown'}</span>
        </div>
    `;

    // Tags
    modalTags.innerHTML = '';
    const tags = photo.tags || [];
    tags.slice(0, 6).forEach(tag => {
        const span = document.createElement('span');
        span.className = 'tag';
        span.textContent = tag.title;
        modalTags.appendChild(span);
    });

    // Like btn in modal
    const isFav = favorites.some(f => f.id === photo.id);
    modalLikeBtn.className = `action-btn ${isFav ? 'active' : ''}`;
    modalLikeBtn.innerHTML = `<i class="fa-${isFav ? 'solid' : 'regular'} fa-heart"></i>`;
    modalLikeBtn.onclick = () => {
        toggleFavorite(photo, modalLikeBtn);
        // Sync with gallery card if it exists
        const galleryCardBtn = Array.from(document.querySelectorAll('.image-card')).find(c => c.dataset?.id === photo.id)?.querySelector('.fav-btn');
        if (galleryCardBtn) {
           galleryCardBtn.classList.toggle('active', modalLikeBtn.classList.contains('active'));
           galleryCardBtn.innerHTML = modalLikeBtn.innerHTML;
        }
    };

    modalDownloadLink.href = `${photo.links.download}?force=true`;
    
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
}

// Helpers
function showSkeleton() {
    skeletonGallery.innerHTML = Array(6).fill('<div class="skeleton-card"></div>').join('');
    skeletonGallery.classList.remove('hidden');
}

function hideSkeleton() {
    skeletonGallery.classList.add('hidden');
}

function showError(msg) {
    errorText.textContent = msg;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}

function showLoadMore() {
    loadMoreSection.classList.remove('hidden');
}

function hideLoadMore() {
    loadMoreSection.classList.add('hidden');
}

function showLoadMoreSpinner(show) {
    loadMoreSpinner.classList.toggle('hidden', !show);
    loadMoreIcon.classList.toggle('hidden', show);
}

function updateFavUI() {
    favCount.textContent = favorites.length;
    favCount.classList.toggle('hidden', favorites.length === 0);
}

function toggleTheme() {
    const isLight = document.body.classList.toggle('light-theme');
    localStorage.setItem('unsplash_theme', isLight ? 'light' : 'dark');
    themeToggle.innerHTML = isLight ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
}

function loadTheme() {
    const theme = localStorage.getItem('unsplash_theme');
    if (theme === 'light') toggleTheme();
}

function handleScroll() {
    if (window.scrollY > 500) scrollToTopBtn.classList.remove('hidden');
    else scrollToTopBtn.classList.add('hidden');
}

init();
