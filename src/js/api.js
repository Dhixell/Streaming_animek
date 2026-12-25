import { API_BASE_URL } from './config.js';

export function handleExpiredSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    sessionStorage.setItem('auth_notice', 'Sesi Anda telah berakhir atau token tidak valid. Silakan login kembali.');
    window.location.href = 'login.html';
}

/**
 * Fungsi fetch terpusat untuk seluruh komunikasi dengan API Laravel.
 * Otomatis melampirkan Bearer token JWT dan menangani status 401 serta error JSON.
 */
export async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const isFormData = options.body instanceof FormData;

    const headers = {
        Accept: 'application/json',
        ...options.headers,
    };

    if (!isFormData && options.body && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401 && !options.skipAuthRedirect) {
        handleExpiredSession();
        throw new Error('Sesi berakhir, silakan login ulang.');
    }

    if (response.status === 204) {
        return null;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const error = new Error(data?.message || `Terjadi kesalahan (${response.status})`);
        error.status = response.status;
        error.body = data;
        throw error;
    }

    return data;
}

export function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

export function clearFieldErrors(form) {
    form.querySelectorAll('.field-error').forEach((el) => {
        el.textContent = '';
    });
}

export function showFieldErrors(form, errors) {
    if (!errors || typeof errors !== 'object') return;
    Object.entries(errors).forEach(([field, messages]) => {
        const errorEl = form.querySelector(`#error-${field}`);
        if (errorEl && Array.isArray(messages) && messages.length > 0) {
            errorEl.textContent = messages[0];
        }
    });
}

export function setButtonLoading(button, isLoading, loadingText = 'Memproses...') {
    if (!button) return;
    if (isLoading) {
        button.dataset.originalText = button.textContent;
        button.disabled = true;
        button.textContent = loadingText;
    } else {
        button.disabled = false;
        if (button.dataset.originalText) {
            button.textContent = button.dataset.originalText;
        }
    }
}

export function showBanner(element, message, type = 'error') {
    if (!element) return;
    element.textContent = message;
    const styles = {
        error: 'border-rose-500/40 bg-rose-500/15 text-rose-200',
        success: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
        warning: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
    };
    element.className = `mb-5 rounded-xl border px-4 py-3 text-xs font-semibold ${styles[type] || styles.error}`;
    element.classList.remove('hidden');
}

export function hideBanner(element) {
    if (!element) return;
    element.textContent = '';
    element.classList.add('hidden');
}
