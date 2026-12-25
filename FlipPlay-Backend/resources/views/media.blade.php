<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FlipPlay — Katalog Media</title>
    <style>
        :root {
            --bg: #0f172a;
            --surface: #1e293b;
            --surface-2: #273549;
            --border: #334155;
            --text: #f8fafc;
            --muted: #94a3b8;
            --accent: #6366f1;
            --accent-hover: #4f46e5;
            --danger: #ef4444;
            --success: #10b981;
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            background: var(--bg);
            color: var(--text);
            min-height: 100vh;
            line-height: 1.5;
        }

        .navbar {
            background: rgba(15, 23, 42, 0.9);
            backdrop-filter: blur(12px);
            border-bottom: 1px solid var(--border);
            position: sticky;
            top: 0;
            z-index: 20;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 1.25rem;
        }

        .nav-inner {
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 64px;
            gap: 1rem;
        }

        .brand {
            display: flex;
            align-items: center;
            gap: 0.65rem;
            font-size: 1.15rem;
            font-weight: 700;
            color: var(--text);
            text-decoration: none;
        }

        .brand-badge {
            background: var(--accent);
            color: #fff;
            width: 34px;
            height: 34px;
            border-radius: 10px;
            display: grid;
            place-items: center;
        }

        .nav-actions {
            display: flex;
            align-items: center;
            gap: 0.6rem;
            flex-wrap: wrap;
        }

        .user-pill {
            font-size: 0.82rem;
            color: #cbd5e1;
            background: var(--surface);
            border: 1px solid var(--border);
            padding: 0.35rem 0.75rem;
            border-radius: 999px;
        }

        .btn {
            display: inline-flex;
            align-items: center;
            gap: 0.4rem;
            padding: 0.55rem 0.95rem;
            border-radius: 10px;
            border: 1px solid transparent;
            font-size: 0.88rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.15s ease;
            text-decoration: none;
        }

        .btn-primary { background: var(--accent); color: #fff; }
        .btn-primary:hover { background: var(--accent-hover); }
        .btn-ghost { background: transparent; color: var(--muted); border-color: var(--border); }
        .btn-ghost:hover { color: var(--text); background: var(--surface); }
        .btn-danger { background: rgba(239, 68, 68, 0.14); color: #fca5a5; border-color: rgba(239, 68, 68, 0.3); }
        .btn-danger:hover { background: rgba(239, 68, 68, 0.25); }

        .hero {
            padding: 2rem 0 1.25rem;
            display: flex;
            flex-wrap: wrap;
            align-items: flex-end;
            justify-content: space-between;
            gap: 1rem;
        }

        .hero h1 { font-size: 1.8rem; font-weight: 700; letter-spacing: -0.02em; }
        .hero p { color: var(--muted); margin-top: 0.25rem; font-size: 0.93rem; }

        .controls {
            display: flex;
            flex-wrap: wrap;
            gap: 0.75rem;
            margin-bottom: 1.5rem;
        }

        .search-box { flex: 1 1 260px; }

        .input, .select {
            width: 100%;
            background: var(--surface);
            border: 1px solid var(--border);
            color: var(--text);
            border-radius: 10px;
            padding: 0.62rem 0.9rem;
            font-size: 0.9rem;
            outline: none;
        }

        .input:focus, .select:focus { border-color: var(--accent); }
        .select { width: auto; min-width: 165px; }

        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
            gap: 1.25rem;
            padding-bottom: 3rem;
        }

        .card {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 14px;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            transition: transform 0.15s ease, border-color 0.15s ease;
        }

        .card:hover { transform: translateY(-3px); border-color: var(--accent); }

        .thumb-wrap {
            height: 180px;
            position: relative;
            background: linear-gradient(135deg, #312e81, #0f172a);
            overflow: hidden;
        }

        .thumb-wrap img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
        }

        .thumb-placeholder {
            width: 100%;
            height: 100%;
            display: grid;
            place-items: center;
            color: #94a3b8;
            font-size: 0.85rem;
        }

        .badge-row {
            position: absolute;
            top: 0.75rem;
            left: 0.75rem;
            right: 0.75rem;
            display: flex;
            justify-content: space-between;
            pointer-events: none;
        }

        .pill {
            font-size: 0.74rem;
            font-weight: 600;
            padding: 0.22rem 0.6rem;
            border-radius: 999px;
            background: rgba(15, 23, 42, 0.8);
            color: #f1f5f9;
            border: 1px solid rgba(255, 255, 255, 0.12);
            text-transform: capitalize;
        }

        .card-body {
            padding: 1rem 1.1rem;
            display: flex;
            flex-direction: column;
            flex: 1;
            gap: 0.35rem;
        }

        .card-title { font-size: 1.05rem; font-weight: 700; }
        .card-meta { font-size: 0.84rem; color: var(--muted); }

        .card-actions {
            margin-top: auto;
            padding-top: 0.85rem;
            border-top: 1px solid rgba(51, 65, 85, 0.65);
            display: flex;
            gap: 0.5rem;
            flex-wrap: wrap;
        }

        .empty {
            grid-column: 1 / -1;
            text-align: center;
            padding: 3rem 1rem;
            background: var(--surface);
            border: 1px dashed var(--border);
            border-radius: 14px;
            color: var(--muted);
        }

        .toast {
            position: fixed;
            bottom: 1.25rem;
            right: 1.25rem;
            padding: 0.8rem 1.1rem;
            border-radius: 10px;
            font-size: 0.88rem;
            font-weight: 600;
            background: var(--surface-2);
            border: 1px solid var(--border);
            color: var(--text);
            box-shadow: 0 15px 30px rgba(0, 0, 0, 0.45);
            z-index: 60;
            display: none;
        }

        .toast.show { display: block; }
        .toast.error { border-color: var(--danger); color: #fecaca; }
        .toast.success { border-color: var(--success); color: #a7f3d0; }

        .modal-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(2, 6, 23, 0.78);
            display: none;
            align-items: center;
            justify-content: center;
            padding: 1rem;
            z-index: 50;
        }

        .modal-backdrop.open { display: flex; }

        .modal {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 16px;
            width: 100%;
            max-width: 460px;
            padding: 1.4rem;
        }

        .modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 1rem;
        }

        .form-group { margin-bottom: 0.85rem; }
        .form-group label {
            display: block;
            font-size: 0.82rem;
            color: var(--muted);
            margin-bottom: 0.3rem;
        }

        .modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 0.6rem;
            margin-top: 1.1rem;
        }
    </style>
