/**
 * ==========================================================================
 * Halide Cinema - Shared Movie Catalog & App Helpers (js/movies-data.js)
 * ==========================================================================
 * Contains the 12 realistic movies rendered across Movies, Movie Details,
 * and Search Results pages, plus shared DOM/formatting/header utilities.
 * Loaded before each page's dedicated script.
 */

/* eslint-disable no-unused-vars */
const HALIDE_MOVIES = [
  {
    id: 1,
    title: "The Glass Meridian",
    genre: "Sci-Fi",
    language: "English",
    format: ["2D", "IMAX"],
    ageRating: "PG-13",
    rating: 8.7,
    duration: "2h 28m",
    year: 2026,
    tagline: "Some signals arrive before they are sent.",
    synopsis:
      "An orbital cartographer charting Europa's fractured ice shelves uncovers a submerged relay station broadcasting clear human radio transmissions dated fifty years in the future. With oxygen dwindling and command ordering a lockdown, she descends beneath the crust to decode the message.",
    cast: ["Nadia Vance", "Tariq Mahmood", "Claire Lin", "Marcus Thorne", "Sana Qureshi"],
    director: "Julian K. Mercer",
    status: "now",
    poster: "images/poster-1.jpg",
    posterAlt: "Lone astronaut standing on glowing blue-gold ice beneath a ringed gas giant in The Glass Meridian",
    price: 1400
  },
  {
    id: 2,
    title: "Lahore After Rain",
    genre: "Drama",
    language: "Urdu",
    format: ["2D"],
    ageRating: "PG",
    rating: 8.5,
    duration: "2h 10m",
    year: 2026,
    tagline: "Every old theatre remembers its last applause.",
    synopsis:
      "Over one monsoon weekend in Lahore's Walled City, a retiring hand-painted marquee artist and his estranged granddaughter race to restore a century-old single-screen cinema before Monday's demolition. Through rain-soaked reels and forgotten tickets, three generations reconnect.",
    cast: ["Fawad Ansari", "Zoya Raza", "Salman Pirzada", "Mehwish Dar", "Kamran Gillani"],
    director: "Amina Shahbaz",
    status: "now",
    poster: "images/poster-2.svg",
    posterAlt: "Rain-slicked historic Lahore street reflecting warm amber cinema marquee lights in Lahore After Rain",
    price: 1000
  },
  {
    id: 3,
    title: "Iron Monsoon",
    genre: "Action",
    language: "English",
    format: ["2D", "3D", "IMAX"],
    ageRating: "16+",
    rating: 8.1,
    duration: "2h 16m",
    year: 2026,
    tagline: "Hold the seawall. Save the harbour.",
    synopsis:
      "When a deep-water cargo terminal is seized by mercenaries during a category-four Indian Ocean cyclone, veteran salvage diver Kabir Malik must navigate flooded drydocks and collapsing cranes to rescue trapped engineers before the outer seawall breaches.",
    cast: ["Kabir Malik", "Elena Rostova", "Devon Brooks", "Hamza Tariq", "Rhea Kapoor"],
    director: "Gareth Holloway",
    status: "now",
    poster: "images/poster-3.svg",
    posterAlt: "Towering storm waves crashing against a steel coastal terminal lit by floodlights in Iron Monsoon",
    price: 1300
  },
  {
    id: 4,
    title: "Kagero Station",
    genre: "Animation",
    language: "Japanese",
    format: ["2D", "IMAX"],
    ageRating: "PG",
    rating: 8.9,
    duration: "1h 54m",
    year: 2026,
    tagline: "Next stop: the memories we left behind.",
    synopsis:
      "On the eve of her town's railway closure, apprentice clockmaker Haruka boards an unscheduled midnight steam train that stops only at stations preserved in living memory. Together with a lantern-bearing conductor, she races to repair the final timetable before dawn.",
    cast: ["Haruka Sato", "Kenji Takahashi", "Mina Aoki", "Renji Kobayashi"],
    director: "Shinji Morimoto",
    status: "now",
    poster: "images/poster-4.jpg",
    posterAlt: "Glowing vintage steam train arriving at a misty lakeside mountain station in Kagero Station",
    price: 1200
  },
  {
    id: 5,
    title: "Saffron & Salt",
    genre: "Comedy",
    language: "Urdu",
    format: ["2D"],
    ageRating: "G",
    rating: 7.8,
    duration: "1h 58m",
    year: 2025,
    tagline: "Two rival kitchens. One impossible wedding.",
    synopsis:
      "After an electrical fire shutters one venue, two fiercely proud Karachi catering families are forced to share a single banquet kitchen for a four-day destination wedding. Amid missing spice crates, secret family recipes, and meddling cousins, an unexpected partnership sparks.",
    cast: ["Bilal Siddiqui", "Hira Mansoor", "Javed Sheikh", "Noor-ul-Ain", "Omer Farooq"],
    director: "Danish Niazi",
    status: "now",
    poster: "images/poster-5.jpg",
    posterAlt: "Warm evening street food kitchen glowing with copper pots and spices in Saffron & Salt",
    price: 950
  },
  {
    id: 6,
    title: "The Ninth Signal",
    genre: "Thriller",
    language: "English",
    format: ["2D", "3D"],
    ageRating: "16+",
    rating: 8.2,
    duration: "2h 04m",
    year: 2026,
    tagline: "Listen closely to what isn't on the tape.",
    synopsis:
      "Forensic audio analyst Vera Lindqvist is tasked with cleaning a damaged black-box recording from a vanished diplomatic flight. When spectral analysis reveals seventeen seconds were surgically overwritten inside her own agency, she becomes the next target.",
    cast: ["Vera Lindqvist", "Omar Sharif Jr.", "Liam O'Connor", "Priya Nair"],
    director: "Celine Moreau",
    status: "now",
    poster: "images/poster-6.jpg",
    posterAlt: "Shadowy retro-modern audio studio with glowing amber oscilloscope waveforms in The Ninth Signal",
    price: 1250
  },
  {
    id: 7,
    title: "Chinar Valley",
    genre: "Drama",
    language: "Punjabi",
    format: ["2D"],
    ageRating: "PG",
    rating: 8.4,
    duration: "2h 12m",
    year: 2026,
    tagline: "Roots run deeper than twenty winters of silence.",
    synopsis:
      "Returning to his ancestral northern valley after twenty years abroad, folk rabab player Sikandar tries to unite local growers to save a historic apple cooperative while confronting the family rift that drove him away.",
    cast: ["Sikandar Hayat", "Sadia Khan", "Rashid Mehmood", "Fiza Cheema", "Tariq Bajwa"],
    director: "Bilal Waraich",
    status: "now",
    poster: "images/poster-7.jpg",
    posterAlt: "Golden autumn chinar trees overlooking a misty mountain valley in Chinar Valley",
    price: 1000
  },
  {
    id: 8,
    title: "Apex Drift: Neon Circuit",
    genre: "Action",
    language: "English",
    format: ["2D", "3D", "IMAX"],
    ageRating: "PG-13",
    rating: 7.9,
    duration: "2h 08m",
    year: 2026,
    tagline: "Zero fuel. Pure voltage. One midnight lap.",
    synopsis:
      "Sidelined after a controversial telemetry disqualification, systems engineer Jin Park builds an ultra-lightweight solid-state racer to enter Tokyo's unsanctioned midnight circuit and expose the corporate syndicate rigging the championship.",
    cast: ["Jin Park", "Maya Lin-Cruz", "Vikram Sethi", "Alexei Volkov"],
    director: "Daisuke Hara",
    status: "now",
    poster: "images/poster-8.jpg",
    posterAlt: "Sleek electric hypercar drifting around a rain-slicked neon corner in Apex Drift: Neon Circuit",
    price: 1350
  },
  {
    id: 9,
    title: "Echoes of Mohenjo",
    genre: "Sci-Fi",
    language: "Urdu",
    format: ["2D", "IMAX"],
    ageRating: "PG-13",
    rating: 8.6,
    duration: "2h 22m",
    year: 2026,
    tagline: "Five thousand years ago, someone left an answer.",
    synopsis:
      "During a routine groundwater survey near the Indus basin, acoustic radar uncovers a sealed geometric chamber beneath the silt. When archaeologist Dr. Sara Bukhari tunes a bronze resonator inside, the walls project an accurate star map of a world not yet charted.",
    cast: ["Sara Bukhari", "Usman Mukhtar", "Zainab Qayyum", "Arsalan Mirza", "Dr. Haris Ali"],
    director: "Shoaib Mansoor Jr.",
    status: "soon",
    poster: "images/poster-9.svg",
    posterAlt: "Moonlit ancient brick ruins above a glowing holographic constellation chamber in Echoes of Mohenjo",
    price: 1300
  },
  {
    id: 10,
    title: "Velvet Alibi",
    genre: "Thriller",
    language: "English",
    format: ["2D"],
    ageRating: "18+",
    rating: 8.0,
    duration: "1h 56m",
    year: 2026,
    tagline: "Every frame is an eyewitness.",
    synopsis:
      "Snowed in at an invite-only Alpine film restoration retreat, archivist Clara Bell uncovers an unlabelled 35mm nitrate reel containing footage of a thirty-year-old museum heist—and one of the festival guests is in the frame.",
    cast: ["Clara Bell", "Henrik Lind", "Simone Laurent", "Arthur Pendelton"],
    director: "Matteo Rossi",
    status: "soon",
    poster: "images/poster-10.svg",
    posterAlt: "Vintage 35mm film projector casting warm light across a snowy Alpine window in Velvet Alibi",
    price: 1200
  },
  {
    id: 11,
    title: "Skyline Sprouts",
    genre: "Animation",
    language: "English",
    format: ["2D", "3D"],
    ageRating: "G",
    rating: 8.3,
    duration: "1h 42m",
    year: 2026,
    tagline: "Small wings, giant city, one precious seed.",
    synopsis:
      "When a gust of wind sweeps a rare heirloom seed capsule off a rooftop conservatory, two resourceful city sparrows team up with a retired brass delivery drone to cross the skyscraper canyons and plant it before the first frost.",
    cast: ["Pip (Mila Kunis)", "Bram (Dev Patel)", "Cog-7 (Jack McBrayer)", "Aunt Marigold (Imelda Staunton)"],
    director: "Nora Takahashi",
    status: "soon",
    poster: "images/poster-11.svg",
    posterAlt: "Two animated sparrows and a brass delivery drone soaring over a rooftop greenhouse in Skyline Sprouts",
    price: 1100
  },
  {
    id: 12,
    title: "Zanjeer-e-Wafa",
    genre: "Action",
    language: "Urdu",
    format: ["2D", "IMAX"],
    ageRating: "16+",
    rating: 8.4,
    duration: "2h 19m",
    year: 2026,
    tagline: "Above fourteen thousand feet, loyalty is the only compass.",
    synopsis:
      "When an armored relief convoy vanishes along the blizzard-locked Karakoram passes, retired mountain tracker Sheraz Khan leads a three-person rescue unit across sheer ice walls and treacherous switchbacks with forty-eight hours of daylight left.",
    cast: ["Sheraz Khan", "Humayun Saeed", "Kubra Khan", "Ahad Raza", "Gohar Rasheed"],
    director: "Kamran Lashari",
    status: "soon",
    poster: "images/poster-12.svg",
    posterAlt: "Armored convoy headlights piercing mist on a snowy Karakoram mountain pass in Zanjeer-e-Wafa",
    price: 1250
  }
];

