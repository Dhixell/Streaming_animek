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

    const creatorMenus = document.querySelectorAll('#creator-studio-menu, .creator-studio-menu');
    const loginLinks = document.querySelectorAll('#nav-login, .nav-login');
    const registerLinks = document.querySelectorAll('#nav-register, .nav-register');
    const userBadges = document.querySelectorAll('#nav-user-badge, .nav-user-badge');
    const logoutBtns = document.querySelectorAll('#btn-logout, .btn-logout');

    creatorMenus.forEach((el) => {
        if (token && role === 'creator') {
            el.classList.remove('hidden');
        } else {
            el.classList.add('hidden');
        }
    });

    if (token) {
        loginLinks.forEach((el) => el.classList.add('hidden'));
        registerLinks.forEach((el) => el.classList.add('hidden'));
        logoutBtns.forEach((el) => el.classList.remove('hidden'));
        userBadges.forEach((el) => {
            el.classList.remove('hidden');
            el.innerHTML = '';
            const nameNode = document.createTextNode(name || 'Akun');
            const roleSpan = document.createElement('span');
            roleSpan.className =
                role === 'creator'
                    ? 'ml-1.5 rounded-full bg-[#ff640a]/20 border border-[#ff640a]/40 px-2 py-0.5 text-[10px] font-bold uppercase text-[#ff7a29]'
                    : 'ml-1.5 rounded-full bg-white/10 border border-white/15 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-300';
            roleSpan.textContent = role || 'user';
            el.appendChild(nameNode);
            el.appendChild(roleSpan);
        });
    } else {
        loginLinks.forEach((el) => el.classList.remove('hidden'));
        registerLinks.forEach((el) => el.classList.remove('hidden'));
        logoutBtns.forEach((el) => el.classList.add('hidden'));
        userBadges.forEach((el) => el.classList.add('hidden'));
    }

    logoutBtns.forEach((btn) => {
        if (!btn.dataset.bound) {
            btn.dataset.bound = 'true';
            btn.addEventListener('click', () => logout(btn));
        }
    });
}

export async function logout(clickedBtn) {
    const logoutBtn = clickedBtn || document.querySelector('#btn-logout');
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
