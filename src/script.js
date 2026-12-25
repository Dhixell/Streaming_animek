// ==========================================================================
// FLIPPLAY SCRIPT - DARK CINEMATIC NETFLIX + CRUNCHYROLL EXPERIENCE
// ==========================================================================

// 1. Mobile Navigation Toggle
const menuButton = document.getElementById("menu-button");
const mobileMenu = document.getElementById("mobile-menu");

if (menuButton && mobileMenu) {
  menuButton.addEventListener("click", () => {
    const isHidden = mobileMenu.classList.toggle("hidden");
    menuButton.setAttribute("aria-expanded", String(!isHidden));
    menuButton.setAttribute("aria-label", isHidden ? "Buka menu" : "Tutup menu");
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.add("hidden");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Buka menu");
    });
  });
}

// 2. Navbar Scroll Dynamic Background (Netflix Style)
const siteHeader = document.getElementById("site-header");
if (siteHeader) {
  window.addEventListener("scroll", () => {
    if (window.scrollY > 30) {
      siteHeader.classList.add("scrolled");
    } else {
      siteHeader.classList.remove("scrolled");
    }
  }, { passive: true });
}

// 3. Contact Form Validation
const contactForm = document.querySelector(".contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("name")?.value.trim();
    const email = document.getElementById("email")?.value.trim();
    const message = document.getElementById("message")?.value.trim();

    if (!name || !email || !message) {
      alert("Semua kolom formulir wajib diisi.");
      return;
    }

    alert(`Terima kasih, ${name}! Pesan berhasil dikirim ke tim kurator FlipPlay.`);
    contactForm.reset();
  });
}

// ==========================================================================
// 4. HERO BILLBOARD INTERACTIVE SWITCHER
// ==========================================================================
const HERO_SHOWCASES = [
  {
    title: "Sousou no Frieren",
    titleJapanese: "葬送のフリーレン (Beyond Journey's End)",
    badge: "CRUNCHYROLL SIMULCAST • #1 HARI INI",
    backdrop: "https://images.alphacoders.com/133/1331778.jpeg",
    score: "9.14",
    match: "99% Cocok",
    rating: "16+",
    episodes: "28 Episode",
    year: "2023 - 2024",
    studio: "Madhouse",
    trailerId: "qgQunxD0qLk",
    synopsis: "Setelah mengalahkan Raja Iblis bersama pahlawan Himmel, penyihir elf Frieren memulai perjalanan panjang melintasi waktu untuk memahami nilai emosi dan hubungan antar manusia.",
    genres: ["Fantasy", "Adventure", "Drama"],
    malUrl: "https://myanimelist.net/anime/52991/Sousou_no_Frieren"
  },
  {
    title: "Solo Leveling",
    titleJapanese: "俺だけレベルアップな件 (Arise)",
    badge: "GLOBAL TOP HIT • SIMULCAST EKSKLUSIF",
    backdrop: "https://images.alphacoders.com/134/1344230.jpeg",
    score: "8.52",
    match: "98% Cocok",
    rating: "17+",
    episodes: "12 Episode",
    year: "2024",
    studio: "A-1 Pictures",
    trailerId: "P_4bLqPZ2-Q",
    synopsis: "Di dunia di mana monster misterius mengancam manusia, hunter terlemah Sung Jin-woo mendapatkan quest rahasia dari sistem misterius yang mengubah takdirnya menjadi yang terkuat.",
    genres: ["Action", "Fantasy", "Super Power"],
    malUrl: "https://myanimelist.net/anime/52299/Ore_dake_Level_Up_na_Ken"
  },
  {
    title: "Demon Slayer",
    titleJapanese: "鬼滅の刃 (Hashira Training Arc)",
    badge: "ULTRA HD 4K • DOLBY ATMOS",
    backdrop: "https://images.alphacoders.com/131/1314905.jpeg",
    score: "8.98",
    match: "97% Cocok",
    rating: "16+",
    episodes: "8 Episode",
    year: "2024",
    studio: "ufotable",
    trailerId: "xRkR9s4J6_c",
    synopsis: "Tanjiro Kamado bersama Korps Pembasmi Iblis melanjutkan pelatihan keras para Hashira guna menghadapi Muzan Kibutsuji dalam perang penentuan takdir umat manusia.",
    genres: ["Action", "Historical", "Supernatural"],
    malUrl: "https://myanimelist.net/anime/55701/Kimetsu_no_Yaiba__Hashira_Geiko-hen"
  }
];

