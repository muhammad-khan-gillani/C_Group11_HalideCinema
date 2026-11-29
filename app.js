(() => {
  "use strict";

  const MOVIES = [
    {
      id: "solaris-nine",
      title: "Solaris Nine",
      genre: "Sci-Fi",
      duration: "2h 28m",
      rating: "PG-13",
      format: "IMAX",
      price: 15.0,
      poster: "assets/posters/solaris-nine.svg",
      description: "An orbital research crew decodes an unexpected signal from deep space.",
      showtimes: [
        { time: "2:00 PM", screen: "Screen 1 (IMAX)" },
        { time: "5:30 PM", screen: "Screen 1 (IMAX)" },
        { time: "9:00 PM", screen: "Screen 1 (IMAX)" }
      ],
      occupiedSeats: ["B4", "B5", "C3", "C4", "D5"]
    },
    {
      id: "glass-archive",
      title: "The Glass Archive",
      genre: "Thriller",
      duration: "1h 54m",
      rating: "PG-13",
      format: "2D Laser",
      price: 12.5,
      poster: "assets/posters/glass-archive.svg",
      description: "A museum restorer uncovers a hidden ledger inside a century-old vault.",
      showtimes: [
        { time: "1:15 PM", screen: "Screen 2 (2D)" },
        { time: "4:15 PM", screen: "Screen 2 (2D)" },
        { time: "7:45 PM", screen: "Screen 2 (2D)" }
      ],
      occupiedSeats: ["A2", "C4", "C5", "D4"]
    },
    {
      id: "paper-horizon",
      title: "Paper Horizon",
      genre: "Drama",
      duration: "2h 06m",
      rating: "PG",
      format: "Dolby Atmos",
      price: 13.0,
      poster: "assets/posters/paper-horizon.svg",
      description: "Two estranged siblings reunite along a coastal railway to reopen a family press.",
      showtimes: [
        { time: "12:45 PM", screen: "Screen 3 (Atmos)" },
        { time: "3:45 PM", screen: "Screen 3 (Atmos)" },
        { time: "7:00 PM", screen: "Screen 3 (Atmos)" }
      ],
      occupiedSeats: ["B3", "B6", "D3", "D6"]
    },
    {
      id: "midnight-express",
      title: "Midnight Express",
      genre: "Action",
      duration: "2h 12m",
      rating: "PG-13",
      format: "IMAX",
      price: 15.0,
      poster: "assets/posters/midnight-express.svg",
      description: "A night-shift courier races across the city before the final ferry departs.",
      showtimes: [
        { time: "3:00 PM", screen: "Screen 1 (IMAX)" },
        { time: "6:15 PM", screen: "Screen 4 (2D)" },
        { time: "9:30 PM", screen: "Screen 1 (IMAX)" }
      ],
      occupiedSeats: ["C2", "C3", "C6", "C7", "E4", "E5"]
    },
    {
      id: "kite-over-kyoto",
      title: "Kite Over Kyoto",
      genre: "Animation",
      duration: "1h 42m",
      rating: "G",
      format: "2D Laser",
      price: 11.0,
      poster: "assets/posters/kite-over-kyoto.svg",
      description: "A young papermaker builds a wind-powered glider for the autumn festival.",
      showtimes: [
        { time: "11:30 AM", screen: "Screen 2 (2D)" },
        { time: "2:15 PM", screen: "Screen 3 (2D)" },
        { time: "5:00 PM", screen: "Screen 2 (2D)" }
      ],
      occupiedSeats: ["B4", "C4", "C5"]
    },
    {
      id: "silent-signal",
      title: "Silent Signal",
      genre: "Thriller",
      duration: "1h 58m",
      rating: "R",
      format: "Dolby Atmos",
      price: 13.5,
      poster: "assets/posters/silent-signal.svg",
      description: "An audio archivist isolates a faint broadcast that shouldn't exist on tape.",
      showtimes: [
        { time: "4:30 PM", screen: "Screen 4 (Atmos)" },
        { time: "7:30 PM", screen: "Screen 4 (Atmos)" },
        { time: "10:15 PM", screen: "Screen 4 (Atmos)" }
      ],
      occupiedSeats: ["B2", "D4", "D5"]
    }
  ];

  const DATES = ["Today", "Tomorrow", "Sat, Nov 29", "Sun, Nov 30"];
  const STORAGE_KEY = "halide_cinema_bookings_v1";
  const USERS_KEY = "halide_cinema_users_v1";
  const SESSION_KEY = "halide_cinema_session_v1";
  const REMEMBER_KEY = "halide_cinema_remember_v1";

  const DEFAULT_BOOKINGS = [
    {
      ref: "HLD-4092",
      movieId: "inception",
      movieTitle: "Inception",
      poster: "assets/posters/inception.svg",
      date: "Today",
      time: "7:00 PM",
      screen: "Screen 1 (IMAX)",
      seats: ["A1", "A2"],
      name: "Guest User",
      email: "guest@halidecinema.com",
      total: 30.0
    }
  ];

  const DEFAULT_USERS = [
    {
      fullName: "Guest User",
      email: "guest@halidecinema.com",
      password: "cinema123"
    }
  ];

  const state = {
    searchQuery: "",
    selectedDate: "Today",
    selectedGenre: "All",
    cardSelectedTime: {},
    booking: null
  };

  function getBookings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_BOOKINGS));
        return [...DEFAULT_BOOKINGS];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [...DEFAULT_BOOKINGS];
    }
  }

  function saveBookings(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
    updateBookingsBadge();
  }

  function updateBookingsBadge() {
    const badge = document.getElementById("bookings-count");
    if (badge) {
      badge.textContent = String(getBookings().length);
    }
  }

  function formatMoney(amount) {
    return `$${amount.toFixed(2)}`;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // Mobile Menu & Header Search
  function initNavigation() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const mobileNav = document.getElementById("mobile-nav");
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });
    }

    const headerSearchBtn = document.getElementById("header-search-btn");
    const searchInput = document.getElementById("movie-search");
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
        const detailsModal = document.getElementById("booking-details-modal");
        if (bookingModal && !bookingModal.hidden) bookingModal.hidden = true;
        if (myBookingsModal && !myBookingsModal.hidden) myBookingsModal.hidden = true;
        if (detailsModal && !detailsModal.hidden) detailsModal.hidden = true;
      }
    });
  }

  // Home Page: Movie Grid & Search / Filters
  function getFilteredMovies() {
    const q = state.searchQuery.trim().toLowerCase();
    return MOVIES.filter((movie) => {
      const matchesGenre = state.selectedGenre === "All" || movie.genre === state.selectedGenre;
      const matchesQuery =
        !q ||
        movie.title.toLowerCase().includes(q) ||
        movie.genre.toLowerCase().includes(q) ||
        movie.format.toLowerCase().includes(q) ||
        movie.description.toLowerCase().includes(q);
      return matchesGenre && matchesQuery;
    });
  }

  function renderMovieGrid() {
    const grid = document.getElementById("movie-grid");
    const emptyState = document.getElementById("empty-state");
    const countEl = document.getElementById("results-count");
    if (!grid) return;

    const filtered = getFilteredMovies();
    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "film" : "films"} • ${state.selectedDate}`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = "";
      if (emptyState) emptyState.hidden = false;
      return;
    }

    if (emptyState) emptyState.hidden = true;

    grid.innerHTML = filtered
      .map((movie) => {
        const activeTime = state.cardSelectedTime[movie.id] || movie.showtimes[0].time;
        const timesHtml = movie.showtimes
          .map((slot) => {
            const isSelected = slot.time === activeTime;
            return `<button type="button" class="time-pill${isSelected ? " selected" : ""}" data-movie-id="${movie.id}" data-time="${escapeHtml(slot.time)}" aria-pressed="${isSelected}">${escapeHtml(slot.time)}</button>`;
          })
          .join("");

        return `
          <article class="movie-card">
            <div class="poster-wrap">
              <img src="${movie.poster}" alt="${escapeHtml(movie.title)} poster" class="poster-img" />
              <span class="poster-badge">${escapeHtml(movie.rating)} &bull; ${escapeHtml(movie.format)}</span>
            </div>
            <div class="card-body">
              <div class="card-meta-row">
                <span>${escapeHtml(movie.genre)} &bull; ${escapeHtml(movie.duration)}</span>
                <span class="card-price">${formatMoney(movie.price)}</span>
              </div>
              <h3 class="card-title">${escapeHtml(movie.title)}</h3>
              <p class="card-desc">${escapeHtml(movie.description)}</p>
              <div class="showtime-label">Showtimes (${escapeHtml(state.selectedDate)}):</div>
              <div class="showtime-list">${timesHtml}</div>
              <button type="button" class="btn-primary card-cta" data-book-movie="${movie.id}">
                Book Tickets &rarr;
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function initHomeFilters() {
    const grid = document.getElementById("movie-grid");
    if (!grid) return;

    const searchForm = document.getElementById("search-form");
    const searchInput = document.getElementById("movie-search");
    const searchClear = document.getElementById("search-clear");
    const dateFilters = document.getElementById("date-filters");
    const genreFilters = document.getElementById("genre-filters");
    const resetBtn = document.getElementById("reset-filters-btn");

    const syncSearchClear = () => {
      if (searchClear && searchInput) {
        searchClear.hidden = searchInput.value.length === 0;
      }
    };

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.searchQuery = searchInput.value;
        syncSearchClear();
        renderMovieGrid();
      });
    }

    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (searchInput) state.searchQuery = searchInput.value;
        renderMovieGrid();
        grid.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }

    if (searchClear && searchInput) {
      searchClear.addEventListener("click", () => {
        searchInput.value = "";
        state.searchQuery = "";
        syncSearchClear();
        renderMovieGrid();
        searchInput.focus();
      });
    }

    if (dateFilters) {
      dateFilters.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-date]");
        if (!btn) return;
        state.selectedDate = btn.dataset.date;
        dateFilters.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        renderMovieGrid();
      });
    }

    if (genreFilters) {
      genreFilters.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-genre]");
        if (!btn) return;
        state.selectedGenre = btn.dataset.genre;
        genreFilters.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        renderMovieGrid();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.searchQuery = "";
        state.selectedGenre = "All";
        if (searchInput) searchInput.value = "";
        syncSearchClear();
        if (genreFilters) {
          genreFilters.querySelectorAll(".filter-pill").forEach((p) => {
            p.classList.toggle("active", p.dataset.genre === "All");
          });
        }
        renderMovieGrid();
      });
    }

    grid.addEventListener("click", (e) => {
      const timeBtn = e.target.closest("[data-time]");
      if (timeBtn) {
        const movieId = timeBtn.dataset.movieId;
        state.cardSelectedTime[movieId] = timeBtn.dataset.time;
        renderMovieGrid();
        return;
      }

      const bookBtn = e.target.closest("[data-book-movie]");
      if (bookBtn) {
        const movieId = bookBtn.dataset.bookMovie;
        const movie = MOVIES.find((m) => m.id === movieId);
        if (!movie) return;
        const selectedTime = state.cardSelectedTime[movieId] || movie.showtimes[0].time;
        const params = new URLSearchParams({
          movie: movieId,
          date: state.selectedDate,
          time: selectedTime
        });
        window.location.href = `seat-selection.html?${params.toString()}`;
      }
    });

    const closeBookingBtn = document.getElementById("close-booking-modal");
    const bookingModal = document.getElementById("booking-modal");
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

    renderMovieGrid();
  }

  // Booking Modal Flow
  function getTakenSeatsForShow(movie, date, time) {
    const taken = new Set(movie.occupiedSeats);
    getBookings().forEach((b) => {
      if (b.movieId === movie.id && b.date === date && b.time === time) {
        b.seats.forEach((s) => taken.add(s));
      }
    });
    return taken;
  }

  function openBookingModal(movieId) {
    const movie = MOVIES.find((m) => m.id === movieId);
    const modal = document.getElementById("booking-modal");
    if (!movie || !modal) return;

    const initialTime = state.cardSelectedTime[movie.id] || movie.showtimes[0].time;
    state.booking = {
      movieId: movie.id,
      date: state.selectedDate,
      time: initialTime,
      selectedSeats: [],
      name: "",
      email: "",
      errors: {},
      confirmed: null
    };

    renderBookingModal();
    modal.hidden = false;
  }

  function renderBookingModal() {
    const body = document.getElementById("booking-modal-body");
    const titleEl = document.getElementById("booking-modal-title");
    if (!body || !state.booking) return;

    const movie = MOVIES.find((m) => m.id === state.booking.movieId);
    if (!movie) return;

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
            <div class="receipt-row"><span>Screen</span><span>${escapeHtml(c.screen)}</span></div>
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
        document.getElementById("booking-modal").hidden = true;
      });
      document.getElementById("modal-view-bookings").addEventListener("click", () => {
        document.getElementById("booking-modal").hidden = true;
        openMyBookingsModal();
      });
      return;
    }

    if (titleEl) titleEl.textContent = `Book Tickets — ${movie.title}`;

    const slotObj = movie.showtimes.find((s) => s.time === state.booking.time) || movie.showtimes[0];
    const takenSeats = getTakenSeatsForShow(movie, state.booking.date, state.booking.time);
    const rows = ["A", "B", "C", "D", "E"];

    const datesHtml = DATES.map((d) => {
      const sel = d === state.booking.date;
      return `<button type="button" class="option-btn${sel ? " selected" : ""}" data-modal-date="${escapeHtml(d)}">${escapeHtml(d)}</button>`;
    }).join("");

    const timesHtml = movie.showtimes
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
    const total = seatCount * movie.price;
    const sortedSeats = [...state.booking.selectedSeats].sort();

    body.innerHTML = `
      <div class="booking-steps" aria-label="Booking progress">
        <span class="step-badge active">1. Showtime</span>
        <span class="step-badge ${seatCount > 0 ? "active" : ""}">2. Seats</span>
        <span class="step-badge ${seatCount > 0 ? "active" : ""}">3. Confirm</span>
      </div>

      <div class="booking-movie-bar">
        <img src="${movie.poster}" alt="" class="booking-thumb" />
        <div>
          <h4 class="booking-movie-name">${escapeHtml(movie.title)}</h4>
          <div class="booking-movie-meta">${escapeHtml(movie.rating)} &bull; ${escapeHtml(movie.duration)} &bull; ${formatMoney(movie.price)} per ticket</div>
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
        <span>${seatCount > 0 ? `Seats: <strong>${escapeHtml(sortedSeats.join(", "))}</strong> (${seatCount} &times; ${formatMoney(movie.price)})` : "Tap any available seat above to select it."}</span>
        <strong>${formatMoney(total)}</strong>
      </div>

      <form id="confirm-booking-form" novalidate>
        <div class="form-grid-2">
          <div class="field-group">
            <label class="field-label" for="guest-name">Full Name</label>
            <input type="text" id="guest-name" class="field-input${state.booking.errors.name ? " has-error" : ""}" placeholder="e.g. Ayesha Khan" value="${escapeHtml(state.booking.name)}" required />
            ${state.booking.errors.name ? `<span class="field-error">${escapeHtml(state.booking.errors.name)}</span>` : ""}
          </div>
          <div class="field-group">
            <label class="field-label" for="guest-email">Email for Ticket</label>
            <input type="email" id="guest-email" class="field-input${state.booking.errors.email ? " has-error" : ""}" placeholder="you@example.com" value="${escapeHtml(state.booking.email)}" required />
            ${state.booking.errors.email ? `<span class="field-error">${escapeHtml(state.booking.errors.email)}</span>` : ""}
          </div>
        </div>

        <button type="submit" class="btn-primary" style="width: 100%;" ${seatCount === 0 ? "disabled" : ""}>
          ${seatCount === 0 ? "Select at least 1 seat to continue" : `Confirm Booking &mdash; ${formatMoney(total)}`}
        </button>
      </form>
    `;

    attachBookingModalListeners(movie, slotObj);
  }

  function attachBookingModalListeners(movie, slotObj) {
    const body = document.getElementById("booking-modal-body");
    if (!body) return;

    const nameInput = document.getElementById("guest-name");
    const emailInput = document.getElementById("guest-email");

    if (nameInput) {
      nameInput.addEventListener("input", () => {
        state.booking.name = nameInput.value;
        if (state.booking.errors.name) {
          delete state.booking.errors.name;
          nameInput.classList.remove("has-error");
          const err = nameInput.parentElement.querySelector(".field-error");
          if (err) err.remove();
        }
      });
    }

    if (emailInput) {
      emailInput.addEventListener("input", () => {
        state.booking.email = emailInput.value;
        if (state.booking.errors.email) {
          delete state.booking.errors.email;
          emailInput.classList.remove("has-error");
          const err = emailInput.parentElement.querySelector(".field-error");
          if (err) err.remove();
        }
      });
    }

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
        const seat = btn.dataset.seat;
        const idx = state.booking.selectedSeats.indexOf(seat);
        if (idx >= 0) {
          state.booking.selectedSeats.splice(idx, 1);
        } else {
          state.booking.selectedSeats.push(seat);
        }
        renderBookingModal();
      });
    });

    const form = document.getElementById("confirm-booking-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = (state.booking.name || "").trim();
        const email = (state.booking.email || "").trim();
        const errors = {};

        if (!name) errors.name = "Please enter your name.";
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errors.email = "Please enter a valid email address.";
        }

        if (Object.keys(errors).length > 0) {
          state.booking.errors = errors;
          renderBookingModal();
          return;
        }

        const seats = [...state.booking.selectedSeats].sort();
        const total = seats.length * movie.price;
        const ref = `HLD-${Math.floor(1000 + Math.random() * 9000)}`;

        const confirmed = {
          ref,
          movieId: movie.id,
          movieTitle: movie.title,
          poster: movie.poster,
          date: state.booking.date,
          time: state.booking.time,
          screen: slotObj.screen,
          seats,
          name,
          email,
          total
        };

        const bookings = getBookings();
        bookings.unshift(confirmed);
        saveBookings(bookings);

        state.booking.confirmed = confirmed;
        renderBookingModal();
      });
    }
  }

  // My Bookings Modal
  function openMyBookingsModal() {
    const modal = document.getElementById("my-bookings-modal");
    const body = document.getElementById("my-bookings-body");
    if (!modal || !body) return;

    const bookings = getBookings();
    if (bookings.length === 0) {
      body.innerHTML = `
        <div class="empty-state" style="padding: 28px 16px;">
          <h3>No bookings yet</h3>
          <p>Select any movie on the Home page and click &ldquo;Book Tickets&rdquo; to reserve seats.</p>
          <button type="button" class="btn-primary" id="close-empty-bookings">Browse Movies</button>
        </div>
      `;
      document.getElementById("close-empty-bookings").addEventListener("click", () => {
        modal.hidden = true;
      });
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
                <p>Seats: <strong>${escapeHtml(b.seats.join(", "))}</strong> &bull; Total: <strong>${formatMoney(b.total)}</strong></p>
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

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function setFieldError(input, errorId, msg) {
    const errEl = document.getElementById(errorId);
    if (msg) {
      input.classList.add("has-error");
      if (errEl) {
        errEl.textContent = msg;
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

  function getUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      if (raw === null) {
        localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
        return [...DEFAULT_USERS];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...DEFAULT_USERS];
    } catch {
      return [...DEFAULT_USERS];
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSession(user, remember) {
    const payload = JSON.stringify({ fullName: user.fullName, email: user.email });
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      if (remember) {
        localStorage.setItem(SESSION_KEY, payload);
        localStorage.setItem(REMEMBER_KEY, user.email);
      } else {
        sessionStorage.setItem(SESSION_KEY, payload);
        localStorage.removeItem(REMEMBER_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  // Account Login (4-state vertical prototype: Empty -> Filled -> Error -> Success)
  function initLoginPage() {
    const form = document.getElementById("login-form");
    const formView = document.getElementById("login-form-view");
    const successView = document.getElementById("login-success-view");
    if (!form || !formView || !successView) return;

    const emailEl = document.getElementById("login-email");
    const passwordEl = document.getElementById("login-password");
    const rememberEl = document.getElementById("remember-me");
    const bannerEl = document.getElementById("login-error-banner");
    const detailEl = document.getElementById("login-error-detail");
    const successSubEl = document.getElementById("login-success-subtitle");
    const logoutBtn = document.getElementById("logout-btn");

    const showSuccess = (user) => {
      if (successSubEl) {
        successSubEl.textContent = `Signed in as ${user.fullName} (${user.email}).`;
      }
      formView.hidden = true;
      successView.hidden = false;
    };

    try {
      const rememberedEmail = localStorage.getItem(REMEMBER_KEY);
      if (rememberedEmail && emailEl) {
        emailEl.value = rememberedEmail;
        if (rememberEl) rememberEl.checked = true;
      }
    } catch {
      // Ignore storage errors
    }

    const activeSession = getSession();
    if (activeSession) {
      showSuccess(activeSession);
    }

    [
      [emailEl, "login-email-error"],
      [passwordEl, "login-password-error"]
    ].forEach(([el, errId]) => {
      el.addEventListener("input", () => {
        setFieldError(el, errId, "");
        if (bannerEl) bannerEl.hidden = true;
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = emailEl.value.trim();
      const password = passwordEl.value;
      let hasErrors = false;

      if (!email || !isValidEmail(email)) {
        setFieldError(emailEl, "login-email-error", "Please enter a valid email address.");
        hasErrors = true;
      }

      if (!password) {
        setFieldError(passwordEl, "login-password-error", "Please enter your password.");
        hasErrors = true;
      }

      if (hasErrors) {
        if (detailEl) detailEl.textContent = "Please enter your email and password to continue.";
        if (bannerEl) bannerEl.hidden = false;
        return;
      }

      const matchedUser = getUsers().find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (!matchedUser) {
        setFieldError(emailEl, "login-email-error", " ");
        setFieldError(passwordEl, "login-password-error", " ");
        document.getElementById("login-email-error").hidden = true;
        document.getElementById("login-password-error").hidden = true;
        if (detailEl) detailEl.textContent = "Email or password is incorrect. Please try again.";
        if (bannerEl) bannerEl.hidden = false;
        return;
      }

      saveSession(matchedUser, Boolean(rememberEl && rememberEl.checked));
      showSuccess(matchedUser);
    });

    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        clearSession();
        form.reset();
        setFieldError(emailEl, "login-email-error", "");
        setFieldError(passwordEl, "login-password-error", "");
        if (bannerEl) bannerEl.hidden = true;
        successView.hidden = true;
        formView.hidden = false;
      });
    }
  }

  // Register Page
  function initRegisterPage() {
    const form = document.getElementById("register-form");
    const formView = document.getElementById("register-form-view");
    const successView = document.getElementById("register-success-view");
    if (!form || !formView || !successView) return;

    const nameEl = document.getElementById("register-name");
    const emailEl = document.getElementById("register-email");
    const passwordEl = document.getElementById("register-password");
    const confirmEl = document.getElementById("register-confirm");
    const bannerEl = document.getElementById("register-error-banner");
    const successSubEl = document.getElementById("register-success-subtitle");

    [
      [nameEl, "register-name-error"],
      [emailEl, "register-email-error"],
      [passwordEl, "register-password-error"],
      [confirmEl, "register-confirm-error"]
    ].forEach(([el, errId]) => {
      el.addEventListener("input", () => {
        setFieldError(el, errId, "");
        if (bannerEl) bannerEl.hidden = true;
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fullName = nameEl.value.trim();
      const email = emailEl.value.trim();
      const password = passwordEl.value;
      const confirm = confirmEl.value;
      let hasErrors = false;

      if (!fullName) {
        setFieldError(nameEl, "register-name-error", "Please enter your full name.");
        hasErrors = true;
      }

      if (!email || !isValidEmail(email)) {
        setFieldError(emailEl, "register-email-error", "Please enter a valid email address.");
        hasErrors = true;
      } else if (getUsers().some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        setFieldError(emailEl, "register-email-error", "An account with this email already exists.");
        hasErrors = true;
      }

      if (password.length < 6) {
        setFieldError(passwordEl, "register-password-error", "Password must be at least 6 characters.");
        hasErrors = true;
      }

      if (!confirm || confirm !== password) {
        setFieldError(confirmEl, "register-confirm-error", "Passwords do not match.");
        hasErrors = true;
      }

      if (hasErrors) {
        if (bannerEl) bannerEl.hidden = false;
        return;
      }

      const newUser = { fullName, email, password };
      const users = getUsers();
      users.push(newUser);
      saveUsers(users);
      saveSession(newUser, true);

      if (successSubEl) {
        successSubEl.textContent = `Welcome, ${fullName}! Your account (${email}) is ready.`;
      }
      formView.hidden = true;
      successView.hidden = false;
    });
  }

  // My Bookings Page
  function getBookingPoster(booking) {
    if (booking.poster) return booking.poster;
    const movie = MOVIES.find((m) => m.id === booking.movieId);
    return movie ? movie.poster : "assets/posters/inception.svg";
  }

  function initMyBookingsPage() {
    const listEl = document.getElementById("bookings-page-list");
    const emptyEl = document.getElementById("bookings-page-empty");
    const countEl = document.getElementById("bookings-page-count");
    const detailsModal = document.getElementById("booking-details-modal");
    const detailsBody = document.getElementById("booking-details-body");
    const closeDetailsBtn = document.getElementById("close-booking-details");
    if (!listEl) return;

    const openDetailsModal = (booking) => {
      if (!detailsModal || !detailsBody) return;
      const poster = getBookingPoster(booking);
      detailsBody.innerHTML = `
        <div class="booking-movie-bar">
          <img src="${escapeHtml(poster)}" alt="${escapeHtml(booking.movieTitle)} poster" class="booking-thumb" />
          <div>
            <h4 class="booking-movie-name">${escapeHtml(booking.movieTitle)}</h4>
            <div class="booking-movie-meta">Ref: <strong>${escapeHtml(booking.ref)}</strong> &bull; Confirmed</div>
          </div>
        </div>

        <div class="receipt-box">
          <div class="receipt-row"><span>Date &amp; Time</span><span>${escapeHtml(booking.date)} &bull; ${escapeHtml(booking.time)}</span></div>
          <div class="receipt-row"><span>Screen</span><span>${escapeHtml(booking.screen)}</span></div>
          <div class="receipt-row"><span>Seats (${booking.seats.length})</span><span>${escapeHtml(booking.seats.join(", "))}</span></div>
          <div class="receipt-row"><span>Guest</span><span>${escapeHtml(booking.name || "Guest User")}</span></div>
          <div class="receipt-row"><span>Total Paid</span><span>${formatMoney(booking.total)}</span></div>
        </div>

        <div class="confirm-actions">
          <button type="button" class="btn-secondary" id="details-cancel-booking">Cancel Booking</button>
          <button type="button" class="btn-primary" id="details-close-btn">Close</button>
        </div>
      `;

      document.getElementById("details-close-btn").addEventListener("click", () => {
        detailsModal.hidden = true;
      });
      document.getElementById("details-cancel-booking").addEventListener("click", () => {
        const updated = getBookings().filter((b) => b.ref !== booking.ref);
        saveBookings(updated);
        detailsModal.hidden = true;
        renderBookingsPage();
      });

      detailsModal.hidden = false;
    };

    const renderBookingsPage = () => {
      const bookings = getBookings();
      if (countEl) {
        countEl.textContent = `${bookings.length} ${bookings.length === 1 ? "booking" : "bookings"}`;
      }

      if (bookings.length === 0) {
        listEl.innerHTML = "";
        if (emptyEl) emptyEl.hidden = false;
        return;
      }

      if (emptyEl) emptyEl.hidden = true;

      listEl.innerHTML = bookings
        .map(
          (b) => `
          <article class="booking-detail-card">
            <img src="${escapeHtml(getBookingPoster(b))}" alt="${escapeHtml(b.movieTitle)} poster" class="booking-card-poster" />
            <div class="booking-card-content">
              <div class="booking-card-top">
                <h2 class="booking-card-title">${escapeHtml(b.movieTitle)}</h2>
                <span class="booking-ref-badge">${escapeHtml(b.ref)}</span>
              </div>
              <div class="booking-card-meta">
                <span><strong>${escapeHtml(b.time)}</strong> &bull; ${escapeHtml(b.date)}</span>
                <span>${escapeHtml(b.screen)}</span>
                <span>Seats: <strong>${escapeHtml(b.seats.join(", "))}</strong></span>
              </div>
              <div class="booking-card-actions">
                <button type="button" class="btn-primary" data-view-ref="${escapeHtml(b.ref)}">View Details</button>
              </div>
            </div>
          </article>
        `
        )
        .join("");

      listEl.querySelectorAll("[data-view-ref]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const booking = bookings.find((b) => b.ref === btn.dataset.viewRef);
          if (booking) openDetailsModal(booking);
        });
      });
    };

    if (closeDetailsBtn && detailsModal) {
      closeDetailsBtn.addEventListener("click", () => {
        detailsModal.hidden = true;
      });
    }
    if (detailsModal) {
      detailsModal.addEventListener("click", (e) => {
        if (e.target === detailsModal) detailsModal.hidden = true;
      });
    }

    renderBookingsPage();
  }

  // Contact Form (4-state vertical prototype: Empty -> Filled -> Error -> Success)
  function initContactForm() {
    const form = document.getElementById("contact-form");
    const successCard = document.getElementById("contact-success");
    const resetBtn = document.getElementById("contact-reset-btn");
    if (!form || !successCard) return;

    const nameEl = document.getElementById("contact-name");
    const emailEl = document.getElementById("contact-email");
    const messageEl = document.getElementById("contact-message");
    const bannerEl = document.getElementById("contact-error-banner");

    [
      [nameEl, "contact-name-error"],
      [emailEl, "contact-email-error"],
      [messageEl, "contact-message-error"]
    ].forEach(([el, errId]) => {
      el.addEventListener("input", () => {
        setFieldError(el, errId, "");
        if (bannerEl) bannerEl.hidden = true;
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let hasErrors = false;

      if (!nameEl.value.trim()) {
        setFieldError(nameEl, "contact-name-error", "Please enter your name.");
        hasErrors = true;
      }

      if (!emailEl.value.trim() || !isValidEmail(emailEl.value.trim())) {
        setFieldError(emailEl, "contact-email-error", "Please enter a valid email address.");
        hasErrors = true;
      }

      if (messageEl.value.trim().length < 5) {
        setFieldError(messageEl, "contact-message-error", "Please enter a message (at least 5 characters).");
        hasErrors = true;
      }

      if (hasErrors) {
        if (bannerEl) bannerEl.hidden = false;
        return;
      }

      form.hidden = true;
      successCard.hidden = false;
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        setFieldError(nameEl, "contact-name-error", "");
        setFieldError(emailEl, "contact-email-error", "");
        setFieldError(messageEl, "contact-message-error", "");
        if (bannerEl) bannerEl.hidden = true;
        successCard.hidden = true;
        form.hidden = false;
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateBookingsBadge();
    initNavigation();
    initHomeFilters();
    initLoginPage();
    initRegisterPage();
    initMyBookingsPage();
    initContactForm();
  });
})();
