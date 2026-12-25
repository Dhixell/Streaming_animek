import {
    apiFetch,
    clearFieldErrors,
    escapeHtml,
    hideBanner,
    setButtonLoading,
    showBanner,
    showFieldErrors,
} from './api.js';
import { getAuthState } from './auth.js';

let editingId = null;
let studioMedia = [];

function enforceCreatorGuard() {
    const { token, role } = getAuthState();

    if (!token) {
        sessionStorage.setItem('auth_notice', 'Silakan login sebagai creator untuk mengakses Creator Studio.');
        window.location.href = 'login.html';
        return false;
    }

    if (role !== 'creator') {
        sessionStorage.setItem('auth_notice', 'Akses ditolak. Halaman Creator Studio hanya untuk role creator.');
        window.location.href = 'login.html';
        return false;
    }

    return true;
}

function resetFormMode() {
    const form = document.querySelector('#studio-form');
    const formTitle = document.querySelector('#form-title');
    const submitBtn = document.querySelector('#btn-submit-media');
    const cancelBtn = document.querySelector('#btn-cancel-edit');
    const previewWrap = document.querySelector('#current-thumb-preview');

    editingId = null;
    form?.reset();
    if (form) clearFieldErrors(form);
    if (formTitle) formTitle.textContent = 'Tambah Konten Baru';
    if (submitBtn) submitBtn.textContent = 'Simpan Konten';
    cancelBtn?.classList.add('hidden');
    previewWrap?.classList.add('hidden');
}

