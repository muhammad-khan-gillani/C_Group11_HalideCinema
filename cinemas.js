(() => {
  "use strict";

  // Shared localStorage keys (matches app.js in i263285)
  const STORAGE_KEY = "halide_cinema_bookings_v1";
  const SAVED_BRANCHES_KEY = "halide_saved_branches_v1";
  const SELECTED_BRANCH_KEY = "halide_selected_branch_v1";
  const INQUIRIES_KEY = "halide_private_inquiries_v1";

  const DATES = ["Today", "Tomorrow", "Sat, Nov 29", "Sun, Nov 30"];

  const CINEMAS = [
    {
      id: "isb-centaurus",
      name: "Halide Centaurus",
      city: "Islamabad",
      address: "4th Floor, Centaurus Mall, F-8/4, Islamabad",
      phone: "+92 51 270 1140",
      hours: "Daily: 10:30 AM – 12:30 AM (Box Office opens 30 mins before first show)",
      formats: ["IMAX", "Halide Gold", "2D Laser"],
      accessibility: [
        "Step-free elevator access to all auditorium levels",
        "Dedicated wheelchair & companion seating in every hall",
        "Assistive listening loops and closed-captioning receivers at Box Office"
      ],
      auditoriums: [
        { name: "Hall 1 — IMAX", format: "IMAX", seats: 240, screenSize: "22m x 12m Curved", audio: "IMAX 12-Channel Precision Audio", wheelchair: 6 },
        { name: "Hall 2 — Halide Gold", format: "Halide Gold", seats: 64, screenSize: "14m x 6m", audio: "Dolby Atmos 64-Channel", wheelchair: 4 },
        { name: "Hall 3 — Standard Laser", format: "2D Laser", seats: 150, screenSize: "16m x 7m", audio: "Dolby 7.1 Surround", wheelchair: 4 }
      ]
    },
    {
      id: "lhr-gulberg",
      name: "Halide Gulberg",
      city: "Lahore",
      address: "Main Boulevard, Gulberg III, Lahore",
      phone: "+92 42 3578 4410",
      hours: "Daily: 11:00 AM – 1:00 AM (Box Office opens 30 mins before first show)",
      formats: ["Dolby Atmos", "Halide Gold", "2D Laser"],
      accessibility: [
        "Ramp and wide-doorway access from main lobby",
        "4 wheelchair bays per auditorium with companion seats",
        "Tactile row markers and high-contrast step lighting"
      ],
      auditoriums: [
        { name: "Hall 1 — Atmos Flagship", format: "Dolby Atmos", seats: 210, screenSize: "19m x 8.5m", audio: "Dolby Atmos Overhead Array", wheelchair: 5 },
        { name: "Hall 2 — Halide Gold", format: "Halide Gold", seats: 56, screenSize: "13m x 5.5m", audio: "Dolby Atmos", wheelchair: 4 },
        { name: "Hall 3 — Laser Two", format: "2D Laser", seats: 140, screenSize: "15m x 6.5m", audio: "Dolby 7.1 Surround", wheelchair: 4 }
      ]
    },
    {
      id: "khi-clifton",
      name: "Halide Clifton",
      city: "Karachi",
      address: "Block 4, Marine Promenade, Clifton, Karachi",
      phone: "+92 21 3529 8820",
      hours: "Daily: 11:00 AM – 1:30 AM (Late-night Fri/Sat shows until 2:00 AM)",
      formats: ["IMAX", "Dolby Atmos", "2D Laser"],
      accessibility: [
        "Barrier-free lobby and elevator access to all screens",
        "Accessible restrooms on every cinema level",
        "Front-row and mid-row wheelchair bays available"
      ],
      auditoriums: [
        { name: "Hall 1 — IMAX Coastal", format: "IMAX", seats: 260, screenSize: "23m x 12.5m", audio: "IMAX 12-Channel Audio", wheelchair: 6 },
        { name: "Hall 2 — Atmos", format: "Dolby Atmos", seats: 175, screenSize: "17m x 7.5m", audio: "Dolby Atmos", wheelchair: 4 },
        { name: "Hall 3 — Laser Three", format: "2D Laser", seats: 130, screenSize: "14m x 6m", audio: "Dolby 7.1 Surround", wheelchair: 4 }
      ]
    },
    {
      id: "rwp-saddar",
      name: "Halide Saddar",
      city: "Rawalpindi",
      address: "The Mall Road, Saddar, Rawalpindi",
      phone: "+92 51 556 9021",
      hours: "Daily: 11:00 AM – 12:00 AM (Box Office opens at 10:30 AM)",
      formats: ["Dolby Atmos", "2D Laser"],
      accessibility: [
        "Ground-level auditorium entry with zero stairs",
        "Dedicated wheelchair spaces in mid-hall viewing zone",
        "Assistive listening headsets available on request"
      ],
      auditoriums: [
        { name: "Hall 1 — Atmos", format: "Dolby Atmos", seats: 185, screenSize: "18m x 8m", audio: "Dolby Atmos", wheelchair: 4 },
        { name: "Hall 2 — Standard Laser", format: "2D Laser", seats: 135, screenSize: "14.5m x 6m", audio: "Dolby 7.1 Surround", wheelchair: 4 }
      ]
    },
    {
      id: "fsd-galleria",
      name: "Halide Lyallpur",
      city: "Faisalabad",
      address: "East Canal Road, Lyallpur Galleria, Faisalabad",
      phone: "+92 41 855 3120",
      hours: "Daily: 11:30 AM – 12:30 AM",
      formats: ["Halide Gold", "2D Laser"],
      accessibility: [
        "Elevator access from mall concourse",
        "Wheelchair seating and companion seats in both halls",
        "Subtitled & sensory-friendly weekend matinees"
      ],
      auditoriums: [
        { name: "Hall 1 — Halide Gold", format: "Halide Gold", seats: 60, screenSize: "13.5m x 6m", audio: "Dolby Atmos", wheelchair: 4 },
        { name: "Hall 2 — Standard Laser", format: "2D Laser", seats: 145, screenSize: "15m x 6.5m", audio: "Dolby 7.1 Surround", wheelchair: 4 }
      ]
    },
    {
      id: "mux-mall",
      name: "Halide Multan",
      city: "Multan",
      address: "Bosan Road, Mall of Multan, Multan",
      phone: "+92 61 622 4780",
      hours: "Daily: 11:30 AM – 12:00 AM",
      formats: ["2D Laser", "Dolby Atmos"],
      accessibility: [
        "Step-free concourse access",
        "Wheelchair bays with clear sightlines",
        "Priority box office counter for seniors and guests with disabilities"
      ],
      auditoriums: [
        { name: "Hall 1 — Atmos", format: "Dolby Atmos", seats: 170, screenSize: "16.5m x 7m", audio: "Dolby Atmos", wheelchair: 4 },
        { name: "Hall 2 — Standard Laser", format: "2D Laser", seats: 120, screenSize: "14m x 6m", audio: "Dolby 7.1 Surround", wheelchair: 3 }
      ]
    }
  ];

  const SCREENINGS = [
    {
      id: "scr-solaris-isb",
      cinemaId: "isb-centaurus",
      movieId: "solaris-nine",
      title: "Solaris Nine",
      genre: "Sci-Fi",
      duration: "2h 28m",
      rating: "PG-13",
      format: "IMAX",
      price: 15.0,
      poster: "assets/posters/solaris-nine.svg",
      description: "An orbital research crew decodes an unexpected signal from deep space.",
      showtimes: [
        { time: "2:00 PM", screen: "Hall 1 (IMAX)" },
        { time: "5:30 PM", screen: "Hall 1 (IMAX)" },
        { time: "9:00 PM", screen: "Hall 1 (IMAX)" }
      ],
      occupiedSeats: ["B4", "B5", "C3", "C4", "D5"]
    },
    {
      id: "scr-glass-lhr",
      cinemaId: "lhr-gulberg",
      movieId: "glass-archive",
      title: "The Glass Archive",
      genre: "Thriller",
      duration: "1h 54m",
      rating: "PG-13",
      format: "2D Laser",
      price: 12.5,
      poster: "assets/posters/glass-archive.svg",
      description: "A museum restorer uncovers a hidden ledger inside a century-old vault.",
      showtimes: [
        { time: "1:15 PM", screen: "Hall 3 (2D Laser)" },
        { time: "4:15 PM", screen: "Hall 3 (2D Laser)" },
        { time: "7:45 PM", screen: "Hall 3 (2D Laser)" }
      ],
      occupiedSeats: ["A2", "C4", "C5", "D4"]
    },
    {
      id: "scr-paper-isb",
      cinemaId: "isb-centaurus",
      movieId: "paper-horizon",
      title: "Paper Horizon",
      genre: "Drama",
      duration: "2h 06m",
      rating: "PG",
      format: "Halide Gold",
      price: 14.0,
      poster: "assets/posters/paper-horizon.svg",
      description: "Two estranged siblings reunite along a coastal railway to reopen a family press.",
      showtimes: [
        { time: "12:45 PM", screen: "Hall 2 (Halide Gold)" },
        { time: "3:45 PM", screen: "Hall 2 (Halide Gold)" },
        { time: "7:00 PM", screen: "Hall 2 (Halide Gold)" }
      ],
      occupiedSeats: ["B3", "B6", "D3", "D6"]
    },
    {
      id: "scr-midnight-khi",
      cinemaId: "khi-clifton",
      movieId: "midnight-express",
      title: "Midnight Express",
      genre: "Action",
      duration: "2h 12m",
      rating: "PG-13",
      format: "IMAX",
      price: 15.0,
      poster: "assets/posters/midnight-express.svg",
      description: "A night-shift courier races across the city before the final ferry departs.",
      showtimes: [
        { time: "3:00 PM", screen: "Hall 1 (IMAX)" },
        { time: "6:15 PM", screen: "Hall 2 (Atmos)" },
        { time: "9:30 PM", screen: "Hall 1 (IMAX)" }
      ],
      occupiedSeats: ["C2", "C3", "C6", "C7", "E4", "E5"]
    },
    {
      id: "scr-kite-rwp",
      cinemaId: "rwp-saddar",
      movieId: "kite-over-kyoto",
      title: "Kite Over Kyoto",
      genre: "Animation",
      duration: "1h 42m",
      rating: "G",
      format: "2D Laser",
      price: 11.0,
      poster: "assets/posters/kite-over-kyoto.svg",
      description: "A young papermaker builds a wind-powered glider for the autumn festival.",
      showtimes: [
        { time: "11:30 AM", screen: "Hall 2 (2D Laser)" },
        { time: "2:15 PM", screen: "Hall 2 (2D Laser)" },
        { time: "5:00 PM", screen: "Hall 2 (2D Laser)" }
      ],
      occupiedSeats: ["B4", "C4", "C5"]
    },
    {
      id: "scr-silent-lhr",
      cinemaId: "lhr-gulberg",
      movieId: "silent-signal",
      title: "Silent Signal",
      genre: "Thriller",
      duration: "1h 58m",
      rating: "R",
      format: "Dolby Atmos",
      price: 13.5,
      poster: "assets/posters/silent-signal.svg",
      description: "An audio archivist isolates a faint broadcast that shouldn't exist on tape.",
      showtimes: [
        { time: "4:30 PM", screen: "Hall 1 (Atmos)" },
        { time: "7:30 PM", screen: "Hall 1 (Atmos)" },
        { time: "10:15 PM", screen: "Hall 1 (Atmos)" }
      ],
      occupiedSeats: ["B2", "D4", "D5"]
    },
    {
      id: "scr-solaris-fsd",
      cinemaId: "fsd-galleria",
      movieId: "solaris-nine",
      title: "Solaris Nine",
      genre: "Sci-Fi",
      duration: "2h 28m",
      rating: "PG-13",
      format: "Halide Gold",
      price: 14.0,
      poster: "assets/posters/solaris-nine.svg",
      description: "An orbital research crew decodes an unexpected signal from deep space.",
      showtimes: [
        { time: "3:15 PM", screen: "Hall 1 (Halide Gold)" },
        { time: "6:45 PM", screen: "Hall 1 (Halide Gold)" }
      ],
      occupiedSeats: ["B4", "C3", "C4"]
    },
    {
      id: "scr-midnight-mux",
      cinemaId: "mux-mall",
      movieId: "midnight-express",
      title: "Midnight Express",
      genre: "Action",
      duration: "2h 12m",
      rating: "PG-13",
      format: "Dolby Atmos",
      price: 13.5,
      poster: "assets/posters/midnight-express.svg",
      description: "A night-shift courier races across the city before the final ferry departs.",
      showtimes: [
        { time: "4:00 PM", screen: "Hall 1 (Atmos)" },
        { time: "8:30 PM", screen: "Hall 1 (Atmos)" }
      ],
      occupiedSeats: ["C3", "C4", "D4"]
    }
  ];

  // Helpers
  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
  }

  function formatMoney(amount) {
    return `$${Number(amount).toFixed(2)}`;
  }

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function getBookings() {
    const data = readStorage(STORAGE_KEY, []);
    return Array.isArray(data) ? data : [];
  }

  function saveBookings(list) {
    writeStorage(STORAGE_KEY, list);
    updateBookingsBadge();
  }

  function updateBookingsBadge() {
    const badge = document.getElementById("bookings-count");
    if (badge) badge.textContent = String(getBookings().length);
  }

  function getSavedBranches() {
    const data = readStorage(SAVED_BRANCHES_KEY, []);
    return Array.isArray(data) ? data : [];
  }

  function toggleSavedBranch(branchId) {
    const saved = getSavedBranches();
    const idx = saved.indexOf(branchId);
    if (idx === -1) saved.push(branchId);
    else saved.splice(idx, 1);
    writeStorage(SAVED_BRANCHES_KEY, saved);
    return saved;
  }

  function getSelectedBranchId() {
    return readStorage(SELECTED_BRANCH_KEY, "");
  }

  function setSelectedBranchId(branchId) {
    if (branchId) writeStorage(SELECTED_BRANCH_KEY, branchId);
  }

  function getCinemaById(id) {
    return CINEMAS.find((c) => c.id === id) || null;
  }

  // Shared Navigation & My Bookings Modal
  function initSharedShell() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const mobileNav = document.getElementById("mobile-nav");
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });
    }

    const headerSearchBtn = document.getElementById("header-search-btn");
    const searchInput = document.getElementById("cinema-search") || document.getElementById("showtime-search");
    if (headerSearchBtn && searchInput) {
      headerSearchBtn.addEventListener("click", () => {
        searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => searchInput.focus(), 180);
      });
    }

    const openBookingsBtn = document.getElementById("open-bookings-btn");
    const closeMyBookingsBtn = document.getElementById("close-my-bookings");
    const myBookingsModal = document.getElementById("my-bookings-modal");

    if (openBookingsBtn && myBookingsModal) {
      openBookingsBtn.addEventListener("click", openMyBookingsModal);
    }
    if (closeMyBookingsBtn && myBookingsModal) {
      closeMyBookingsBtn.addEventListener("click", () => {
        myBookingsModal.hidden = true;
      });
    }
    if (myBookingsModal) {
      myBookingsModal.addEventListener("click", (e) => {
        if (e.target === myBookingsModal) myBookingsModal.hidden = true;
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const bookingModal = document.getElementById("booking-modal");
        if (bookingModal && !bookingModal.hidden) bookingModal.hidden = true;
        if (myBookingsModal && !myBookingsModal.hidden) myBookingsModal.hidden = true;
      }
    });
  }

  function openMyBookingsModal() {
    const modal = document.getElementById("my-bookings-modal");
    const body = document.getElementById("my-bookings-body");
    if (!modal || !body) return;

    const bookings = getBookings();
    if (bookings.length === 0) {
      body.innerHTML = `
        <div class="empty-state" style="padding: 28px 16px;">
          <h3>No bookings yet</h3>
          <p>Select any screening on Showtimes or Home and click &ldquo;Book Tickets&rdquo; to reserve seats.</p>
          <a href="showtimes.html" class="btn-primary">Browse Showtimes</a>
        </div>
      `;
    } else {
      body.innerHTML = `
        <div class="booking-list">
          ${bookings
            .map(
              (b) => `
            <div class="saved-booking-item">
              <div class="saved-booking-info">
                <h4>${escapeHtml(b.movieTitle)} &middot; <span style="font-weight: 500;">${escapeHtml(b.ref)}</span></h4>
                <p>${escapeHtml(b.date)} at ${escapeHtml(b.time)} &bull; ${escapeHtml(b.screen)}</p>
                <p>Seats: <strong>${escapeHtml((b.seats || []).join(", "))}</strong> &bull; Total: <strong>${formatMoney(b.total || 0)}</strong></p>
              </div>
              <button type="button" class="btn-secondary" data-cancel-ref="${escapeHtml(b.ref)}">Cancel</button>
            </div>
          `
            )
            .join("")}
        </div>
      `;

      body.querySelectorAll("[data-cancel-ref]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ref = btn.dataset.cancelRef;
          const updated = getBookings().filter((b) => b.ref !== ref);
          saveBookings(updated);
          openMyBookingsModal();
        });
      });
    }

    modal.hidden = false;
  }

  // =========================================================================
  // PAGE 1: cinemas.html
  // =========================================================================
  function initCinemasPage() {
    const grid = document.getElementById("cinemas-grid");
    if (!grid) return;

    const cityFiltersEl = document.getElementById("city-filters");
    const savedToggleBtn = document.getElementById("saved-only-toggle");
    const searchForm = document.getElementById("cinema-search-form");
    const searchInput = document.getElementById("cinema-search");
    const searchClear = document.getElementById("cinema-search-clear");
    const countEl = document.getElementById("cinemas-results-count");
    const emptyEl = document.getElementById("cinemas-empty");
    const resetBtn = document.getElementById("reset-cinemas-btn");

    const state = {
      city: "All",
      savedOnly: false,
      query: ""
    };

    const cities = ["All", ...new Set(CINEMAS.map((c) => c.city))];

    function renderCityPills() {
      if (!cityFiltersEl) return;
      cityFiltersEl.innerHTML =
        `<span class="filter-label">City:</span>` +
        cities
          .map(
            (city) =>
              `<button type="button" class="filter-pill${state.city === city ? " active" : ""}" data-city="${escapeHtml(city)}">${escapeHtml(city)}</button>`
          )
          .join("");
    }

    function updateSavedToggle() {
      if (!savedToggleBtn) return;
      const savedCount = getSavedBranches().length;
      savedToggleBtn.textContent = `Saved Branches (${savedCount})`;
      savedToggleBtn.classList.toggle("active", state.savedOnly);
      savedToggleBtn.setAttribute("aria-pressed", String(state.savedOnly));
    }

    function renderCinemas() {
      const saved = getSavedBranches();
      const q = state.query.trim().toLowerCase();

      const filtered = CINEMAS.filter((c) => {
        const matchesCity = state.city === "All" || c.city === state.city;
        const matchesSaved = !state.savedOnly || saved.includes(c.id);
        const matchesQuery =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.address.toLowerCase().includes(q) ||
          c.formats.some((f) => f.toLowerCase().includes(q));
        return matchesCity && matchesSaved && matchesQuery;
      });

      if (countEl) {
        countEl.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "branch" : "branches"}`;
      }

      updateSavedToggle();

      if (filtered.length === 0) {
        grid.innerHTML = "";
        if (emptyEl) emptyEl.hidden = false;
        return;
      }

      if (emptyEl) emptyEl.hidden = true;

      grid.innerHTML = filtered
        .map((c) => {
          const isSaved = saved.includes(c.id);
          const formatsHtml = c.formats
            .map((f) => `<span class="format-tag">${escapeHtml(f)}</span>`)
            .join("");

          return `
            <article class="movie-card">
              <div class="card-body">
                <div class="branch-badge-row">
                  <span class="city-badge">${escapeHtml(c.city)}</span>
                  <button type="button" class="save-branch-btn${isSaved ? " saved" : ""}" data-save-branch="${escapeHtml(c.id)}" aria-pressed="${isSaved}">
                    ${isSaved ? "&#9733; Saved" : "&#9734; Save"}
                  </button>
                </div>
                <h3 class="card-title">${escapeHtml(c.name)}</h3>
                <p class="card-desc">${escapeHtml(c.address)}</p>
                <ul class="branch-meta-list">
                  <li><strong>Screens:</strong> ${c.auditoriums.length} Auditoriums</li>
                  <li><strong>Hours:</strong> ${escapeHtml(c.hours.split("(")[0].trim())}</li>
                </ul>
                <div class="format-tags">${formatsHtml}</div>
                <div class="card-actions-row">
                  <a href="cinema-details.html?id=${encodeURIComponent(c.id)}" class="btn-secondary" data-select-branch="${escapeHtml(c.id)}">Branch Details</a>
                  <a href="showtimes.html?cinema=${encodeURIComponent(c.id)}" class="btn-primary" data-select-branch="${escapeHtml(c.id)}">Showtimes &rarr;</a>
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    }

    if (cityFiltersEl) {
      cityFiltersEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-city]");
        if (!btn) return;
        state.city = btn.dataset.city;
        renderCityPills();
        renderCinemas();
      });
    }

    if (savedToggleBtn) {
      savedToggleBtn.addEventListener("click", () => {
        state.savedOnly = !state.savedOnly;
        renderCinemas();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.query = searchInput.value;
        if (searchClear) searchClear.hidden = searchInput.value.length === 0;
        renderCinemas();
      });
    }

    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (searchInput) state.query = searchInput.value;
        renderCinemas();
      });
    }

    if (searchClear && searchInput) {
      searchClear.addEventListener("click", () => {
        searchInput.value = "";
        state.query = "";
        searchClear.hidden = true;
        renderCinemas();
        searchInput.focus();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.city = "All";
        state.savedOnly = false;
        state.query = "";
        if (searchInput) searchInput.value = "";
        if (searchClear) searchClear.hidden = true;
        renderCityPills();
        renderCinemas();
      });
    }

    grid.addEventListener("click", (e) => {
      const saveBtn = e.target.closest("[data-save-branch]");
      if (saveBtn) {
        toggleSavedBranch(saveBtn.dataset.saveBranch);
        renderCinemas();
        return;
      }

      const branchLink = e.target.closest("[data-select-branch]");
      if (branchLink) {
        setSelectedBranchId(branchLink.dataset.selectBranch);
      }
    });

    renderCityPills();
    renderCinemas();
  }

  // =========================================================================
  // PAGE 2: cinema-details.html
  // =========================================================================
  function initDetailsPage() {
    const titleEl = document.getElementById("branch-title");
    const auditoriumsGrid = document.getElementById("auditoriums-grid");
    if (!titleEl || !auditoriumsGrid) return;

    const params = new URLSearchParams(window.location.search);
    const paramId = params.get("id");
    const initialBranch = getCinemaById(paramId) || getCinemaById(getSelectedBranchId()) || CINEMAS[0];

    let activeBranch = initialBranch;
    setSelectedBranchId(activeBranch.id);

    const eyebrowEl = document.getElementById("branch-city-eyebrow");
    const addressEl = document.getElementById("branch-address-subtitle");
    const switcherEl = document.getElementById("branch-switcher");
    const showtimesLinkEl = document.getElementById("branch-showtimes-link");
    const saveBranchBtn = document.getElementById("save-branch-btn");
    const audCountEl = document.getElementById("auditorium-count");
    const infoGridEl = document.getElementById("branch-info-grid");

    function renderBranch() {
      setSelectedBranchId(activeBranch.id);

      if (eyebrowEl) {
        eyebrowEl.textContent = `Halide Cinema • ${activeBranch.city} • Branch Specifications`;
      }
      titleEl.textContent = activeBranch.name;
      if (addressEl) {
        addressEl.textContent = `${activeBranch.address} • Box Office: ${activeBranch.phone}`;
      }
      if (showtimesLinkEl) {
        showtimesLinkEl.href = `showtimes.html?cinema=${encodeURIComponent(activeBranch.id)}`;
      }

      if (switcherEl) {
        switcherEl.innerHTML =
          `<span class="filter-label">Switch Branch:</span>` +
          CINEMAS.map(
            (c) =>
              `<button type="button" class="filter-pill${c.id === activeBranch.id ? " active" : ""}" data-branch-id="${escapeHtml(c.id)}">${escapeHtml(c.city)} &mdash; ${escapeHtml(c.name.replace("Halide ", ""))}</button>`
          ).join("");
      }

      if (saveBranchBtn) {
        const isSaved = getSavedBranches().includes(activeBranch.id);
        saveBranchBtn.textContent = isSaved ? "Saved in Favorites" : "Save Branch";
        saveBranchBtn.classList.toggle("saved", isSaved);
        saveBranchBtn.setAttribute("aria-pressed", String(isSaved));
      }

      if (audCountEl) {
        audCountEl.textContent = `${activeBranch.auditoriums.length} auditoriums`;
      }

      auditoriumsGrid.innerHTML = activeBranch.auditoriums
        .map(
          (aud) => `
          <article class="spec-card">
            <div class="spec-card-header">
              <h3>${escapeHtml(aud.name)}</h3>
              <span class="city-badge">${escapeHtml(aud.format)}</span>
            </div>
            <p><strong>Capacity:</strong> ${aud.seats} seats (${aud.wheelchair} wheelchair bays)</p>
            <p><strong>Screen:</strong> ${escapeHtml(aud.screenSize)}</p>
            <p><strong>Sound System:</strong> ${escapeHtml(aud.audio)}</p>
          </article>
        `
        )
        .join("");

      if (infoGridEl) {
        infoGridEl.innerHTML = `
          <div class="info-panel">
            <h3>Box Office &amp; Projection</h3>
            <ul>
              <li><strong>Hours:</strong> ${escapeHtml(activeBranch.hours)}</li>
              <li><strong>Contact:</strong> ${escapeHtml(activeBranch.phone)}</li>
              <li><strong>Available Formats:</strong> ${escapeHtml(activeBranch.formats.join(", "))}</li>
            </ul>
          </div>
          <div class="info-panel">
            <h3>Accessibility &amp; Guest Support</h3>
            <ul>
              ${activeBranch.accessibility.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
            </ul>
          </div>
        `;
      }

      updateQuote();
    }

    if (switcherEl) {
      switcherEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-branch-id]");
        if (!btn) return;
        const found = getCinemaById(btn.dataset.branchId);
        if (!found) return;
        activeBranch = found;
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.set("id", activeBranch.id);
        window.history.replaceState({}, "", nextUrl);
        renderBranch();
      });
    }

    if (saveBranchBtn) {
      saveBranchBtn.addEventListener("click", () => {
        toggleSavedBranch(activeBranch.id);
        renderBranch();
      });
    }

    // Private Hall Inquiry Form & Live Bulk Quote Calculator
    const form = document.getElementById("private-hall-form");
    const nameInput = document.getElementById("private-name");
    const emailInput = document.getElementById("private-email");
    const guestsInput = document.getElementById("private-guests");
    const formatSelect = document.getElementById("private-format");
    const dateInput = document.getElementById("private-date");
    const notesInput = document.getElementById("private-notes");
    const quoteBox = document.getElementById("private-quote-breakdown");
    const errorBanner = document.getElementById("private-form-error-banner");
    const successCard = document.getElementById("private-success-card");
    const successSummary = document.getElementById("private-success-summary");
    const resetBtn = document.getElementById("private-reset-btn");

    const FORMAT_RATES = {
      "Standard Laser": 10.0,
      "Halide Gold": 14.0,
      "IMAX 3D": 16.0
    };

    function calculateQuote() {
      const guests = Math.max(0, parseInt(guestsInput ? guestsInput.value : "0", 10) || 0);
      const format = formatSelect ? formatSelect.value : "Standard Laser";
      const rate = FORMAT_RATES[format] || 10.0;
      const subtotal = guests * rate;

      let discountPct = 0;
      if (guests >= 100) discountPct = 20;
      else if (guests >= 60) discountPct = 15;
      else if (guests >= 30) discountPct = 10;

      const savings = subtotal * (discountPct / 100);
      const total = subtotal - savings;

      return { guests, format, rate, subtotal, discountPct, savings, total };
    }

    function updateQuote() {
      if (!quoteBox) return;
      const q = calculateQuote();
      const validRange = q.guests >= 15 && q.guests <= 150;

      quoteBox.innerHTML = `
        <div class="quote-row"><span>Selected Branch</span><strong>${escapeHtml(activeBranch.name)}</strong></div>
        <div class="quote-row"><span>Format</span><span>${escapeHtml(q.format)} (${formatMoney(q.rate)}/guest)</span></div>
        <div class="quote-row"><span>Guest Count</span><span>${q.guests} guests</span></div>
        <div class="quote-row"><span>Base Subtotal</span><span>${formatMoney(q.subtotal)}</span></div>
        <div class="quote-row"><span>Bulk Discount (${q.discountPct}%)</span><span class="quote-discount">-${formatMoney(q.savings)}</span></div>
        <div class="quote-row total"><span>Estimated Total</span><span>${validRange ? formatMoney(q.total) : "Enter 15–150 guests"}</span></div>
      `;
    }

    function setFieldError(input, errorId, message) {
      const errEl = document.getElementById(errorId);
      if (!input) return;
      if (message) {
        input.classList.add("has-error");
        if (errEl) {
          errEl.textContent = message;
          errEl.hidden = false;
        }
      } else {
        input.classList.remove("has-error");
        if (errEl) {
          errEl.textContent = "";
          errEl.hidden = true;
        }
      }
    }

    function validateField(field) {
      if (field === nameInput) {
        const val = nameInput.value.trim();
        const msg = val.length < 2 ? "Please enter your full name (at least 2 characters)." : "";
        setFieldError(nameInput, "private-name-error", msg);
        return !msg;
      }
      if (field === emailInput) {
        const val = emailInput.value.trim();
        const msg = !val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? "Please enter a valid email address." : "";
        setFieldError(emailInput, "private-email-error", msg);
        return !msg;
      }
      if (field === guestsInput) {
        const val = parseInt(guestsInput.value, 10);
        const msg = Number.isNaN(val) || val < 15 || val > 150 ? "Guest count must be between 15 and 150." : "";
        setFieldError(guestsInput, "private-guests-error", msg);
        return !msg;
      }
      if (field === dateInput) {
        const val = dateInput.value;
        const msg = !val ? "Please choose a preferred event date." : "";
        setFieldError(dateInput, "private-date-error", msg);
        return !msg;
      }
      return true;
    }

    if (form) {
      [nameInput, emailInput, guestsInput, dateInput].forEach((input) => {
        if (!input) return;
        input.addEventListener("input", () => {
          validateField(input);
          if (errorBanner) errorBanner.hidden = true;
          if (input === guestsInput) updateQuote();
        });
      });

      if (formatSelect) {
        formatSelect.addEventListener("change", updateQuote);
      }

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const valid =
          validateField(nameInput) &
          validateField(emailInput) &
          validateField(guestsInput) &
          validateField(dateInput);

        if (!valid) {
          if (errorBanner) errorBanner.hidden = false;
          return;
        }

        const q = calculateQuote();
        const ref = `PH-${Math.floor(100000 + Math.random() * 900000)}`;
        const inquiries = readStorage(INQUIRIES_KEY, []);
        inquiries.unshift({
          ref,
          branchId: activeBranch.id,
          branchName: activeBranch.name,
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          guests: q.guests,
          format: q.format,
          date: dateInput.value,
          notes: notesInput ? notesInput.value.trim() : "",
          total: q.total
        });
        writeStorage(INQUIRIES_KEY, inquiries);

        if (successSummary) {
          successSummary.textContent = `Reference ${ref}: ${q.guests} guests at ${activeBranch.name} (${q.format}) on ${dateInput.value} — Estimated ${formatMoney(q.total)}.`;
        }
        form.hidden = true;
        if (errorBanner) errorBanner.hidden = true;
        if (successCard) successCard.hidden = false;
      });
    }

    if (resetBtn && form && successCard) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        if (guestsInput) guestsInput.value = "30";
        [
          [nameInput, "private-name-error"],
          [emailInput, "private-email-error"],
          [guestsInput, "private-guests-error"],
          [dateInput, "private-date-error"]
        ].forEach(([el, errId]) => setFieldError(el, errId, ""));
        successCard.hidden = true;
        form.hidden = false;
        updateQuote();
      });
    }

    renderBranch();
  }

  // =========================================================================
  // PAGE 3: showtimes.html
  // =========================================================================
  function initShowtimesPage() {
    const grid = document.getElementById("showtimes-grid");
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    const paramCinema = params.get("cinema");
    const storedCinema = getSelectedBranchId();
    const initialCinema = getCinemaById(paramCinema) ? paramCinema : getCinemaById(storedCinema) ? storedCinema : "All";

    const branchFiltersEl = document.getElementById("showtime-branch-filters");
    const dateFiltersEl = document.getElementById("showtime-date-filters");
    const formatFiltersEl = document.getElementById("showtime-format-filters");
    const searchForm = document.getElementById("showtime-search-form");
    const searchInput = document.getElementById("showtime-search");
    const searchClear = document.getElementById("showtime-search-clear");
    const countEl = document.getElementById("showtimes-results-count");
    const emptyEl = document.getElementById("showtimes-empty");
    const resetBtn = document.getElementById("reset-showtimes-btn");
    const bookingModal = document.getElementById("booking-modal");
    const closeBookingBtn = document.getElementById("close-booking-modal");

    const state = {
      cinemaId: initialCinema,
      date: "Today",
      format: "All",
      query: "",
      cardSelectedTime: {},
      booking: null
    };

    if (state.cinemaId !== "All") {
      setSelectedBranchId(state.cinemaId);
    }

    const formats = ["All", "IMAX", "Dolby Atmos", "Halide Gold", "2D Laser"];

    function renderFilterPills() {
      if (branchFiltersEl) {
        branchFiltersEl.innerHTML =
          `<span class="filter-label">Branch:</span>` +
          `<button type="button" class="filter-pill${state.cinemaId === "All" ? " active" : ""}" data-branch="All">All Branches</button>` +
          CINEMAS.map(
            (c) =>
              `<button type="button" class="filter-pill${state.cinemaId === c.id ? " active" : ""}" data-branch="${escapeHtml(c.id)}">${escapeHtml(c.name)}</button>`
          ).join("");
      }

      if (dateFiltersEl) {
        dateFiltersEl.innerHTML =
          `<span class="filter-label">Date:</span>` +
          DATES.map(
            (d) =>
              `<button type="button" class="filter-pill${state.date === d ? " active" : ""}" data-date="${escapeHtml(d)}">${escapeHtml(d)}</button>`
          ).join("");
      }

      if (formatFiltersEl) {
        formatFiltersEl.innerHTML =
          `<span class="filter-label">Format:</span>` +
          formats
            .map(
              (f) =>
                `<button type="button" class="filter-pill${state.format === f ? " active" : ""}" data-format="${escapeHtml(f)}">${escapeHtml(f)}</button>`
            )
            .join("");
      }
    }

    function renderScreenings() {
      const q = state.query.trim().toLowerCase();
      const filtered = SCREENINGS.filter((s) => {
        const cinema = getCinemaById(s.cinemaId);
        const matchesBranch = state.cinemaId === "All" || s.cinemaId === state.cinemaId;
        const matchesFormat = state.format === "All" || s.format === state.format;
        const matchesQuery =
          !q ||
          s.title.toLowerCase().includes(q) ||
          s.genre.toLowerCase().includes(q) ||
          s.format.toLowerCase().includes(q) ||
          (cinema && (cinema.name.toLowerCase().includes(q) || cinema.city.toLowerCase().includes(q)));
        return matchesBranch && matchesFormat && matchesQuery;
      });

      if (countEl) {
        countEl.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "screening" : "screenings"} • ${state.date}`;
      }

      if (filtered.length === 0) {
        grid.innerHTML = "";
        if (emptyEl) emptyEl.hidden = false;
        return;
      }

      if (emptyEl) emptyEl.hidden = true;

      grid.innerHTML = filtered
        .map((scr) => {
          const cinema = getCinemaById(scr.cinemaId);
          const activeTime = state.cardSelectedTime[scr.id] || scr.showtimes[0].time;
          const timesHtml = scr.showtimes
            .map((slot) => {
              const isSelected = slot.time === activeTime;
              return `<button type="button" class="time-pill${isSelected ? " selected" : ""}" data-screening-id="${escapeHtml(scr.id)}" data-time="${escapeHtml(slot.time)}" aria-pressed="${isSelected}">${escapeHtml(slot.time)}</button>`;
            })
            .join("");

          return `
            <article class="movie-card">
              <div class="poster-wrap">
                <img src="${escapeHtml(scr.poster)}" alt="${escapeHtml(scr.title)} poster" class="poster-img" />
                <span class="poster-badge">${escapeHtml(scr.rating)} &bull; ${escapeHtml(scr.format)}</span>
              </div>
              <div class="card-body">
                <span class="showtime-cinema-badge">${escapeHtml(cinema ? cinema.name : "")} (${escapeHtml(cinema ? cinema.city : "")})</span>
                <div class="card-meta-row">
                  <span>${escapeHtml(scr.genre)} &bull; ${escapeHtml(scr.duration)}</span>
                  <span class="card-price">${formatMoney(scr.price)}</span>
                </div>
                <h3 class="card-title">${escapeHtml(scr.title)}</h3>
                <p class="card-desc">${escapeHtml(scr.description)}</p>
                <div class="showtime-label">Showtimes (${escapeHtml(state.date)}):</div>
                <div class="showtime-list">${timesHtml}</div>
                <button type="button" class="btn-primary card-cta" data-book-screening="${escapeHtml(scr.id)}">
                  Book Tickets &rarr;
                </button>
              </div>
            </article>
          `;
        })
        .join("");
    }

    function getTakenSeats(screening, date, time) {
      const taken = new Set(screening.occupiedSeats);
      const cinema = getCinemaById(screening.cinemaId);
      const branchPrefix = cinema ? cinema.name : "";
      getBookings().forEach((b) => {
        if (
          b.movieId === screening.movieId &&
          b.date === date &&
          b.time === time &&
          (!branchPrefix || String(b.screen || "").includes(branchPrefix) || !String(b.screen || "").includes("Halide "))
        ) {
          (b.seats || []).forEach((s) => taken.add(s));
        }
      });
      return taken;
    }

    function openBookingModal(screeningId) {
      const screening = SCREENINGS.find((s) => s.id === screeningId);
      if (!screening || !bookingModal) return;

      state.booking = {
        screeningId: screening.id,
        date: state.date,
        time: state.cardSelectedTime[screening.id] || screening.showtimes[0].time,
        selectedSeats: [],
        name: "",
        email: "",
        promoInput: "",
        promoApplied: false,
        promoMessage: "",
        errors: {},
        confirmed: null
      };

      renderBookingModal();
      bookingModal.hidden = false;
    }

    function renderBookingModal() {
      const body = document.getElementById("booking-modal-body");
      const titleEl = document.getElementById("booking-modal-title");
      if (!body || !state.booking) return;

      const screening = SCREENINGS.find((s) => s.id === state.booking.screeningId);
      if (!screening) return;
      const cinema = getCinemaById(screening.cinemaId);

      if (state.booking.confirmed) {
        const c = state.booking.confirmed;
        if (titleEl) titleEl.textContent = "Booking Confirmed";
        body.innerHTML = `
          <div class="confirm-card">
            <div class="confirm-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h4 class="confirm-title">Tickets Confirmed!</h4>
            <p class="confirm-ref">Booking Reference: <strong>${escapeHtml(c.ref)}</strong></p>

            <div class="receipt-box">
              <div class="receipt-row"><span>Movie</span><span>${escapeHtml(c.movieTitle)}</span></div>
              <div class="receipt-row"><span>Date &amp; Time</span><span>${escapeHtml(c.date)} &bull; ${escapeHtml(c.time)}</span></div>
              <div class="receipt-row"><span>Cinema &amp; Screen</span><span>${escapeHtml(c.screen)}</span></div>
              <div class="receipt-row"><span>Seats (${c.seats.length})</span><span>${escapeHtml(c.seats.join(", "))}</span></div>
              <div class="receipt-row"><span>Guest</span><span>${escapeHtml(c.name)}</span></div>
              <div class="receipt-row"><span>Total Paid</span><span>${formatMoney(c.total)}</span></div>
            </div>

            <div class="confirm-actions">
              <button type="button" class="btn-secondary" id="modal-view-bookings">View My Bookings</button>
              <button type="button" class="btn-primary" id="modal-done-btn">Done</button>
            </div>
          </div>
        `;

        document.getElementById("modal-done-btn").addEventListener("click", () => {
          bookingModal.hidden = true;
        });
        document.getElementById("modal-view-bookings").addEventListener("click", () => {
          bookingModal.hidden = true;
          openMyBookingsModal();
        });
        return;
      }

      if (titleEl) titleEl.textContent = `Book Tickets — ${screening.title}`;

      const slotObj = screening.showtimes.find((s) => s.time === state.booking.time) || screening.showtimes[0];
      const takenSeats = getTakenSeats(screening, state.booking.date, state.booking.time);
      const rows = ["A", "B", "C", "D", "E"];

      const datesHtml = DATES.map((d) => {
        const sel = d === state.booking.date;
        return `<button type="button" class="option-btn${sel ? " selected" : ""}" data-modal-date="${escapeHtml(d)}">${escapeHtml(d)}</button>`;
      }).join("");

      const timesHtml = screening.showtimes
        .map((s) => {
          const sel = s.time === state.booking.time;
          return `<button type="button" class="option-btn${sel ? " selected" : ""}" data-modal-time="${escapeHtml(s.time)}">${escapeHtml(s.time)} &bull; ${escapeHtml(s.screen)}</button>`;
        })
        .join("");

      const seatsHtml = rows
        .map((row) => {
          let cells = `<span class="row-label">${row}</span>`;
          for (let num = 1; num <= 8; num += 1) {
            if (num === 5) cells += `<span class="seat-aisle" aria-hidden="true"></span>`;
            const seatId = `${row}${num}`;
            const isTaken = takenSeats.has(seatId);
            const isSelected = state.booking.selectedSeats.includes(seatId);
            cells += `<button type="button" class="seat-btn${isSelected ? " selected" : ""}" data-seat="${seatId}" ${isTaken ? "disabled" : ""} aria-label="Seat ${seatId}${isTaken ? " unavailable" : isSelected ? " selected" : ""}">${num}</button>`;
          }
          return `<div class="seat-row">${cells}</div>`;
        })
        .join("");

      const seatCount = state.booking.selectedSeats.length;
      const subtotal = seatCount * screening.price;
      const discount = state.booking.promoApplied ? subtotal * 0.15 : 0;
      const finalTotal = subtotal - discount;
      const sortedSeats = [...state.booking.selectedSeats].sort();

      body.innerHTML = `
        <div class="booking-steps" aria-label="Booking progress">
          <span class="step-badge active">1. Showtime</span>
          <span class="step-badge ${seatCount > 0 ? "active" : ""}">2. Seats</span>
          <span class="step-badge ${seatCount > 0 ? "active" : ""}">3. Confirm</span>
        </div>

        <div class="booking-movie-bar">
          <img src="${escapeHtml(screening.poster)}" alt="" class="booking-thumb" />
          <div>
            <h4 class="booking-movie-name">${escapeHtml(screening.title)}</h4>
            <div class="booking-movie-meta">${escapeHtml(cinema ? cinema.name : "")} &bull; ${escapeHtml(screening.format)} &bull; ${formatMoney(screening.price)} per ticket</div>
          </div>
        </div>

        <div class="booking-block">
          <span class="booking-block-label">Select Date</span>
          <div class="option-grid">${datesHtml}</div>
        </div>

        <div class="booking-block">
          <span class="booking-block-label">Select Showtime</span>
          <div class="option-grid">${timesHtml}</div>
        </div>

        <div class="booking-block">
          <span class="booking-block-label">Select Seats (${escapeHtml(slotObj.screen)})</span>
          <div class="screen-bar">SCREEN</div>
          <div class="seat-map">${seatsHtml}</div>
          <div class="seat-legend">
            <span class="legend-item"><span class="legend-box"></span> Available</span>
            <span class="legend-item"><span class="legend-box selected"></span> Selected</span>
            <span class="legend-item"><span class="legend-box occupied"></span> Occupied</span>
          </div>
        </div>

        <div class="booking-summary-bar">
          <span>${seatCount > 0 ? `Seats: <strong>${escapeHtml(sortedSeats.join(", "))}</strong> (${seatCount} &times; ${formatMoney(screening.price)}${state.booking.promoApplied ? " &bull; 15% HALIDE15 off" : ""})` : "Tap any available seat above to select it."}</span>
          <strong>${formatMoney(finalTotal)}</strong>
        </div>

        <form id="confirm-booking-form" novalidate>
          <div class="promo-row">
            <div class="field-group">
              <label class="field-label" for="promo-code">Promo Code (Try HALIDE15)</label>
              <input type="text" id="promo-code" class="field-input" placeholder="e.g. HALIDE15" value="${escapeHtml(state.booking.promoInput)}" />
              ${state.booking.promoMessage ? `<span class="promo-feedback ${state.booking.promoApplied ? "success" : "error"}">${escapeHtml(state.booking.promoMessage)}</span>` : ""}
            </div>
            <button type="button" class="btn-secondary promo-apply-btn" id="apply-promo-btn">Apply Code</button>
          </div>

          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="guest-name">Full Name</label>
              <input type="text" id="guest-name" class="field-input${state.booking.errors.name ? " has-error" : ""}" placeholder="e.g. Ayesha Khan" value="${escapeHtml(state.booking.name)}" required />
              ${state.booking.errors.name ? `<span class="field-error">${escapeHtml(state.booking.errors.name)}</span>` : ""}
            </div>
            <div class="field-group">
              <label class="field-label" for="guest-email">Email for E-Ticket</label>
              <input type="email" id="guest-email" class="field-input${state.booking.errors.email ? " has-error" : ""}" placeholder="ayesha@example.com" value="${escapeHtml(state.booking.email)}" required />
              ${state.booking.errors.email ? `<span class="field-error">${escapeHtml(state.booking.errors.email)}</span>` : ""}
            </div>
          </div>

          ${state.booking.errors.seats ? `<p class="field-error" style="margin-bottom: 10px;">${escapeHtml(state.booking.errors.seats)}</p>` : ""}

          <button type="submit" class="btn-primary" style="width: 100%; margin-top: 6px;">
            Confirm Booking (${formatMoney(finalTotal)})
          </button>
        </form>
      `;

      body.querySelectorAll("[data-modal-date]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.booking.date = btn.dataset.modalDate;
          state.booking.selectedSeats = [];
          renderBookingModal();
        });
      });

      body.querySelectorAll("[data-modal-time]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.booking.time = btn.dataset.modalTime;
          state.booking.selectedSeats = [];
          renderBookingModal();
        });
      });

      body.querySelectorAll("[data-seat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const seatId = btn.dataset.seat;
          const idx = state.booking.selectedSeats.indexOf(seatId);
          if (idx === -1) state.booking.selectedSeats.push(seatId);
          else state.booking.selectedSeats.splice(idx, 1);
          delete state.booking.errors.seats;
          renderBookingModal();
        });
      });

      const promoInputEl = document.getElementById("promo-code");
      const applyPromoBtn = document.getElementById("apply-promo-btn");
      if (promoInputEl) {
        promoInputEl.addEventListener("input", () => {
          state.booking.promoInput = promoInputEl.value;
        });
      }
      if (applyPromoBtn) {
        applyPromoBtn.addEventListener("click", () => {
          const code = state.booking.promoInput.trim().toUpperCase();
          if (code === "HALIDE15") {
            state.booking.promoApplied = true;
            state.booking.promoMessage = "HALIDE15 applied — 15% discount active.";
          } else if (!code) {
            state.booking.promoApplied = false;
            state.booking.promoMessage = "Enter a promo code first (e.g. HALIDE15).";
          } else {
            state.booking.promoApplied = false;
            state.booking.promoMessage = "Invalid promo code. Try HALIDE15 for 15% off.";
          }
          renderBookingModal();
        });
      }

      const nameEl = document.getElementById("guest-name");
      const emailEl = document.getElementById("guest-email");
      if (nameEl) {
        nameEl.addEventListener("input", () => {
          state.booking.name = nameEl.value;
          delete state.booking.errors.name;
        });
      }
      if (emailEl) {
        emailEl.addEventListener("input", () => {
          state.booking.email = emailEl.value;
          delete state.booking.errors.email;
        });
      }

      const form = document.getElementById("confirm-booking-form");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const errors = {};
          if (state.booking.selectedSeats.length === 0) {
            errors.seats = "Please select at least 1 seat from the map above.";
          }
          if (!state.booking.name.trim()) {
            errors.name = "Please enter your full name.";
          }
          if (!state.booking.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.booking.email.trim())) {
            errors.email = "Please enter a valid email address.";
          }

          if (Object.keys(errors).length > 0) {
            state.booking.errors = errors;
            renderBookingModal();
            return;
          }

          const ref = `HC-${Math.floor(100000 + Math.random() * 900000)}`;
          const confirmed = {
            ref,
            movieId: screening.movieId,
            movieTitle: screening.title,
            date: state.booking.date,
            time: state.booking.time,
            screen: `${cinema ? cinema.name : "Halide Cinema"} • ${slotObj.screen}`,
            seats: [...state.booking.selectedSeats].sort(),
            name: state.booking.name.trim(),
            email: state.booking.email.trim(),
            total: finalTotal
          };

          const existing = getBookings();
          existing.unshift(confirmed);
          saveBookings(existing);

          state.booking.confirmed = confirmed;
          renderBookingModal();
        });
      }
    }

    if (branchFiltersEl) {
      branchFiltersEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-branch]");
        if (!btn) return;
        state.cinemaId = btn.dataset.branch;
        if (state.cinemaId !== "All") setSelectedBranchId(state.cinemaId);
        renderFilterPills();
        renderScreenings();
      });
    }

    if (dateFiltersEl) {
      dateFiltersEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-date]");
        if (!btn) return;
        state.date = btn.dataset.date;
        renderFilterPills();
        renderScreenings();
      });
    }

    if (formatFiltersEl) {
      formatFiltersEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-format]");
        if (!btn) return;
        state.format = btn.dataset.format;
        renderFilterPills();
        renderScreenings();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.query = searchInput.value;
        if (searchClear) searchClear.hidden = searchInput.value.length === 0;
        renderScreenings();
      });
    }

    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (searchInput) state.query = searchInput.value;
        renderScreenings();
      });
    }

    if (searchClear && searchInput) {
      searchClear.addEventListener("click", () => {
        searchInput.value = "";
        state.query = "";
        searchClear.hidden = true;
        renderScreenings();
        searchInput.focus();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.cinemaId = "All";
        state.date = "Today";
        state.format = "All";
        state.query = "";
        if (searchInput) searchInput.value = "";
        if (searchClear) searchClear.hidden = true;
        renderFilterPills();
        renderScreenings();
      });
    }

    grid.addEventListener("click", (e) => {
      const timeBtn = e.target.closest("[data-screening-id]");
      if (timeBtn) {
        state.cardSelectedTime[timeBtn.dataset.screeningId] = timeBtn.dataset.time;
        renderScreenings();
        return;
      }

      const bookBtn = e.target.closest("[data-book-screening]");
      if (bookBtn) {
        openBookingModal(bookBtn.dataset.bookScreening);
      }
    });

    if (closeBookingBtn && bookingModal) {
      closeBookingBtn.addEventListener("click", () => {
        bookingModal.hidden = true;
      });
    }
    if (bookingModal) {
      bookingModal.addEventListener("click", (e) => {
        if (e.target === bookingModal) bookingModal.hidden = true;
      });
    }

    renderFilterPills();
    renderScreenings();
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateBookingsBadge();
    initSharedShell();
    initCinemasPage();
    initDetailsPage();
    initShowtimesPage();
  });
})();
