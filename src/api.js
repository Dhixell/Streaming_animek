// ==========================================================================
// FLIPPLAY - THE VIBE GRID API EXPLORER
// API: https://api.tenrai.org/v1/top/anime?limit=12
// ==========================================================================

const API_ENDPOINT = "https://api.tenrai.org/v1/top/anime?limit=12";
const SEARCH_API_URL = "https://api.tenrai.org/v1/anime";
const GENRES_API_URL = "https://api.tenrai.org/v1/genres/anime";

// DOM Elements
const animeList = document.getElementById("anime-list");
const statusText = document.getElementById("status");
const searchInput = document.getElementById("search-input");
const auraButtons = document.querySelectorAll(".aura-btn");
const resetAuraBtn = document.getElementById("reset-aura-btn");
const loadingState = document.getElementById("loading-state");
const errorState = document.getElementById("error-state");
const errorMessage = document.getElementById("error-message");
const retryBtn = document.getElementById("retry-btn");
const emptyState = document.getElementById("empty-state");

// State
let allAnime = [];
let topAnime = [];
let activeAura = "all";
let searchKeyword = "";
let genreCatalog = null;
let searchRequestId = 0;
let searchDebounceTimer = null;

const AURA_MAP = {
  all: "Semua Aura",
  "high-energy": "High Energy",
  melancholy: "Melancholy",
  "binge-mode": "Binge Mode",
  "mind-bending": "Mind Bending"
};

