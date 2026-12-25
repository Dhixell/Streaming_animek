import { apiFetch, escapeHtml, hideBanner, showBanner } from './api.js';

let allMedia = [];

function renderMediaCards(items) {
    const gridEl = document.querySelector('#flipplay-api-media-grid');
    if (!gridEl) return;

    if (!items.length) {
        gridEl.innerHTML =
            '<div class="col-span-full rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8 text-center text-sm text-slate-400">Belum ada konten yang sesuai.</div>';
        return;
    }

    gridEl.innerHTML = items
        .map((item) => {
            const thumbHtml = item.thumbnail_url
                ? `<img class="h-44 w-full object-cover transition duration-500 group-hover:scale-105" src="${escapeHtml(item.thumbnail_url)}" alt="${escapeHtml(item.title)}" loading="lazy">`
                : `<div class="flex h-44 w-full items-center justify-center bg-gradient-to-br from-white/[0.04] to-white/[0.01] text-xs font-semibold text-slate-500">Tidak ada thumbnail</div>`;

            const badgeClass =
                item.type === 'music'
                    ? 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300'
                    : 'border-[#ff640a]/30 bg-[#ff640a]/15 text-[#ff7a29]';

            return `
                <article class="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b0b12]/90 shadow-lg transition hover:-translate-y-1 hover:border-[#ff640a]/40">
                    <div class="overflow-hidden">${thumbHtml}</div>
                    <div class="p-5">
                        <span class="inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeClass}">${escapeHtml(item.type)}</span>
                        <h3 class="mt-2.5 text-base font-bold text-white line-clamp-1">${escapeHtml(item.title)}</h3>
                        <p class="mt-1 text-xs text-slate-400">${escapeHtml(item.genre)} &bull; ${escapeHtml(item.release_year)}</p>
                        <p class="mt-0.5 text-xs text-slate-500">Durasi: ${escapeHtml(item.duration_minutes)} menit</p>
                    </div>
                </article>
            `;
        })
        .join('');
}

function applyFilters() {
    const keyword = (document.querySelector('#api-media-search')?.value || '').trim().toLowerCase();
    const typeFilter = document.querySelector('#api-media-type-filter')?.value || 'all';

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
    const loadingEl = document.querySelector('#api-media-loading');
    const errorEl = document.querySelector('#api-media-error');
    const gridEl = document.querySelector('#flipplay-api-media-grid');
    if (!gridEl) return;

    loadingEl?.classList.remove('hidden');
    hideBanner(errorEl);
    gridEl.innerHTML = '';

    try {
        const result = await apiFetch('/media', { skipAuthRedirect: true });
        allMedia = Array.isArray(result?.data) ? result.data : [];
        applyFilters();
    } catch (error) {
        showBanner(
            errorEl,
            `Backend Laravel API belum aktif (${error.message}). Jalankan "php artisan serve" di folder FlipPlay-API untuk melihat katalog Creator.`,
            'warning'
        );
    } finally {
        loadingEl?.classList.add('hidden');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('#api-media-search')?.addEventListener('input', applyFilters);
    document.querySelector('#api-media-type-filter')?.addEventListener('change', applyFilters);
    loadPublicMedia();
});