let activeHeroIndex = 0;

function updateHeroBillboard(index) {
  const item = HERO_SHOWCASES[index];
  if (!item) return;
  activeHeroIndex = index;

  const heroBackdropImg = document.getElementById("hero-backdrop-img");
  const heroTitle = document.getElementById("hero-title");
  const heroBadgeTag = document.getElementById("hero-badge-tag");
  const heroSynopsis = document.getElementById("hero-synopsis");

  if (heroBackdropImg) {
    heroBackdropImg.style.opacity = "0.2";
    setTimeout(() => {
      heroBackdropImg.src = item.backdrop;
      heroBackdropImg.style.opacity = "1";
    }, 200);
  }

  if (heroTitle) heroTitle.textContent = item.title;
  if (heroBadgeTag) heroBadgeTag.textContent = item.badge;
  if (heroSynopsis) heroSynopsis.textContent = item.synopsis;

  // Update active border on switcher buttons
  document.querySelectorAll(".hero-switcher-btn").forEach((btn) => {
    const btnIndex = parseInt(btn.dataset.heroIndex, 10);
    if (btnIndex === index) {
      btn.classList.add("border-[#ff640a]", "scale-105");
      btn.classList.remove("border-white/20");
    } else {
      btn.classList.remove("border-[#ff640a]", "scale-105");
      btn.classList.add("border-white/20");
    }
  });
}

// Hero Switcher Event Handling
document.querySelectorAll(".hero-switcher-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const index = parseInt(btn.dataset.heroIndex, 10);
    updateHeroBillboard(index);
  });
});

// Hero Buttons
const heroPlayBtn = document.getElementById("hero-play-btn");
const heroInfoBtn = document.getElementById("hero-info-btn");
const heroWatchlistBtn = document.getElementById("hero-watchlist-btn");

if (heroPlayBtn) {
  heroPlayBtn.addEventListener("click", () => {
    const active = HERO_SHOWCASES[activeHeroIndex];
    openCinematicModal(active, true);
  });
}

if (heroInfoBtn) {
  heroInfoBtn.addEventListener("click", () => {
    const active = HERO_SHOWCASES[activeHeroIndex];
    openCinematicModal(active, false);
  });
}

if (heroWatchlistBtn) {
  heroWatchlistBtn.addEventListener("click", () => {
    const isAdded = heroWatchlistBtn.getAttribute("data-added") === "true";
    if (isAdded) {
      heroWatchlistBtn.setAttribute("data-added", "false");
      heroWatchlistBtn.innerHTML = `<span>＋</span> Daftar Saya`;
    } else {
      heroWatchlistBtn.setAttribute("data-added", "true");
      heroWatchlistBtn.innerHTML = `<span class="text-emerald-400">✓</span> Di Watchlist`;
    }
  });
}

// ==========================================================================
// 5. THE VIBE GRID IMPLEMENTATION (TENRAI API INTEGRATION)
// API Sumber: https://api.tenrai.org/v1/top/anime?limit=12
// ==========================================================================
const VIBE_API_URL = "https://api.tenrai.org/v1/top/anime?limit=12";
const VIBE_SEARCH_URL = "https://api.tenrai.org/v1/anime";
const VIBE_GENRES_URL = "https://api.tenrai.org/v1/genres/anime";

// State
let allAnimeList = [];
let topAnimeList = [];
let activeAura = "all";
let searchKeyword = "";
let genreCatalog = null;
let searchRequestId = 0;
let searchDebounce;