function startEdit(mediaId) {
    const item = studioMedia.find((m) => m.id === mediaId);
    if (!item) return;

    const form = document.querySelector('#studio-form');
    const formTitle = document.querySelector('#form-title');
    const submitBtn = document.querySelector('#btn-submit-media');
    const cancelBtn = document.querySelector('#btn-cancel-edit');
    const previewWrap = document.querySelector('#current-thumb-preview');
    const previewImg = document.querySelector('#current-thumb-img');

    editingId = item.id;
    clearFieldErrors(form);

    form.title.value = item.title;
    form.type.value = item.type;
    form.genre.value = item.genre;
    form.duration_minutes.value = item.duration_minutes;
    form.release_year.value = item.release_year;
    form.thumbnail.value = '';

    if (formTitle) formTitle.textContent = `Edit Konten: ${item.title}`;
    if (submitBtn) submitBtn.textContent = 'Perbarui Konten';
    cancelBtn?.classList.remove('hidden');

    if (item.thumbnail_url && previewWrap && previewImg) {
        previewImg.src = item.thumbnail_url;
        previewWrap.classList.remove('hidden');
    } else {
        previewWrap?.classList.add('hidden');
    }

    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderStudioList(items) {
    const listEl = document.querySelector('#studio-media-list');
    if (!listEl) return;

    if (!items.length) {
        listEl.innerHTML =
            '<div class="col-span-full rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8 text-center text-sm text-slate-400">Belum ada konten di Creator Studio.</div>';
        return;
    }

    listEl.innerHTML = items
        .map((item) => {
            const thumbHtml = item.thumbnail_url
                ? `<img class="h-44 w-full object-cover" src="${escapeHtml(item.thumbnail_url)}" alt="${escapeHtml(item.title)}">`
                : `<div class="flex h-44 w-full items-center justify-center bg-white/[0.03] text-xs font-semibold text-slate-500">Tidak ada thumbnail</div>`;

            const badgeClass =
                item.type === 'music'
                    ? 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300'
                    : 'border-[#ff640a]/30 bg-[#ff640a]/15 text-[#ff7a29]';

            return `
                <article class="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b0b12]/90 shadow-lg transition hover:border-[#ff640a]/40">
                    ${thumbHtml}
                    <div class="p-5">
                        <span class="inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeClass}">${escapeHtml(item.type)}</span>
                        <h3 class="mt-2.5 text-base font-bold text-white line-clamp-1">${escapeHtml(item.title)}</h3>
                        <p class="mt-1 text-xs text-slate-400">${escapeHtml(item.genre)} &bull; ${escapeHtml(item.release_year)}</p>
                        <p class="mt-0.5 text-xs text-slate-500">Durasi: ${escapeHtml(item.duration_minutes)} menit</p>
                        <div class="mt-4 flex gap-2 border-t border-white/[0.06] pt-3">
                            <button type="button" class="btn-edit flex-1 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:border-white/30 hover:bg-white/10" data-id="${item.id}">Edit</button>
                            <button type="button" class="btn-delete flex-1 rounded-lg border border-rose-500/30 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-300 transition hover:bg-rose-500/25" data-id="${item.id}">Hapus</button>
                        </div>
                    </div>
                </article>
            `;
        })
        .join('');

    listEl.querySelectorAll('.btn-edit').forEach((btn) => {
        btn.addEventListener('click', () => startEdit(Number(btn.dataset.id)));
    });

    listEl.querySelectorAll('.btn-delete').forEach((btn) => {
        btn.addEventListener('click', () => deleteMedia(Number(btn.dataset.id), btn));
    });
}

async function loadStudioMedia() {
    const loadingEl = document.querySelector('#studio-loading');
    const alertEl = document.querySelector('#studio-alert');
    const listEl = document.querySelector('#studio-media-list');

    loadingEl?.classList.remove('hidden');
    if (listEl) listEl.innerHTML = '';

    try {
        const result = await apiFetch('/creator/media');
        studioMedia = Array.isArray(result?.data) ? result.data : [];
        renderStudioList(studioMedia);
    } catch (error) {
        if (error.status === 403) {
            showBanner(alertEl, 'Akses ditolak (403): Akun Anda tidak memiliki role creator.', 'error');
        } else {
            showBanner(alertEl, `Gagal memuat data Creator Studio: ${error.message}`, 'error');
        }
    } finally {
        loadingEl?.classList.add('hidden');
    }
}

async function handleFormSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const submitBtn = document.querySelector('#btn-submit-media');
    const alertEl = document.querySelector('#studio-alert');

    clearFieldErrors(form);
    hideBanner(alertEl);
    setButtonLoading(submitBtn, true, editingId ? 'Memperbarui...' : 'Menyimpan...');

    const formData = new FormData(form);
    const fileInput = form.querySelector('input[name="thumbnail"]');
    if (!fileInput?.files?.length) {
        formData.delete('thumbnail');
    }

    let endpoint = '/creator/media';
    if (editingId) {
        endpoint = `/creator/media/${editingId}`;
        formData.append('_method', 'PATCH');
    }

    try {
        const result = await apiFetch(endpoint, {
            method: 'POST',
            body: formData,
        });

        showBanner(
            alertEl,
            result?.message || (editingId ? 'Konten berhasil diperbarui.' : 'Konten berhasil ditambahkan.'),
            'success'
        );
        resetFormMode();
        await loadStudioMedia();
    } catch (error) {
        if (error.status === 422) {
            showFieldErrors(form, error.body?.errors);
            showBanner(alertEl, 'Periksa kembali input Anda yang tidak valid.', 'error');
        } else if (error.status === 403) {
            showBanner(alertEl, 'Akses ditolak (403): Hanya creator yang dapat mengelola konten.', 'error');
        } else {
            showBanner(alertEl, error.message || 'Gagal menyimpan konten.', 'error');
        }
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

async function deleteMedia(mediaId, buttonEl) {
    const confirmed = confirm('Yakin ingin menghapus konten ini? Tindakan ini tidak dapat dibatalkan.');
    if (!confirmed) return;

    const alertEl = document.querySelector('#studio-alert');
    hideBanner(alertEl);
    setButtonLoading(buttonEl, true, 'Menghapus...');

    try {
        await apiFetch(`/creator/media/${mediaId}`, {
            method: 'DELETE',
        });

        if (editingId === mediaId) {
            resetFormMode();
        }
        showBanner(alertEl, 'Konten berhasil dihapus.', 'success');
        await loadStudioMedia();
    } catch (error) {
        if (error.status === 403) {
            showBanner(alertEl, 'Akses ditolak (403): Anda tidak memiliki izin menghapus konten.', 'error');
        } else if (error.status === 404) {
            showBanner(alertEl, 'Konten tidak ditemukan, mungkin sudah dihapus sebelumnya.', 'warning');
            await loadStudioMedia();
        } else {
            showBanner(alertEl, `Gagal menghapus konten: ${error.message}`, 'error');
        }
        setButtonLoading(buttonEl, false);
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    if (!enforceCreatorGuard()) return;

    try {
        const meResult = await apiFetch('/auth/me');
        if (meResult?.data?.role !== 'creator') {
            sessionStorage.setItem('auth_notice', 'Akses ditolak. Halaman ini khusus untuk role creator.');
            window.location.href = 'login.html';
            return;
        }
    } catch {
        return;
    }

    document.querySelector('#studio-form')?.addEventListener('submit', handleFormSubmit);
    document.querySelector('#btn-cancel-edit')?.addEventListener('click', resetFormMode);

    await loadStudioMedia();
});