/**
 * Shared application helpers for Halide Cinema pages.
 * Exposed cleanly on window.HalideApp so each page script stays concise.
 */
window.HalideApp = (function () {
  const FORMAT_SURCHARGE = {
    "2D": 0,
    "3D": 350,
    "IMAX": 700
  };

  /**
   * Resolves relative image paths cleanly regardless of whether the page
   * is hosted inside /pages/ or at the project root.
   */
  function resolveAssetPath(relativePath) {
    if (!relativePath) return "";
    const inPagesDir = window.location.pathname.replace(/\\/g, "/").includes("/pages/");
    if (inPagesDir && !relativePath.startsWith("../") && !relativePath.startsWith("http")) {
      return "../" + relativePath;
    }
    return relativePath;
  }

  /**
   * Escapes untrusted strings (such as URL query parameters) before inserting into HTML.
   */
  function escapeHtml(text) {
    const str = String(text == null ? "" : text);
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Formats integer PKR ticket amounts consistently, e.g. "PKR 1,400".
   */
  function formatPKR(amount) {
    const numeric = Number(amount) || 0;
    return "PKR " + numeric.toLocaleString("en-PK");
  }

  /**
   * Returns surcharge in PKR for a given screening format.
   */
  function getFormatSurcharge(formatName) {
    return Object.prototype.hasOwnProperty.call(FORMAT_SURCHARGE, formatName)
      ? FORMAT_SURCHARGE[formatName]
      : 0;
  }

  /**
   * Safe localStorage JSON read with fallback on corrupt/blocked storage.
   */
  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  /**
   * Safe localStorage JSON write.
   */
  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      // Gracefully ignore quota or privacy-mode storage blocks
    }
  }

  /**
   * Builds a shared 2-column movie card element used on Movies and Search Results pages.
   * Supports optional title/genre/cast/language HTML highlights for Search Results.
   */
  function createMovieCardHtml(movie, options) {
    const opts = options || {};
    const titleHtml = opts.titleHtml || escapeHtml(movie.title);
    const genreHtml = opts.genreHtml || escapeHtml(movie.genre);
    const languageHtml = opts.languageHtml || escapeHtml(movie.language);
    const extraMetaHtml = opts.extraMetaHtml || "";
    const statusLabel = movie.status === "now" ? "Now Showing" : "Coming Soon";
    const statusClass = movie.status === "now" ? "halide-badge-now" : "halide-badge-soon";
    const bookText = movie.status === "now" ? "Book" : "Book";
    const posterSrc = resolveAssetPath(movie.poster);

    const formatsHtml = movie.format
      .map(function (fmt) {
        return '<span class="halide-format-pill">' + escapeHtml(fmt) + "</span>";
      })
      .join("");

    return (
      '<div class="col">' +
      '  <article class="card halide-movie-card h-100" aria-label="' + escapeHtml(movie.title) + '">' +
      '    <div class="row g-0 h-100">' +
      '      <div class="col-5 col-sm-4 col-md-5">' +
      '        <a href="movie-details.html?id=' + encodeURIComponent(movie.id) + '" class="halide-poster-link d-block h-100" aria-label="View details for ' + escapeHtml(movie.title) + '">' +
      '          <img src="' + escapeHtml(posterSrc) + '" alt="' + escapeHtml(movie.posterAlt) + '" class="halide-card-poster w-100 h-100" loading="lazy" />' +
      '          <span class="halide-status-badge ' + statusClass + '">' + statusLabel + "</span>" +
      "        </a>" +
      "      </div>" +
      '      <div class="col-7 col-sm-8 col-md-7 d-flex flex-column">' +
      '        <div class="card-body d-flex flex-column h-100 p-3">' +
      '          <div class="d-flex justify-content-between align-items-start gap-2 mb-1">' +
      '            <h3 class="card-title halide-card-title h6 mb-0">' +
      '              <a href="movie-details.html?id=' + encodeURIComponent(movie.id) + '" class="halide-title-link">' + titleHtml + "</a>" +
      "            </h3>" +
      '            <span class="halide-rating-pill flex-shrink-0" aria-label="Rated ' + movie.rating + ' out of 10">&#9733; ' + movie.rating.toFixed(1) + "</span>" +
      "          </div>" +
      '          <p class="halide-card-meta mb-2">' +
      "            <span>" + genreHtml + "</span> &middot; " +
      "            <span>" + languageHtml + "</span> &middot; " +
      "            <span>" + escapeHtml(movie.ageRating) + "</span>" +
      "          </p>" +
      '          <p class="halide-card-duration mb-2">' + escapeHtml(movie.duration) + " &bull; " + formatPKR(movie.price) + "</p>" +
      '          <div class="d-flex flex-wrap gap-1 mb-2">' + formatsHtml + "</div>" +
                 extraMetaHtml +
      '          <div class="mt-auto pt-2 d-flex gap-2">' +
      '            <a href="showtimes.html?movie=' + encodeURIComponent(movie.id) + '" class="btn halide-btn-primary btn-sm flex-fill" aria-label="Book tickets for ' + escapeHtml(movie.title) + '">' + bookText + "</a>" +
      '            <a href="movie-details.html?id=' + encodeURIComponent(movie.id) + '" class="btn halide-btn-outline btn-sm flex-fill" aria-label="View details for ' + escapeHtml(movie.title) + '">View</a>' +
      "          </div>" +
      "        </div>" +
      "      </div>" +
      "    </div>" +
      "  </article>" +
      "</div>"
    );
  }

  /**
   * Initializes the shared <header> search bar toggle & keyboard behavior on every page.
   */
  function initSharedHeader() {
    const toggleBtn = document.getElementById("headerSearchToggle");
    const searchDrawer = document.getElementById("headerSearchDrawer");
    const searchInput = document.getElementById("headerSearchInput");
    const closeBtn = document.getElementById("headerSearchClose");
    const searchForm = document.getElementById("headerSearchForm");

    if (!toggleBtn || !searchDrawer || !searchInput || !searchForm) return;

    function openSearch() {
      searchDrawer.classList.remove("d-none");
      toggleBtn.setAttribute("aria-expanded", "true");
      window.setTimeout(function () {
        searchInput.focus();
      }, 40);
    }

    function closeSearch() {
      searchDrawer.classList.add("d-none");
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.focus();
    }

    toggleBtn.addEventListener("click", function () {
      const isHidden = searchDrawer.classList.contains("d-none");
      if (isHidden) {
        openSearch();
      } else {
        closeSearch();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeSearch);
    }

    searchDrawer.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSearch();
      }
    });

    searchForm.addEventListener("submit", function (event) {
      const trimmed = searchInput.value.trim();
      searchInput.value = trimmed;
      if (!trimmed) {
        // Still allow navigating cleanly to search-results.html?q= (empty-query prompt handled there)
        event.preventDefault();
        window.location.href = "search-results.html?q=";
      }
    });
  }

  return {
    resolveAssetPath: resolveAssetPath,
    escapeHtml: escapeHtml,
    formatPKR: formatPKR,
    getFormatSurcharge: getFormatSurcharge,
    readStorage: readStorage,
    writeStorage: writeStorage,
    createMovieCardHtml: createMovieCardHtml,
    initSharedHeader: initSharedHeader
  };
})();