// DOM Elements
const vibeSearchInput = document.getElementById("vibe-search-input");
const vibeSearchClear = document.getElementById("vibe-search-clear");
const vibeAuraButtons = document.querySelectorAll(".vibe-aura-btn");
const vibeResetBtn = document.getElementById("vibe-reset-btn");
const vibeStatus = document.getElementById("vibe-status");
const vibeCountPill = document.getElementById("vibe-count-pill");
const vibeActiveAuraPill = document.getElementById("vibe-active-aura-pill");
const vibeLoading = document.getElementById("vibe-loading");
const vibeError = document.getElementById("vibe-error");
const vibeErrorText = document.getElementById("vibe-error-text");
const vibeRetryBtn = document.getElementById("vibe-retry-btn");
const vibeEmpty = document.getElementById("vibe-empty");
const vibeEmptyText = document.getElementById("vibe-empty-text");
const vibeEmptyResetBtn = document.getElementById("vibe-empty-reset-btn");
const vibeGridList = document.getElementById("vibe-grid-list");
const top10Shelf = document.getElementById("top10-shelf");
const top10PrevBtn = document.getElementById("top10-prev-btn");
const top10NextBtn = document.getElementById("top10-next-btn");
const navSearchTrigger = document.getElementById("nav-search-trigger");

// Aura label dictionary
const AURA_LABELS = {
  all: "Semua Aura",
  "high-energy": "High Energy",
  melancholy: "Melancholy",
  "binge-mode": "Binge Mode",
  "mind-bending": "Mind Bending"
};

