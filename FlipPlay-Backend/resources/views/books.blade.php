<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Katalog Buku — FlipPlay</title>
    <style>
        :root {
            --bg: #0f172a;
            --surface: #1e293b;
            --surface-hover: #273549;
            --border: #334155;
            --text: #f8fafc;
            --muted: #94a3b8;
            --accent: #6366f1;
            --accent-hover: #4f46e5;
            --success: #10b981;
            --warning: #f59e0b;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            background: var(--bg);
            color: var(--text);
            min-height: 100vh;
            line-height: 1.5;
        }

        .navbar {
            background: rgba(15, 23, 42, 0.85);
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
            font-size: 1rem;
        }

        .btn {
            display: inline-flex;
            align-items: center;
            gap: 0.45rem;
            padding: 0.55rem 1rem;
            border-radius: 10px;
            border: 1px solid transparent;
            font-size: 0.9rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.15s ease;
            text-decoration: none;
        }

        .btn-primary {
            background: var(--accent);
            color: #fff;
        }

        .btn-primary:hover {
            background: var(--accent-hover);
        }

        .btn-ghost {
            background: transparent;
            color: var(--muted);
            border-color: var(--border);
        }

        .btn-ghost:hover {
            color: var(--text);
            background: var(--surface);
        }

        .hero {
            padding: 2.25rem 0 1.5rem;
            display: flex;
            flex-wrap: wrap;
            align-items: flex-end;
            justify-content: space-between;
            gap: 1.25rem;
        }

        .hero h1 {
            font-size: 1.85rem;
            font-weight: 700;
            letter-spacing: -0.02em;
        }

        .hero p {
            color: var(--muted);
            margin-top: 0.35rem;
            font-size: 0.95rem;
        }

        .controls {
            display: flex;
            flex-wrap: wrap;
            gap: 0.75rem;
            margin-bottom: 1.75rem;
        }

        .search-box {
            flex: 1 1 260px;
            position: relative;
        }

        .input, .select, .textarea {
            width: 100%;
            background: var(--surface);
            border: 1px solid var(--border);
            color: var(--text);
            border-radius: 10px;
            padding: 0.65rem 0.9rem;
            font-size: 0.92rem;
            outline: none;
            transition: border-color 0.15s ease;
        }

        .input:focus, .select:focus, .textarea:focus {
            border-color: var(--accent);
        }

        .select {
            width: auto;
            min-width: 170px;
        }

        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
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

        .card:hover {
            transform: translateY(-3px);
            border-color: var(--accent);
        }

        .cover {
            height: 170px;
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            padding: 1rem;
            position: relative;
            background: linear-gradient(135deg, #312e81, #1e293b);
        }

        .genre-pill {
            font-size: 0.75rem;
            font-weight: 600;
            padding: 0.25rem 0.6rem;
            border-radius: 999px;
            background: rgba(15, 23, 42, 0.75);
            color: #e2e8f0;
            border: 1px solid rgba(255, 255, 255, 0.12);
        }

        .year-pill {
            font-size: 0.75rem;
            color: #cbd5e1;
            font-weight: 600;
        }

        .card-body {
            padding: 1.1rem;
            display: flex;
            flex-direction: column;
            flex: 1;
            gap: 0.45rem;
        }

        .card-title {
            font-size: 1.05rem;
            font-weight: 700;
            color: var(--text);
        }

        .card-author {
            font-size: 0.85rem;
            color: var(--muted);
        }

        .card-desc {
            font-size: 0.85rem;
            color: #cbd5e1;
            margin-top: 0.25rem;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }

        .card-footer {
            margin-top: auto;
            padding-top: 0.85rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-top: 1px solid rgba(51, 65, 85, 0.6);
            font-size: 0.82rem;
            color: var(--muted);
        }

        .empty {
            grid-column: 1 / -1;
            text-align: center;
            padding: 3.5rem 1rem;
            background: var(--surface);
            border: 1px dashed var(--border);
            border-radius: 14px;
            color: var(--muted);
        }

        .modal-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(2, 6, 23, 0.75);
            display: none;
            align-items: center;
            justify-content: center;
            padding: 1rem;
            z-index: 50;
        }

        .modal-backdrop.open {
            display: flex;
        }

        .modal {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 16px;
            width: 100%;
            max-width: 480px;
            padding: 1.5rem;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        .modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 1rem;
        }

        .form-group {
            margin-bottom: 0.9rem;
        }

        .form-group label {
            display: block;
            font-size: 0.83rem;
            color: var(--muted);
            margin-bottom: 0.35rem;
        }

        .modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 0.6rem;
            margin-top: 1.25rem;
        }
    </style>