</head>
<body>
    <header class="navbar">
        <div class="container nav-inner">
            <a href="/media" class="brand">
                <span class="brand-badge">▶</span>
                <span>FlipPlay</span>
            </a>
            <div class="nav-actions">
                <span id="userBadge" class="user-pill" style="display:none;"></span>
                <button id="refreshBtn" class="btn btn-ghost">↻ Refresh</button>
                <button id="loginOpenBtn" class="btn btn-ghost">Login Creator</button>
                <button id="addMediaOpenBtn" class="btn btn-primary" style="display:none;">+ Tambah Media</button>
                <button id="logoutBtn" class="btn btn-danger" style="display:none;">Logout</button>
            </div>
        </div>
    </header>

    <main class="container">
        <section class="hero">
            <div>
                <h1>Katalog Media FlipPlay</h1>
                <p>Terhubung langsung ke API <code>/api/media</code> &amp; <code>/api/creator/media</code>. Gambar yang di-upload dari Postman atau web langsung tampil di sini.</p>
            </div>
            <div id="mediaCount" style="color: var(--muted); font-size: 0.88rem;"></div>
        </section>

        <section class="controls">
            <div class="search-box">
                <input id="searchInput" type="text" class="input" placeholder="Cari judul atau genre...">
            </div>
            <select id="typeFilter" class="select">
                <option value="all">Semua Tipe</option>
                <option value="movie">Movie</option>
                <option value="music">Music</option>
            </select>
        </section>

        <section id="mediaGrid" class="grid"></section>
    </main>

    <!-- Modal Login -->
    <div id="loginModal" class="modal-backdrop">
        <div class="modal">
            <div class="modal-header">
                <h2 style="font-size:1.1rem; font-weight:700;">Login Creator</h2>
                <button class="btn btn-ghost" onclick="closeModal('loginModal')">✕</button>
            </div>
            <form id="loginForm">
                <div class="form-group">
                    <label for="loginEmail">Email</label>
                    <input id="loginEmail" class="input" type="email" required placeholder="creator@example.com">
                </div>
                <div class="form-group">
                    <label for="loginPassword">Password</label>
                    <input id="loginPassword" class="input" type="password" required placeholder="••••••••">
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-ghost" onclick="closeModal('loginModal')">Batal</button>
                    <button type="submit" class="btn btn-primary">Login</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Modal Tambah Media -->
    <div id="addMediaModal" class="modal-backdrop">
        <div class="modal">
            <div class="modal-header">
                <h2 style="font-size:1.1rem; font-weight:700;">Tambah Media Baru</h2>
                <button class="btn btn-ghost" onclick="closeModal('addMediaModal')">✕</button>
            </div>
            <form id="addMediaForm">
                <div class="form-group">
                    <label for="mediaTitle">Judul</label>
                    <input id="mediaTitle" class="input" type="text" required placeholder="Judul movie / music">
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">
                    <div class="form-group">
                        <label for="mediaType">Tipe</label>
                        <select id="mediaType" class="select" style="width:100%;">
                            <option value="movie">movie</option>
                            <option value="music">music</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="mediaGenre">Genre</label>
                        <input id="mediaGenre" class="input" type="text" required placeholder="Action / Pop">
                    </div>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">
                    <div class="form-group">
                        <label for="mediaDuration">Durasi (menit)</label>
                        <input id="mediaDuration" class="input" type="number" min="1" value="90" required>
                    </div>
                    <div class="form-group">
                        <label for="mediaYear">Tahun Rilis</label>
                        <input id="mediaYear" class="input" type="number" min="1900" max="2100" value="2025" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="mediaThumbnail">Thumbnail (jpg, jpeg, png, webp — maks 2MB)</label>
                    <input id="mediaThumbnail" class="input" type="file" accept="image/jpeg,image/png,image/webp">
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-ghost" onclick="closeModal('addMediaModal')">Batal</button>
                    <button type="submit" class="btn btn-primary">Upload &amp; Simpan</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Modal Ganti Thumbnail -->
    <div id="thumbModal" class="modal-backdrop">
        <div class="modal">
            <div class="modal-header">
                <h2 style="font-size:1.1rem; font-weight:700;">Ganti Thumbnail</h2>
                <button class="btn btn-ghost" onclick="closeModal('thumbModal')">✕</button>
            </div>
            <form id="thumbForm">
                <input id="thumbMediaId" type="hidden">
                <p id="thumbMediaTitle" style="font-size:0.9rem; color:var(--muted); margin-bottom:0.85rem;"></p>
                <div class="form-group">
                    <label for="newThumbnail">Pilih Gambar Baru (jpg, jpeg, png, webp — maks 2MB)</label>
                    <input id="newThumbnail" class="input" type="file" accept="image/jpeg,image/png,image/webp" required>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-ghost" onclick="closeModal('thumbModal')">Batal</button>
                    <button type="submit" class="btn btn-primary">Upload Thumbnail</button>
                </div>
            </form>
        </div>
    </div>

    <div id="toast" class="toast"></div>

    <script>
        const TOKEN_KEY = 'flipplay_jwt_token';
        const USER_KEY = 'flipplay_user';

        let allMedia = [];
        const mediaGrid = document.getElementById('mediaGrid');
        const mediaCount = document.getElementById('mediaCount');
        const searchInput = document.getElementById('searchInput');
        const typeFilter = document.getElementById('typeFilter');

        function getToken() {
            return localStorage.getItem(TOKEN_KEY);
        }

        function getUser() {
            try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); }
            catch { return null; }
        }

        function showToast(message, type = 'success') {
            const toast = document.getElementById('toast');
            toast.textContent = message;
            toast.className = `toast show ${type}`;
            setTimeout(() => toast.classList.remove('show'), 3500);
        }

        function openModal(id) {
            document.getElementById(id).classList.add('open');
        }

        window.closeModal = function (id) {
            document.getElementById(id).classList.remove('open');
        };

        function syncAuthUI() {
            const user = getUser();
            const token = getToken();
            const isLoggedIn = Boolean(token && user);
            const isCreator = isLoggedIn && user.role === 'creator';

            document.getElementById('loginOpenBtn').style.display = isLoggedIn ? 'none' : 'inline-flex';
            document.getElementById('logoutBtn').style.display = isLoggedIn ? 'inline-flex' : 'none';
            document.getElementById('addMediaOpenBtn').style.display = isCreator ? 'inline-flex' : 'none';

            const badge = document.getElementById('userBadge');
            if (isLoggedIn) {
                badge.textContent = `${user.name} (${user.role})`;
                badge.style.display = 'inline-block';
            } else {
                badge.style.display = 'none';
            }
        }

        function escapeHtml(str) {
            return String(str ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        async function loadMedia() {
            try {
                const res = await fetch('/api/media', { headers: { Accept: 'application/json' } });
                const json = await res.json();
                allMedia = Array.isArray(json.data) ? json.data : [];
                renderMedia();
            } catch (err) {
                mediaGrid.innerHTML = `<div class="empty">Gagal memuat data dari <code>/api/media</code>.</div>`;
            }
        }

        function renderMedia() {
            const q = searchInput.value.trim().toLowerCase();
            const type = typeFilter.value;
            const user = getUser();
            const isCreator = Boolean(getToken() && user && user.role === 'creator');

            const filtered = allMedia.filter(item => {
                const matchText =
                    (item.title || '').toLowerCase().includes(q) ||
                    (item.genre || '').toLowerCase().includes(q);
                const matchType = type === 'all' || item.type === type;
                return matchText && matchType;
            });

            mediaCount.textContent = `Menampilkan ${filtered.length} dari ${allMedia.length} media`;

            if (filtered.length === 0) {
                mediaGrid.innerHTML = `
                    <div class="empty">
                        <p style="font-weight:600; color:var(--text);">Belum ada media</p>
                        <p style="margin-top:0.3rem;">Tambahkan media lewat Postman atau login sebagai creator di halaman ini.</p>
                    </div>
                `;
                return;
            }

            mediaGrid.innerHTML = filtered.map(item => `
                <article class="card">
                    <div class="thumb-wrap">
                        ${item.thumbnail_url
                            ? `<img src="${escapeHtml(item.thumbnail_url)}?t=${Date.now()}" alt="${escapeHtml(item.title)}">`
                            : `<div class="thumb-placeholder">Belum ada thumbnail</div>`
                        }
                        <div class="badge-row">
                            <span class="pill">${escapeHtml(item.type)}</span>
                            <span class="pill">${escapeHtml(item.release_year)}</span>
                        </div>
                    </div>
                    <div class="card-body">
                        <h3 class="card-title">${escapeHtml(item.title)}</h3>
                        <p class="card-meta">${escapeHtml(item.genre)} • ${escapeHtml(item.duration_minutes)} menit</p>
                        <p class="card-meta">ID: #${item.id}</p>
                        ${isCreator ? `
                            <div class="card-actions">
                                <button class="btn btn-ghost" style="padding:0.35rem 0.65rem; font-size:0.8rem;" onclick="openThumbModal(${item.id}, '${escapeHtml(item.title)}')">Ganti Gambar</button>
                                <button class="btn btn-danger" style="padding:0.35rem 0.65rem; font-size:0.8rem;" onclick="deleteMedia(${item.id})">Hapus</button>
                            </div>
                        ` : ''}
                    </div>
                </article>
            `).join('');
        }

        window.openThumbModal = function (id, title) {
            document.getElementById('thumbMediaId').value = id;
            document.getElementById('thumbMediaTitle').textContent = `Media #${id}: ${title}`;
            document.getElementById('newThumbnail').value = '';
            openModal('thumbModal');
        };

        window.deleteMedia = async function (id) {
            if (!confirm('Yakin ingin menghapus media ini?')) return;
            try {
                const res = await fetch(`/api/creator/media/${id}`, {
                    method: 'DELETE',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${getToken()}`
                    }
                });
                const json = await res.json();
                if (!res.ok) throw new Error(json.message || 'Gagal menghapus media');
                showToast(json.message || 'Media dihapus');
                await loadMedia();
            } catch (err) {
                showToast(err.message, 'error');
            }
        };

        document.getElementById('loginForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify({
                        email: document.getElementById('loginEmail').value,
                        password: document.getElementById('loginPassword').value
                    })
                });
                const json = await res.json();
                if (!res.ok) throw new Error(json.message || 'Login gagal');

                localStorage.setItem(TOKEN_KEY, json.access_token);
                localStorage.setItem(USER_KEY, JSON.stringify(json.user));
                syncAuthUI();
                renderMedia();
                closeModal('loginModal');
                showToast(`Selamat datang, ${json.user.name}`);
            } catch (err) {
                showToast(err.message, 'error');
            }
        });

        document.getElementById('addMediaForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const fd = new FormData();
            fd.append('title', document.getElementById('mediaTitle').value);
            fd.append('type', document.getElementById('mediaType').value);
            fd.append('genre', document.getElementById('mediaGenre').value);
            fd.append('duration_minutes', document.getElementById('mediaDuration').value);
            fd.append('release_year', document.getElementById('mediaYear').value);

            const file = document.getElementById('mediaThumbnail').files[0];
            if (file) fd.append('thumbnail', file);

            try {
                const res = await fetch('/api/creator/media', {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${getToken()}`
                    },
                    body: fd
                });
                const json = await res.json();
                if (!res.ok) {
                    const firstErr = json.errors ? Object.values(json.errors)[0][0] : json.message;
                    throw new Error(firstErr || 'Gagal menyimpan media');
                }
                e.target.reset();
                closeModal('addMediaModal');
                showToast(json.message || 'Media berhasil ditambahkan');
                await loadMedia();
            } catch (err) {
                showToast(err.message, 'error');
            }
        });

        document.getElementById('thumbForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('thumbMediaId').value;
            const file = document.getElementById('newThumbnail').files[0];
            if (!file) return;

            const fd = new FormData();
            fd.append('thumbnail', file);

            try {
                const res = await fetch(`/api/creator/media/${id}/thumbnail`, {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${getToken()}`
                    },
                    body: fd
                });
                const json = await res.json();
                if (!res.ok) {
                    const firstErr = json.errors ? Object.values(json.errors)[0][0] : json.message;
                    throw new Error(firstErr || 'Gagal upload thumbnail');
                }
                closeModal('thumbModal');
                showToast(json.message || 'Thumbnail berhasil diperbarui');
                await loadMedia();
            } catch (err) {
                showToast(err.message, 'error');
            }
        });

        document.getElementById('loginOpenBtn').addEventListener('click', () => openModal('loginModal'));
        document.getElementById('addMediaOpenBtn').addEventListener('click', () => openModal('addMediaModal'));
        document.getElementById('refreshBtn').addEventListener('click', loadMedia);
        document.getElementById('logoutBtn').addEventListener('click', async () => {
            try {
                await fetch('/api/auth/logout', {
                    method: 'POST',
                    headers: { Accept: 'application/json', Authorization: `Bearer ${getToken()}` }
                });
            } catch {}
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            syncAuthUI();
            renderMedia();
            showToast('Logout berhasil');
        });

        searchInput.addEventListener('input', renderMedia);
        typeFilter.addEventListener('change', renderMedia);

        syncAuthUI();
        loadMedia();
    </script>
</body>
</html>