// Mengambil data anime dari public API
async function fetchVibeGrid() {
  if (!vibeGridList) return;

  vibeLoading.classList.remove("hidden");
  vibeError.classList.add("hidden");
  vibeEmpty.classList.add("hidden");
  vibeGridList.innerHTML = "";
  if (vibeStatus) vibeStatus.textContent = "Mengambil data katalog Tenrai...";

  try {
    const response = await fetch(VIBE_API_URL, {
      method: "GET",
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error(`Permintaan API gagal (HTTP ${response.status})`);
    }

    const result = await response.json();
    allAnimeList = result.data || [];
    topAnimeList = allAnimeList;

    if (!allAnimeList || allAnimeList.length === 0) {
      throw new Error("Data anime kosong dari server.");
    }

    // Render Top 10 Shelf & The Vibe Grid
    renderTop10Shelf(topAnimeList);
    applyFiltersAndRender();
  } catch (error) {
    console.error("Gagal memuat The Vibe Grid:", error);

    vibeLoading.classList.add("hidden");
    vibeGridList.innerHTML = "";
    vibeError.classList.remove("hidden");
    if (vibeErrorText) {
      vibeErrorText.textContent = `Gagal memuat data (${error.message || "Koneksi terputus"}). Silakan coba lagi.`;
    }
    if (vibeStatus) {
      vibeStatus.textContent = "Terjadi masalah saat mengambil data anime.";
    }
  } finally {
    vibeLoading.classList.add("hidden");
  }
}

// Logika klasifikasi Aura untuk anime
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

// Menentukan tag aura visual utama
function getPrimaryAuraTag(anime) {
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
  return "✨ Masterpiece";
}

// ==========================================================================
// 6. TOP 10 NETFLIX NUMBERED SHELF RENDERER
// ==========================================================================
function renderTop10Shelf(animeList) {
  if (!top10Shelf) return;

  const top10 = animeList.slice(0, 10);
  const itemsHtml = top10.map((anime, index) => {
    const poster =
      anime.images?.webp?.large_image_url ||
      anime.images?.jpg?.large_image_url ||
      anime.images?.jpg?.image_url ||
      "";
    const title = anime.title || "Tanpa Judul";
    const score = anime.score ? anime.score.toFixed(2) : "9.0";
    const rankNumber = index + 1;

    return `
      <div class="top10-item group" data-top-index="${index}">
        <div class="top10-rank">${rankNumber}</div>
        <div class="top10-card">
          <img src="${poster}" alt="Poster ${title}" loading="lazy">
          <div class="top10-card-overlay">
            <span class="inline-flex w-fit items-center gap-1 rounded bg-[#ff640a] px-2 py-0.5 text-[10px] font-black text-white">
              ★ ${score}
            </span>
            <h4 class="mt-1 text-xs font-black text-white line-clamp-1 drop-shadow" title="${title}">
              ${title}
            </h4>
            <div class="mt-2 flex items-center justify-between">
              <span class="text-[10px] text-slate-300 font-semibold">${anime.type || "TV"}</span>
              <button type="button" class="inline-flex items-center gap-1 text-[11px] font-bold text-[#ff7a29] hover:underline" aria-label="Lihat trailer ${title}">
                ▶ Nonton
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join("");

  top10Shelf.innerHTML = itemsHtml;

  // Add click listener to open modal
  top10Shelf.querySelectorAll(".top10-item").forEach((card) => {
    card.addEventListener("click", () => {
      const idx = parseInt(card.dataset.topIndex, 10);
      const anime = top10[idx];
      if (anime) openCinematicModal(anime, true);
    });
  });
}

// Carousel buttons for Top 10
if (top10PrevBtn && top10Shelf) {
  top10PrevBtn.addEventListener("click", () => {
    top10Shelf.scrollBy({ left: -400, behavior: "smooth" });
  });
}
if (top10NextBtn && top10Shelf) {
  top10NextBtn.addEventListener("click", () => {
    top10Shelf.scrollBy({ left: 400, behavior: "smooth" });
  });
}

// ==========================================================================
// 7. UNIFIED SEARCH & CATALOG SEARCH
// ==========================================================================
async function searchFullCatalog(keyword) {
  const query = keyword.trim();
  const requestId = ++searchRequestId;

  if (!query) {
    allAnimeList = topAnimeList;
    applyFiltersAndRender();
    return;
  }

  if (vibeStatus) {
    vibeStatus.textContent = `🔍 Mencari "${query}" di database Tenrai...`;
  }

  try {
    const params = new URLSearchParams({ q: query, limit: "24" });
    const [titleResponse, genreResponse] = await Promise.all([
      fetch(`${VIBE_SEARCH_URL}?${params}`),
      genreCatalog ? Promise.resolve(null) : fetch(VIBE_GENRES_URL)
    ]);

    if (!titleResponse.ok) throw new Error("Pencarian API gagal.");
    const titleResult = await titleResponse.json();

    if (genreResponse && genreResponse.ok) {
      const genreResult = await genreResponse.json();
      genreCatalog = genreResult.data || [];
    }

    if (requestId !== searchRequestId) return;

    const matchingGenres = (genreCatalog || []).filter((genre) =>
      (genre.name || "").toLowerCase().includes(query.toLowerCase())
    );

    let results = titleResult.data || [];

    if (matchingGenres.length > 0) {
      const genreIds = matchingGenres.map((genre) => genre.mal_id).join(",");
      const genreParams = new URLSearchParams({
        genres: genreIds,
        limit: "24",
        order_by: "score",
        sort: "desc"
      });
      const genreDataResponse = await fetch(`${VIBE_SEARCH_URL}?${genreParams}`);
      if (genreDataResponse.ok) {
        const genreResult = await genreDataResponse.json();
        results = [...results, ...(genreResult.data || [])];
      }
    }

    if (requestId !== searchRequestId) return;

    allAnimeList = [...new Map(results.map((anime) => [anime.mal_id, anime])).values()];
    applyFiltersAndRender();

    if (vibeStatus) {
      vibeStatus.textContent = `Ditemukan ${allAnimeList.length} anime untuk pencarian "${query}".`;
    }
  } catch (error) {
    console.error("Pencarian katalog gagal:", error);
    if (requestId === searchRequestId) {
      applyFiltersAndRender();
    }
  }
}

// Filter dan Render Cards
function applyFiltersAndRender() {
  const query = searchKeyword.trim().toLowerCase();

  const filteredList = allAnimeList.filter((anime) => {
    const allTitles = [
      anime.title,
      anime.title_english,
      anime.title_japanese,
      ...(anime.title_synonyms || []),
      ...(anime.titles || []).map((t) => t.title)
    ]
      .filter(Boolean)
      .map((t) => t.toLowerCase());

    const genres = (anime.genres || []).map((g) => g.name.toLowerCase());
    const themes = (anime.themes || []).map((t) => t.name.toLowerCase());
    const synopsis = (anime.synopsis || "").toLowerCase();

    const titleMatch = allTitles.some((t) => t.includes(query));
    const genreMatch = genres.some((g) => g.includes(query));
    const themeMatch = themes.some((t) => t.includes(query));
    const synopsisMatch = synopsis.includes(query);

    const queryMatches = query === "" || titleMatch || genreMatch || themeMatch || synopsisMatch;
    const auraMatches = matchAura(anime, activeAura);

    return queryMatches && auraMatches;
  });

  updateStatusAndBadges(filteredList.length);

  if (filteredList.length === 0) {
    vibeGridList.innerHTML = "";
    vibeEmpty.classList.remove("hidden");
    if (vibeEmptyText) {
      vibeEmptyText.innerHTML = query
        ? `Tidak ditemukan anime untuk kata kunci <strong>"${searchKeyword}"</strong>.<br><span class="text-xs text-slate-500 mt-2 block">💡 Tips: Coba kata kunci seperti <strong>Solo Leveling</strong>, <strong>Frieren</strong>, <strong>Action</strong>, <strong>Romance</strong>.</span>`
        : `Tidak ada anime yang cocok dengan kategori ${AURA_LABELS[activeAura] || activeAura}.`;
    }
  } else {
    vibeEmpty.classList.add("hidden");
    renderCards(filteredList);
  }
}

// Render Vibe Grid Cards
function renderCards(animeData) {
  const cardsHtml = animeData
    .map((anime, index) => {
      const poster =
        anime.images?.webp?.large_image_url ||
        anime.images?.jpg?.large_image_url ||
        anime.images?.jpg?.image_url ||
        "";
      const title = anime.title || "Tanpa Judul";
      const score = anime.score ? anime.score.toFixed(2) : "N/A";
      const episodes = anime.episodes ? `${anime.episodes} Ep` : "Ongoing";
      const animeType = anime.type || "TV";
      const auraTag = getPrimaryAuraTag(anime);
      const synopsis = anime.synopsis
        ? anime.synopsis.replace(/\r?\n|\r/g, " ").slice(0, 95) + "..."
        : "Sinopsis tidak tersedia.";

      const genreTags = (anime.genres || [])
        .slice(0, 2)
        .map(
          (genre) =>
            `<span class="inline-block rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">${genre.name}</span>`
        )
        .join("");

      return `
        <article class="vibe-card group cursor-pointer" data-grid-index="${index}">
          <div class="relative h-72 w-full overflow-hidden bg-[#0a0a0f]">
            <img
              src="${poster}"
              alt="Poster ${title}"
              loading="lazy"
              class="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
            >
            <div class="absolute inset-0 bg-gradient-to-t from-[#0d0d14] via-[#0d0d14]/25 to-transparent"></div>
            
            <!-- Badges Atas -->
            <div class="absolute top-3 left-3 right-3 flex items-center justify-between">
              <span class="inline-flex items-center gap-1 rounded-full bg-black/85 px-2.5 py-1 text-xs font-black text-amber-300 backdrop-blur-md border border-amber-400/40 shadow-sm">
                ★ ${score}
              </span>
              <span class="rounded-full bg-black/80 px-2 py-0.5 text-[11px] font-bold text-slate-200 backdrop-blur-md border border-white/10 shadow-sm">
                ${animeType} • ${episodes}
              </span>
            </div>

            <!-- Badge Aura Bawah -->
            <div class="absolute bottom-3 left-3 flex items-center gap-1.5">
              <span class="inline-block rounded bg-[#ff640a] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-md shadow-[#ff640a]/30">
                ${auraTag}
              </span>
              <span class="rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold text-slate-300 border border-white/10">
                SUB | DUB
              </span>
            </div>
          </div>

          <div class="flex flex-1 flex-col p-4">
            <h3 class="font-extrabold text-white text-base line-clamp-1 transition-colors duration-150 group-hover:text-[#ff7a29]" title="${title}">
              ${title}
            </h3>

            <p class="mt-1.5 text-xs leading-relaxed text-slate-400 line-clamp-2 flex-1" title="${anime.synopsis || ""}">
              ${synopsis}
            </p>

            <div class="mt-3 flex flex-wrap gap-1">
              ${genreTags}
            </div>

            <div class="mt-3.5 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs">
              <span class="text-slate-500 font-semibold">${anime.year ?? anime.aired?.prop?.from?.year ?? "-"}</span>
              <span class="inline-flex items-center gap-1 text-xs font-bold text-[#ff7a29] group-hover:underline">
                ▶ Trailer &amp; Detail ↗
              </span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  vibeGridList.innerHTML = cardsHtml;

  // Add click listener to cards
  vibeGridList.querySelectorAll(".vibe-card").forEach((card) => {
    card.addEventListener("click", () => {
      const idx = parseInt(card.dataset.gridIndex, 10);
      const anime = animeData[idx];
      if (anime) openCinematicModal(anime, true);
    });
  });
}

// Update UI status & badges
function updateStatusAndBadges(displayedCount) {
  const total = allAnimeList.length;
  const auraName = AURA_LABELS[activeAura] || "Semua Aura";

  if (vibeCountPill) vibeCountPill.textContent = `${displayedCount} dari ${total} Media`;
  if (vibeActiveAuraPill) vibeActiveAuraPill.textContent = auraName;

  if (vibeStatus) {
    if (searchKeyword) {
      vibeStatus.textContent = `Menampilkan ${displayedCount} anime untuk pencarian "${searchKeyword}" (${auraName}).`;
    } else {
      vibeStatus.textContent = `Menampilkan ${displayedCount} dari ${total} anime (${auraName}).`;
    }
  }

  if (vibeSearchClear) {
    if (searchKeyword.length > 0) {
      vibeSearchClear.classList.remove("hidden");
    } else {
      vibeSearchClear.classList.add("hidden");
    }
  }
}

// Reset semua filter
function resetAllFilters() {
  activeAura = "all";
  searchKeyword = "";
  searchRequestId++;
  clearTimeout(searchDebounce);
  allAnimeList = topAnimeList;
  if (vibeSearchInput) vibeSearchInput.value = "";

  vibeAuraButtons.forEach((btn) => {
    if (btn.dataset.aura === "all") {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  applyFiltersAndRender();
}

// ==========================================================================
// 8. NETFLIX-STYLE CINEMATIC DETAIL & TRAILER MODAL
// ==========================================================================
const cinematicModal = document.getElementById("cinematic-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalTrailerIframe = document.getElementById("modal-trailer-iframe");
const modalBackdropImg = document.getElementById("modal-backdrop-img");
const modalAnimeTitle = document.getElementById("modal-anime-title");
const modalJapaneseTitle = document.getElementById("modal-japanese-title");
const modalScore = document.getElementById("modal-score");
const modalRating = document.getElementById("modal-rating");
const modalEpisodes = document.getElementById("modal-episodes");
const modalYear = document.getElementById("modal-year");
const modalSynopsis = document.getElementById("modal-synopsis");
const modalGenres = document.getElementById("modal-genres");
const modalStudio = document.getElementById("modal-studio");
const modalMalLink = document.getElementById("modal-mal-link");

function openCinematicModal(anime, autoplayTrailer = true) {
  if (!cinematicModal) return;

  const title = anime.title || anime.title_english || "Anime";
  const titleJap = anime.title_japanese || anime.titleJapanese || "";
  const score = anime.score ? `★ ${Number(anime.score).toFixed(2)}` : "★ 9.0";
  const rating = anime.rating || "16+";
  const episodes = anime.episodes ? `${anime.episodes} Episode` : "Ongoing";
  const year = anime.year || anime.aired?.prop?.from?.year || "2026";
  const synopsis = anime.synopsis || "Sinopsis tidak tersedia.";
  const studioName = anime.studios?.[0]?.name || anime.studio || "Official Studio";
  const malUrl = anime.url || anime.malUrl || `https://myanimelist.net/anime/${anime.mal_id || ""}`;

  // Image & Trailer
  const backdrop =
    anime.backdrop ||
    anime.trailer?.images?.maximum_image_url ||
    anime.trailer?.images?.large_image_url ||
    anime.images?.webp?.large_image_url ||
    anime.images?.jpg?.large_image_url ||
    "";

  const youtubeId = anime.trailerId || anime.trailer?.youtube_id;

  if (modalAnimeTitle) modalAnimeTitle.textContent = title;
  if (modalJapaneseTitle) modalJapaneseTitle.textContent = titleJap;
  if (modalScore) modalScore.textContent = score;
  if (modalRating) modalRating.textContent = rating;
  if (modalEpisodes) modalEpisodes.textContent = episodes;
  if (modalYear) modalYear.textContent = String(year);
  if (modalSynopsis) modalSynopsis.textContent = synopsis;
  if (modalStudio) modalStudio.textContent = studioName;
  if (modalMalLink) modalMalLink.href = malUrl;

  // Render Genres
  if (modalGenres) {
    const rawGenres = anime.genres || [];
    const genreNames = rawGenres.map((g) => (typeof g === "string" ? g : g.name));
    modalGenres.innerHTML = genreNames
      .map(
        (name) =>
          `<span class="rounded-full bg-white/[0.06] border border-white/10 px-3 py-1 text-xs font-semibold text-slate-300">${name}</span>`
      )
      .join("");
  }

  // Handle Trailer or Backdrop
  if (youtubeId && autoplayTrailer && modalTrailerIframe) {
    modalTrailerIframe.src = `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&enablejsapi=1&rel=0`;
    modalTrailerIframe.classList.remove("hidden");
    if (modalBackdropImg) modalBackdropImg.classList.add("hidden");
  } else {
    if (modalTrailerIframe) {
      modalTrailerIframe.src = "";
      modalTrailerIframe.classList.add("hidden");
    }
    if (modalBackdropImg) {
      modalBackdropImg.src = backdrop;
      modalBackdropImg.classList.remove("hidden");
    }
  }

  // Open modal
  cinematicModal.classList.add("open");
  cinematicModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCinematicModal() {
  if (!cinematicModal) return;
  cinematicModal.classList.remove("open");
  cinematicModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  // Reset trailer iframe to stop video & sound
  if (modalTrailerIframe) {
    modalTrailerIframe.src = "";
    modalTrailerIframe.classList.add("hidden");
  }
}

if (modalCloseBtn) {
  modalCloseBtn.addEventListener("click", closeCinematicModal);
}

if (cinematicModal) {
  cinematicModal.addEventListener("click", (e) => {
    if (e.target === cinematicModal) {
      closeCinematicModal();
    }
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cinematicModal?.classList.contains("open")) {
    closeCinematicModal();
  }
  // Hotkey Ctrl+K or / for Search
  if ((e.key === "/" || (e.ctrlKey && e.key.toLowerCase() === "k")) && !e.target.matches("input, textarea")) {
    e.preventDefault();
    if (vibeSearchInput) {
      vibeSearchInput.scrollIntoView({ behavior: "smooth", block: "center" });
      vibeSearchInput.focus();
    }
  }
});

// Quick Search trigger in navbar
if (navSearchTrigger && vibeSearchInput) {
  navSearchTrigger.addEventListener("click", () => {
    vibeSearchInput.scrollIntoView({ behavior: "smooth", block: "center" });
    vibeSearchInput.focus();
  });
}

// ==========================================================================
// 9. EVENT LISTENERS SETUP
// ==========================================================================
if (vibeSearchInput) {
  vibeSearchInput.addEventListener("input", (event) => {
    searchKeyword = event.target.value;

    if (searchKeyword.trim() && activeAura !== "all") {
      activeAura = "all";
      vibeAuraButtons.forEach((btn) => {
        if (btn.dataset.aura === "all") btn.classList.add("active");
        else btn.classList.remove("active");
      });
    }

    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => searchFullCatalog(searchKeyword), 350);
  });
}

if (vibeSearchClear) {
  vibeSearchClear.addEventListener("click", () => {
    if (vibeSearchInput) {
      vibeSearchInput.value = "";
      vibeSearchInput.focus();
    }
    searchKeyword = "";
    searchRequestId++;
    clearTimeout(searchDebounce);
    allAnimeList = topAnimeList;
    applyFiltersAndRender();
  });
}

vibeAuraButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeAura = button.dataset.aura || "all";

    vibeAuraButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    applyFiltersAndRender();
  });
});

if (vibeRetryBtn) {
  vibeRetryBtn.addEventListener("click", () => {
    fetchVibeGrid();
  });
}

if (vibeResetBtn) {
  vibeResetBtn.addEventListener("click", resetAllFilters);
}

if (vibeEmptyResetBtn) {
  vibeEmptyResetBtn.addEventListener("click", resetAllFilters);
}

// Jalankan fetch saat dokumen siap
document.addEventListener("DOMContentLoaded", () => {
  fetchVibeGrid();
});

if (document.readyState === "interactive" || document.readyState === "complete") {
  fetchVibeGrid();
}