</head>
<body>
    <header class="navbar">
        <div class="container nav-inner">
            <a href="/books" class="brand">
                <span class="brand-badge">📚</span>
                <span>FlipPlay Books</span>
            </a>
            <div style="display:flex; gap:0.6rem;">
                <a href="/" class="btn btn-ghost">Beranda</a>
                <button id="openAddModal" class="btn btn-primary">+ Tambah Buku</button>
            </div>
        </div>
    </header>

    <main class="container">
        <section class="hero">
            <div>
                <h1>Katalog Buku</h1>
                <p>Jelajahi koleksi buku, cari berdasarkan judul atau penulis, dan kelola daftar bacaan.</p>
            </div>
            <div id="bookCount" style="color: var(--muted); font-size: 0.9rem;"></div>
        </section>

        <section class="controls">
            <div class="search-box">
                <input id="searchInput" type="text" class="input" placeholder="Cari judul buku atau nama penulis...">
            </div>
            <select id="genreFilter" class="select">
                <option value="all">Semua Genre</option>
                <option value="Fiksi">Fiksi</option>
                <option value="Teknologi">Teknologi</option>
                <option value="Bisnis">Bisnis</option>
                <option value="Sejarah">Sejarah</option>
                <option value="Pengembangan Diri">Pengembangan Diri</option>
            </select>
        </section>

        <section id="booksGrid" class="grid"></section>
    </main>

    <!-- Modal Tambah Buku -->
    <div id="addModal" class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal">
            <div class="modal-header">
                <h2 style="font-size: 1.15rem; font-weight: 700;">Tambah Buku Baru</h2>
                <button id="closeAddModal" class="btn btn-ghost" style="padding: 0.3rem 0.6rem;">✕</button>
            </div>
            <form id="addBookForm">
                <div class="form-group">
                    <label for="title">Judul Buku</label>
                    <input id="title" class="input" type="text" required placeholder="Contoh: Laskar Pelangi">
                </div>
                <div class="form-group">
                    <label for="author">Penulis</label>
                    <input id="author" class="input" type="text" required placeholder="Contoh: Andrea Hirata">
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
                    <div class="form-group">
                        <label for="genre">Genre</label>
                        <select id="genre" class="select" style="width:100%;">
                            <option value="Fiksi">Fiksi</option>
                            <option value="Teknologi">Teknologi</option>
                            <option value="Bisnis">Bisnis</option>
                            <option value="Sejarah">Sejarah</option>
                            <option value="Pengembangan Diri">Pengembangan Diri</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="year">Tahun Terbit</label>
                        <input id="year" class="input" type="number" min="1900" max="2099" value="2024" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="pages">Jumlah Halaman</label>
                    <input id="pages" class="input" type="number" min="1" value="250" required>
                </div>
                <div class="form-group">
                    <label for="description">Deskripsi Singkat</label>
                    <textarea id="description" class="textarea" rows="3" placeholder="Ringkasan singkat isi buku..."></textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" id="cancelAddModal" class="btn btn-ghost">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan Buku</button>
                </div>
            </form>
        </div>
    </div>

    <script>
        const defaultBooks = [
            {
                id: 1,
                title: 'Clean Code',
                author: 'Robert C. Martin',
                genre: 'Teknologi',
                year: 2008,
                pages: 464,
                gradient: 'linear-gradient(135deg, #1d4ed8, #0f172a)',
                description: 'Panduan praktis menulis kode yang bersih, mudah dibaca, dan mudah dirawat oleh tim developer.'
            },
            {
                id: 2,
                title: 'Bumi Manusia',
                author: 'Pramoedya Ananta Toer',
                genre: 'Fiksi',
                year: 1980,
                pages: 535,
                gradient: 'linear-gradient(135deg, #b45309, #1e293b)',
                description: 'Kisah Minke di era kolonial Hindia Belanda yang memperjuangkan martabat dan keadilan.'
            },
            {
                id: 3,
                title: 'Atomic Habits',
                author: 'James Clear',
                genre: 'Pengembangan Diri',
                year: 2018,
                pages: 320,
                gradient: 'linear-gradient(135deg, #047857, #0f172a)',
                description: 'Cara membangun kebiasaan baik dan menghilangkan kebiasaan buruk melalui perubahan kecil yang konsisten.'
            },
            {
                id: 4,
                title: 'The Pragmatic Programmer',
                author: 'Andrew Hunt & David Thomas',
                genre: 'Teknologi',
                year: 1999,
                pages: 352,
                gradient: 'linear-gradient(135deg, #6d28d9, #1e293b)',
                description: 'Prinsip dan praktik rekayasa perangkat lunak modern dari perjalanan karier hingga arsitektur kode.'
            },
            {
                id: 5,
                title: 'Zero to One',
                author: 'Peter Thiel',
                genre: 'Bisnis',
                year: 2014,
                pages: 224,
                gradient: 'linear-gradient(135deg, #be123c, #1e293b)',
                description: 'Catatan tentang membangun startup dan menciptakan inovasi yang benar-benar baru.'
            },
            {
                id: 6,
                title: 'Sapiens',
                author: 'Yuval Noah Harari',
                genre: 'Sejarah',
                year: 2011,
                pages: 443,
                gradient: 'linear-gradient(135deg, #0369a1, #0f172a)',
                description: 'Sejarah singkat umat manusia dari revolusi kognitif hingga era modern.'
            }
        ];

        const STORAGE_KEY = 'flipplay_books_v1';
        let books = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || defaultBooks;

        const booksGrid = document.getElementById('booksGrid');
        const bookCount = document.getElementById('bookCount');
        const searchInput = document.getElementById('searchInput');
        const genreFilter = document.getElementById('genreFilter');
        const addModal = document.getElementById('addModal');

        function saveBooks() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
        }

        function renderBooks() {
            const query = searchInput.value.trim().toLowerCase();
            const genre = genreFilter.value;

            const filtered = books.filter(book => {
                const matchesQuery =
                    book.title.toLowerCase().includes(query) ||
                    book.author.toLowerCase().includes(query);
                const matchesGenre = genre === 'all' || book.genre === genre;
                return matchesQuery && matchesGenre;
            });

            bookCount.textContent = `Menampilkan ${filtered.length} dari ${books.length} buku`;

            if (filtered.length === 0) {
                booksGrid.innerHTML = `
                    <div class="empty">
                        <p style="font-size:1rem; font-weight:600; color:var(--text);">Buku tidak ditemukan</p>
                        <p style="margin-top:0.35rem;">Coba ubah kata kunci pencarian atau filter genre.</p>
                    </div>
                `;
                return;
            }

            booksGrid.innerHTML = filtered.map(book => `
                <article class="card">
                    <div class="cover" style="background: ${book.gradient || 'linear-gradient(135deg, #312e81, #1e293b)'};">
                        <span class="genre-pill">${book.genre}</span>
                        <span class="year-pill">${book.year}</span>
                    </div>
                    <div class="card-body">
                        <h3 class="card-title">${escapeHtml(book.title)}</h3>
                        <p class="card-author">oleh ${escapeHtml(book.author)}</p>
                        <p class="card-desc">${escapeHtml(book.description || 'Tidak ada deskripsi.')}</p>
                        <div class="card-footer">
                            <span>${book.pages} halaman</span>
                            <button class="btn btn-ghost" style="padding:0.25rem 0.55rem; font-size:0.78rem;" onclick="deleteBook(${book.id})">Hapus</button>
                        </div>
                    </div>
                </article>
            `).join('');
        }

        function escapeHtml(str) {
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        window.deleteBook = function (id) {
            books = books.filter(b => b.id !== id);
            saveBooks();
            renderBooks();
        };

        document.getElementById('openAddModal').addEventListener('click', () => addModal.classList.add('open'));
        document.getElementById('closeAddModal').addEventListener('click', () => addModal.classList.remove('open'));
        document.getElementById('cancelAddModal').addEventListener('click', () => addModal.classList.remove('open'));
        addModal.addEventListener('click', (e) => {
            if (e.target === addModal) addModal.classList.remove('open');
        });

        document.getElementById('addBookForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const gradients = [
                'linear-gradient(135deg, #4338ca, #1e293b)',
                'linear-gradient(135deg, #0f766e, #1e293b)',
                'linear-gradient(135deg, #9333ea, #1e293b)',
                'linear-gradient(135deg, #c2410c, #1e293b)'
            ];
            const newBook = {
                id: Date.now(),
                title: document.getElementById('title').value.trim(),
                author: document.getElementById('author').value.trim(),
                genre: document.getElementById('genre').value,
                year: Number(document.getElementById('year').value),
                pages: Number(document.getElementById('pages').value),
                description: document.getElementById('description').value.trim(),
                gradient: gradients[Math.floor(Math.random() * gradients.length)]
            };

            books.unshift(newBook);
            saveBooks();
            renderBooks();
            e.target.reset();
            addModal.classList.remove('open');
        });

        searchInput.addEventListener('input', renderBooks);
        genreFilter.addEventListener('change', renderBooks);

        renderBooks();
    </script>
</body>
</html>