// Mengambil data anime dari public API menggunakan Fetch API
async function fetchTopAnime() {
  animeList.innerHTML = "";
  loadingState.classList.remove("hidden");
  errorState.classList.add("hidden");
  emptyState.classList.add("hidden");
  statusText.textContent = "Sedang memuat data anime dari Tenrai API...";

  try {
    const response = await fetch(API_ENDPOINT, {
      method: "GET",
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error(`Permintaan gagal: HTTP ${response.status}`);
    }

    const result = await response.json();
    allAnime = result.data || [];
    topAnime = allAnime;

    if (!allAnime || allAnime.length === 0) {
      throw new Error("Data dari API kosong.");
    }

    applyFilters();
  } catch (error) {
    console.error("Gagal mengambil data anime:", error);
    loadingState.classList.add("hidden");
    animeList.innerHTML = "";
    errorState.classList.remove("hidden");
    if (errorMessage) {
      errorMessage.textContent = `Gagal memuat anime: ${error.message}. Silakan periksa koneksi internet.`;
    }
    statusText.textContent = "Pengambilan data gagal.";
  } finally {
    loadingState.classList.add("hidden");
  }
}

// Pencarian katalog live untuk judul/genre yang berada di luar 12 top anime
async function searchCatalogLive(keyword) {
  const query = keyword.trim();
  const reqId = ++searchRequestId;

  if (!query) {
    allAnime = topAnime;
    applyFilters();
    return;
  }

  statusText.textContent = `🔍 Sedang mencari "${query}" di API...`;

  try {
    const params = new URLSearchParams({ q: query, limit: "24" });
    const [titleRes, genreRes] = await Promise.all([
      fetch(`${SEARCH_API_URL}?${params}`),
      genreCatalog ? Promise.resolve(null) : fetch(GENRES_API_URL)
    ]);

    if (!titleRes.ok) throw new Error("Pencarian API gagal.");
    const titleResult = await titleRes.json();

    if (genreRes && genreRes.ok) {
      const gResult = await genreRes.json();
      genreCatalog = gResult.data || [];
    }

    if (reqId !== searchRequestId) return;

    const matchingGenres = (genreCatalog || []).filter((g) =>
      (g.name || "").toLowerCase().includes(query.toLowerCase())
    );

    let results = titleResult.data || [];

    if (matchingGenres.length > 0) {
      const genreIds = matchingGenres.map((g) => g.mal_id).join(",");
      const genreParams = new URLSearchParams({
        genres: genreIds,
        limit: "24",
        order_by: "score",
        sort: "desc"
      });
      const gAnimeRes = await fetch(`${SEARCH_API_URL}?${genreParams}`);
      if (gAnimeRes.ok) {
        const gData = await gAnimeRes.json();
        results = [...results, ...(gData.data || [])];
      }
    }

    if (reqId !== searchRequestId) return;

    allAnime = [...new Map(results.map((anime) => [anime.mal_id, anime])).values()];
    applyFilters();
  } catch (err) {
    console.error("Error live search:", err);
    if (reqId === searchRequestId) applyFilters();
  }
}

// Logika filter Aura
function matchAura(anime, aura) {
  if (aura === "all") return true;

  const genres = (anime.genres || []).map((g) => g.name.toLowerCase());
  const themes = (anime.themes || []).map((t) => t.name.toLowerCase());
  const allTags = [...genres, ...themes];

  switch (aura) {
    case "high-energy":
      return allTags.some((tag) =>
        ["action", "adventure", "comedy", "gag humor", "racing", "samurai", "shounen"].includes(tag)
      );

    case "melancholy":
      return allTags.some((tag) =>
        ["drama", "suspense", "psychological", "mystery", "supernatural"].includes(tag)
      );

    case "binge-mode":
      return (typeof anime.episodes === "number" && anime.episodes >= 20) || (anime.score && anime.score >= 9.05);

    case "mind-bending":
      return allTags.some((tag) =>
        ["sci-fi", "psychological", "time travel", "suspense", "mystery", "space"].includes(tag)
      );

    default:
      return true;
  }
}

function getAuraLabel(anime) {
  const genres = (anime.genres || []).map((g) => g.name.toLowerCase());
  const themes = (anime.themes || []).map((t) => t.name.toLowerCase());
  const allTags = [...genres, ...themes];

  if (allTags.some((t) => ["sci-fi", "psychological", "time travel"].includes(t))) {
    return "🧠 Mind Bending";
  }
  if (allTags.some((t) => ["action", "comedy", "racing"].includes(t))) {
    return "⚡ High Energy";
  }
  if (allTags.some((t) => ["drama", "suspense", "mystery"].includes(t))) {
    return "🌧️ Melancholy";
  }
  if (anime.episodes && anime.episodes >= 20) {
    return "🍿 Binge Mode";
  }
  return "✨ Top Pick";
}

// Penggunaan Array Method FILTER untuk menyaring data
function applyFilters() {
  const keyword = searchKeyword.trim().toLowerCase();

  const filtered = allAnime.filter((item) => {
    const allTitles = [
      item.title,
      item.title_english,
      item.title_japanese,
      ...(item.title_synonyms || []),
      ...(item.titles || []).map((t) => t.title)
    ]
      .filter(Boolean)
      .map((t) => t.toLowerCase());

    const genres = (item.genres || []).map((g) => g.name.toLowerCase());
    const themes = (item.themes || []).map((t) => t.name.toLowerCase());
    const synopsis = (item.synopsis || "").toLowerCase();

    const titleMatch = allTitles.some((t) => t.includes(keyword));
    const genreMatch = genres.some((g) => g.includes(keyword));
    const themeMatch = themes.some((t) => t.includes(keyword));
    const synopsisMatch = synopsis.includes(keyword);

    const matchesSearch = keyword === "" || titleMatch || genreMatch || themeMatch || synopsisMatch;
    const matchesAura = matchAura(item, activeAura);
    return matchesSearch && matchesAura;
  });

  const auraName = AURA_MAP[activeAura] || "Semua Aura";
  if (filtered.length === 0) {
    animeList.innerHTML = "";
    emptyState.classList.remove("hidden");
    statusText.textContent = `Tidak ada hasil untuk "${searchKeyword}" pada ${auraName}.`;
  } else {
    emptyState.classList.add("hidden");
    renderCards(filtered);
    statusText.textContent = `Menampilkan ${filtered.length} anime (${auraName}).`;
  }
}

// Render data menggunakan Array Method MAP dan Template Literal
function renderCards(data) {
  const html = data
    .map((anime) => {
      const poster =
        anime.images?.webp?.large_image_url ||
        anime.images?.jpg?.large_image_url ||
        anime.images?.jpg?.image_url ||
        "";
      const title = anime.title || "Tanpa Judul";
      const score = anime.score ? anime.score.toFixed(2) : "N/A";
      const episodes = anime.episodes ? `${anime.episodes} Ep` : "Ongoing";
      const auraBadge = getAuraLabel(anime);
      const synopsis = anime.synopsis
        ? anime.synopsis.replace(/\r?\n|\r/g, " ").slice(0, 100) + "..."
        : "Sinopsis tidak tersedia.";

      const tags = (anime.genres || [])
        .slice(0, 3)
        .map((g) => `<span class="tag-pill">${g.name}</span>`)
        .join("");

      return `
        <article class="anime-card">
          <div class="card-thumb">
            <img src="${poster}" alt="Poster ${title}" loading="lazy">
            <span class="badge-rating">★ ${score}</span>
            <span class="badge-aura">${auraBadge}</span>
          </div>
          <div class="anime-info">
            <h2 title="${title}">${title}</h2>
            <p class="synopsis">${synopsis}</p>
            <div class="tags-container">
              ${tags}
            </div>
            <div class="card-footer">
              <span>${anime.type || "TV"} • ${episodes}</span>
              <a href="${anime.url || `https://myanimelist.net/anime/${anime.mal_id}`}" target="_blank" rel="noopener noreferrer">Detail ↗</a>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  animeList.innerHTML = html;
}

// ==========================================================================
// EVENT HANDLING
// 1. Event 'input' pada Unified Search (Real-time filtering saat user mengetik)
// 2. Event 'click' pada tombol-tombol Aura
// 3. Event 'click' pada tombol Retry dan Reset
// ==========================================================================

// Event 1: Real-time search saat mengetik
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    searchKeyword = e.target.value;

    if (searchKeyword.trim() && activeAura !== "all") {
      activeAura = "all";
      auraButtons.forEach((b) => {
        if (b.dataset.aura === "all") b.classList.add("active");
        else b.classList.remove("active");
      });
    }

    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => searchCatalogLive(searchKeyword), 350);
  });
}

// Event 2: Klik tombol Aura
auraButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeAura = btn.dataset.aura || "all";
    auraButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    applyFilters();
  });
});

// Event 3: Reset & Retry
if (resetAuraBtn) {
  resetAuraBtn.addEventListener("click", () => {
    activeAura = "all";
    searchKeyword = "";
    if (searchInput) searchInput.value = "";
    auraButtons.forEach((b) => {
      if (b.dataset.aura === "all") b.classList.add("active");
      else b.classList.remove("active");
    });
    allAnime = topAnime;
    applyFilters();
  });
}

if (retryBtn) {
  retryBtn.addEventListener("click", () => {
    fetchTopAnime();
  });
}

// Jalankan saat halaman dibuka
fetchTopAnime();
