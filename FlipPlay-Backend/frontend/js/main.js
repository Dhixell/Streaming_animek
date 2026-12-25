import { apiFetch, escapeHtml, hideBanner, showBanner } from './api.js';

let allMedia = [];

function renderMediaCards(items) {
    const gridEl = document.querySelector('#media-grid');
    if (!gridEl) return;

    if (!items.length) {
        gridEl.innerHTML = '<p class="subtitle">Belum ada konten yang sesuai.</p>';
        return;
    }

    gridEl.innerHTML = items
        .map((item) => {
            const thumbHtml = item.thumbnail_url
                ? `<img class="media-thumb" src="${escapeHtml(item.thumbnail_url)}" alt="${escapeHtml(item.title)}">`
                : `<div class="media-thumb-placeholder">Tidak ada thumbnail</div>`;

            const badgeClass = item.type === 'music' ? 'music' : 'movie';

            return `
                <article class="media-card">
                    ${thumbHtml}
                    <div class="media-body">
                        <span class="type-badge ${badgeClass}">${escapeHtml(item.type)}</span>
                        <h3 class="media-title">${escapeHtml(item.title)}</h3>
                        <p class="media-meta">${escapeHtml(item.genre)} &bull; ${escapeHtml(item.release_year)}</p>
                        <p class="media-meta">Durasi: ${escapeHtml(item.duration_minutes)} menit</p>
                    </div>
                </article>
            `;
        })
        .join('');
}

function applyFilters() {
    const keyword = (document.querySelector('#search-input')?.value || '').trim().toLowerCase();
    const typeFilter = document.querySelector('#type-filter')?.value || 'all';

    const filtered = allMedia.filter((item) => {
        const matchKeyword =
            item.title.toLowerCase().includes(keyword) ||
            item.genre.toLowerCase().includes(keyword);
        const matchType = typeFilter === 'all' || item.type === typeFilter;
        return matchKeyword && matchType;
    });

    renderMediaCards(filtered);
}

async function loadPublicMedia() {
    const loadingEl = document.querySelector('#media-loading');
    const errorEl = document.querySelector('#media-error');
    const gridEl = document.querySelector('#media-grid');

    loadingEl?.classList.remove('hidden');
    hideBanner(errorEl);
    if (gridEl) gridEl.innerHTML = '';

    try {
        const result = await apiFetch('/media', { skipAuthRedirect: true });
        allMedia = Array.isArray(result?.data) ? result.data : [];
        applyFilters();
    } catch (error) {
        showBanner(errorEl, `Gagal memuat konten FlipPlay: ${error.message}`, 'error');
    } finally {
        loadingEl?.classList.add('hidden');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('#search-input')?.addEventListener('input', applyFilters);
    document.querySelector('#type-filter')?.addEventListener('change', applyFilters);
    loadPublicMedia();
});
