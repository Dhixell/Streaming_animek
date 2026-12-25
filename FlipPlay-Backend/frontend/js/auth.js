import {
    apiFetch,
    clearFieldErrors,
    hideBanner,
    setButtonLoading,
    showBanner,
    showFieldErrors,
} from './api.js';

export function getAuthState() {
    return {
        token: localStorage.getItem('token'),
        role: localStorage.getItem('userRole'),
        name: localStorage.getItem('userName'),
    };
}

export function renderNavigation() {
    const { token, role, name } = getAuthState();

    const creatorMenuEl = document.querySelector('#creator-studio-menu');
    const loginLinkEl = document.querySelector('#nav-login');
    const registerLinkEl = document.querySelector('#nav-register');
    const userBadgeEl = document.querySelector('#nav-user-badge');
    const logoutBtnEl = document.querySelector('#btn-logout');

    if (creatorMenuEl) {
        if (token && role === 'creator') {
            creatorMenuEl.classList.remove('hidden');
        } else {
            creatorMenuEl.classList.add('hidden');
        }
    }

    if (token) {
        loginLinkEl?.classList.add('hidden');
        registerLinkEl?.classList.add('hidden');
        logoutBtnEl?.classList.remove('hidden');
        if (userBadgeEl) {
            userBadgeEl.classList.remove('hidden');
            userBadgeEl.innerHTML = '';
            const nameNode = document.createTextNode(name || 'Akun');
            const roleSpan = document.createElement('span');
            roleSpan.className = `role-pill ${role === 'creator' ? 'creator' : 'user'}`;
            roleSpan.textContent = role || 'user';
            userBadgeEl.appendChild(nameNode);
            userBadgeEl.appendChild(roleSpan);
        }
    } else {
        loginLinkEl?.classList.remove('hidden');
        registerLinkEl?.classList.remove('hidden');
        logoutBtnEl?.classList.add('hidden');
        userBadgeEl?.classList.add('hidden');
    }

    if (logoutBtnEl && !logoutBtnEl.dataset.bound) {
        logoutBtnEl.dataset.bound = 'true';
        logoutBtnEl.addEventListener('click', logout);
    }
}

export async function logout() {
    const logoutBtn = document.querySelector('#btn-logout');
    setButtonLoading(logoutBtn, true, 'Keluar...');
    try {
        await apiFetch('/auth/logout', {
            method: 'POST',
            skipAuthRedirect: true,
        });
    } catch {
        // Tetap hapus token lokal meskipun token sudah kedaluwarsa di server
    } finally {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        window.location.href = 'login.html';
    }
}

function initLoginPage() {
    const loginForm = document.querySelector('#login-form');
    if (!loginForm) return;

    const alertBox = document.querySelector('#auth-alert');
    const notice = sessionStorage.getItem('auth_notice');
    if (notice) {
        showBanner(alertBox, notice, 'warning');
        sessionStorage.removeItem('auth_notice');
    }

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        clearFieldErrors(loginForm);
        hideBanner(alertBox);
        setButtonLoading(submitBtn, true, 'Masuk...');

        const payload = {
            email: loginForm.email.value.trim(),
            password: loginForm.password.value,
        };

        try {
            const result = await apiFetch('/auth/login', {
                method: 'POST',
                body: JSON.stringify(payload),
                skipAuthRedirect: true,
            });

            localStorage.setItem('token', result.access_token);
            localStorage.setItem('userRole', result.user.role);
            localStorage.setItem('userName', result.user.name);

            window.location.href = result.user.role === 'creator' ? 'creator.html' : 'index.html';
        } catch (error) {
            if (error.status === 422) {
                showFieldErrors(loginForm, error.body?.errors);
            } else {
                showBanner(alertBox, error.message || 'Login gagal. Periksa email dan password Anda.', 'error');
            }
        } finally {
            setButtonLoading(submitBtn, false);
        }
    });
}

function initRegisterPage() {
    const registerForm = document.querySelector('#register-form');
    if (!registerForm) return;

    const alertBox = document.querySelector('#auth-alert');

    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        clearFieldErrors(registerForm);
        hideBanner(alertBox);
        setButtonLoading(submitBtn, true, 'Mendaftar...');

        const payload = {
            name: registerForm.name.value.trim(),
            email: registerForm.email.value.trim(),
            password: registerForm.password.value,
            password_confirmation: registerForm.password_confirmation.value,
        };

        try {
            await apiFetch('/auth/register', {
                method: 'POST',
                body: JSON.stringify(payload),
                skipAuthRedirect: true,
            });

            sessionStorage.setItem('auth_notice', 'Registrasi berhasil! Silakan login dengan akun baru Anda.');
            window.location.href = 'login.html';
        } catch (error) {
            if (error.status === 422) {
                showFieldErrors(registerForm, error.body?.errors);
            } else {
                showBanner(alertBox, error.message || 'Registrasi gagal.', 'error');
            }
        } finally {
            setButtonLoading(submitBtn, false);
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderNavigation();
    initLoginPage();
    initRegisterPage();
});
