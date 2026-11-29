(() => {
  "use strict";

  const STORAGE_KEY = "halide_cinema_bookings_v1";
  const DRAFT_KEY = "halide_booking_draft_v1";
  const MAX_SEATS = 10;
  const ROWS = ["A", "B", "C", "D", "E"];
  const SEATS_PER_ROW = 8;
  const DATES = ["Today", "Tomorrow", "Sat, Nov 29", "Sun, Nov 30"];

  function buildPosterDataUrl(title, accentHex, tag) {
    const safeTitle = String(title).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const safeTag = String(tag).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">
        <rect width="300" height="400" fill="#111111" />
        <rect x="14" y="14" width="272" height="372" rx="10" fill="none" stroke="${accentHex}" stroke-width="3" />
        <circle cx="150" cy="155" r="56" fill="${accentHex}" opacity="0.18" />
        <circle cx="150" cy="155" r="36" fill="none" stroke="${accentHex}" stroke-width="3" />
        <polygon points="140,138 140,172 172,155" fill="${accentHex}" />
        <rect x="30" y="28" width="90" height="24" rx="4" fill="${accentHex}" />
        <text x="75" y="44" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="800" fill="#111111">${safeTag}</text>
        <text x="150" y="285" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="800" fill="#ffffff">${safeTitle}</text>
        <text x="150" y="315" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="600" fill="#ffcc00">HALIDE CINEPLEX</text>
      </svg>
    `.trim();
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  const MOVIES = [
    {
      id: "solaris-nine",
      title: "Solaris Nine",
      genre: "Sci-Fi",
      duration: "2h 28m",
      rating: "PG-13",
      format: "IMAX",
      cinema: "Halide Cineplex",
      price: 1200,
      poster: buildPosterDataUrl("Solaris Nine", "#ffcc00", "IMAX"),
      showtimes: [
        { time: "2:00 PM", screen: "Screen 1 (IMAX)", soldOut: false },
        { time: "5:30 PM", screen: "Screen 1 (IMAX)", soldOut: false },
        { time: "9:30 PM", screen: "Screen 1 (IMAX)", soldOut: true }
      ],
      occupiedSeats: ["B4", "B5", "C3", "C4", "D5", "E7", "E8"]
    },
    {
      id: "glass-archive",
      title: "The Glass Archive",
      genre: "Thriller",
      duration: "1h 54m",
      rating: "PG-13",
      format: "2D Laser",
      cinema: "Halide Cineplex",
      price: 950,
      poster: buildPosterDataUrl("The Glass Archive", "#ffcc00", "2D LASER"),
      showtimes: [
        { time: "1:15 PM", screen: "Screen 2 (2D)", soldOut: false },
        { time: "4:15 PM", screen: "Screen 2 (2D)", soldOut: false },
        { time: "7:45 PM", screen: "Screen 2 (2D)", soldOut: true }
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
      cinema: "Halide Cineplex",
      price: 1100,
      poster: buildPosterDataUrl("Paper Horizon", "#ffcc00", "ATMOS"),
      showtimes: [
        { time: "12:45 PM", screen: "Screen 3 (Atmos)", soldOut: false },
        { time: "3:45 PM", screen: "Screen 3 (Atmos)", soldOut: false },
        { time: "7:00 PM", screen: "Screen 3 (Atmos)", soldOut: false }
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
      cinema: "Halide Cineplex",
      price: 1200,
      poster: buildPosterDataUrl("Midnight Express", "#ffcc00", "IMAX"),
      showtimes: [
        { time: "3:00 PM", screen: "Screen 1 (IMAX)", soldOut: false },
        { time: "6:15 PM", screen: "Screen 4 (2D)", soldOut: false },
        { time: "10:00 PM", screen: "Screen 1 (IMAX)", soldOut: true }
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
      cinema: "Halide Cineplex",
      price: 850,
      poster: buildPosterDataUrl("Kite Over Kyoto", "#ffcc00", "2D LASER"),
      showtimes: [
        { time: "11:30 AM", screen: "Screen 2 (2D)", soldOut: false },
        { time: "2:15 PM", screen: "Screen 3 (2D)", soldOut: false },
        { time: "5:00 PM", screen: "Screen 2 (2D)", soldOut: false }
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
      cinema: "Halide Cineplex",
      price: 1150,
      poster: buildPosterDataUrl("Silent Signal", "#ffcc00", "ATMOS"),
      showtimes: [
        { time: "4:30 PM", screen: "Screen 4 (Atmos)", soldOut: false },
        { time: "7:30 PM", screen: "Screen 4 (Atmos)", soldOut: false },
        { time: "10:15 PM", screen: "Screen 4 (Atmos)", soldOut: true }
      ],
      occupiedSeats: ["B2", "D4", "D5"]
    }
  ];

  const state = {
    page: "seats",
    seatsView: "seats",
    confirmStage: "secured",
    movieId: MOVIES[0].id,
    date: DATES[0],
    time: MOVIES[0].showtimes[0].time,
    selectedSeats: [],
    holdExpiresAt: null,
    guestName: "",
    guestEmail: "",
    paymentMethod: "Credit / Debit Card",
    errors: {},
    confirmedBooking: null,
    switcherQuery: ""
  };

  function getBookings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveBookings(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage restrictions
    }
    updateBookingsBadge();
  }

  function getDraft() {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveDraft(extra = {}) {
    const payload = {
      movieId: state.movieId,
      date: state.date,
      time: state.time,
      selectedSeats: state.selectedSeats,
      holdExpiresAt: state.holdExpiresAt,
      ...extra
    };
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage restrictions
    }
  }

  function clearDraft() {
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore storage restrictions
    }
  }

  function hydrateDraft(requireSeats) {
    const draft = getDraft();
    if (draft) {
      const foundMovie = MOVIES.find((m) => m.id === draft.movieId);
      if (foundMovie) state.movieId = foundMovie.id;
      if (draft.date && DATES.includes(draft.date)) state.date = draft.date;
      if (draft.time) state.time = draft.time;
      if (Array.isArray(draft.selectedSeats)) state.selectedSeats = draft.selectedSeats;
      if (draft.holdExpiresAt) state.holdExpiresAt = draft.holdExpiresAt;
    }

    // Fallback preview seats if user opens booking-summary.html or seat-confirmation.html directly
    if (requireSeats && state.selectedSeats.length === 0) {
      state.selectedSeats = ["C5"];
      saveDraft();
    }
  }

  function updateBookingsBadge() {
    const badge = document.getElementById("bookings-count");
    if (badge) {
      badge.textContent = String(getBookings().length);
    }
  }

  function formatRs(amount) {
    return `Rs. ${Number(amount).toLocaleString("en-PK")}`;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text ?? "");
    return div.innerHTML;
  }

  function getCurrentMovie() {
    return MOVIES.find((m) => m.id === state.movieId) || MOVIES[0];
  }

  function getCurrentSlot(movie = getCurrentMovie()) {
    return movie.showtimes.find((s) => s.time === state.time) || movie.showtimes[0];
  }

  function getTakenSeats(movie, date, time) {
    const taken = new Set(movie.occupiedSeats);
    getBookings().forEach((b) => {
      if (b.movieId === movie.id && b.date === date && b.time === time && Array.isArray(b.seats)) {
        b.seats.forEach((s) => taken.add(s));
      }
    });
    return taken;
  }

  function getSeatIconSvg() {
    return `
      <svg class="seat-svg" viewBox="0 0 36 34" fill="none" aria-hidden="true">
        <path class="seat-back" d="M8 7C8 4.79086 9.79086 3 12 3H24C26.2091 3 28 4.79086 28 7V20H8V7Z" />
        <rect class="seat-arm" x="3.5" y="13" width="4.5" height="12" rx="2" />
        <rect class="seat-arm" x="28" y="13" width="4.5" height="12" rx="2" />
        <rect class="seat-cushion" x="6" y="20" width="24" height="8" rx="3" />
        <line x1="10" y1="28" x2="10" y2="32" stroke="#111111" stroke-width="2" stroke-linecap="round" />
        <line x1="26" y1="28" x2="26" y2="32" stroke="#111111" stroke-width="2" stroke-linecap="round" />
      </svg>
    `;
  }

  function buildBarcodeSvg(seedText) {
    const bars = [];
    let x = 2;
    const str = String(seedText || "HALIDE");
    for (let i = 0; i < 28; i += 1) {
      const code = str.charCodeAt(i % str.length);
      const width = ((code + i) % 3) + 1.5;
      bars.push(`<rect x="${x}" y="2" width="${width}" height="38" fill="#111111" />`);
      x += width + (((code * (i + 1)) % 3) + 1.5);
      if (x > 146) break;
    }
    return `<svg class="ticket-barcode" viewBox="0 0 150 42" aria-hidden="true">${bars.join("")}</svg>`;
  }

  function generateBookingId() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "HLD-";
    for (let i = 0; i < 8; i += 1) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  /* ------------------------------
     PAGE 1: SEAT SELECTION
     ------------------------------ */
  function showSeatsView(viewName) {
    state.seatsView = viewName;
    const seatsEl = document.getElementById("view-seats");
    const soldoutEl = document.getElementById("view-soldout");
    if (seatsEl) seatsEl.hidden = viewName !== "seats";
    if (soldoutEl) soldoutEl.hidden = viewName !== "soldout";

    if (viewName === "soldout") {
      renderSoldOutView();
    } else {
      renderSeatsPage();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSeatsPage() {
    const movie = getCurrentMovie();
    const slot = getCurrentSlot(movie);
    const contextCard = document.getElementById("seat-context-card");
    const colHeaders = document.getElementById("seat-column-headers");
    const seatMap = document.getElementById("seat-map");
    const legend = document.getElementById("seat-legend");
    const summaryEl = document.getElementById("seat-action-summary");
    const continueBtn = document.getElementById("continue-summary-btn");

    if (!contextCard || !seatMap || !legend || !summaryEl || !continueBtn) return;

    const taken = getTakenSeats(movie, state.date, slot.time);
    if (slot.soldOut || taken.size >= ROWS.length * SEATS_PER_ROW) {
      showSeatsView("soldout");
      return;
    }

    const datesHtml = DATES.map((d) => {
      const active = d === state.date ? " selected" : "";
      return `<button type="button" class="option-btn${active}" data-select-date="${escapeHtml(d)}">${escapeHtml(d)}</button>`;
    }).join("");

    const timesHtml = movie.showtimes
      .map((s) => {
        const isSel = s.time === slot.time && !s.soldOut;
        const soldOutCls = s.soldOut ? " sold-out-slot" : "";
        const soldTag = s.soldOut ? `<span class="slot-tag-soldout">(Sold Out)</span>` : "";
        return `<button type="button" class="option-btn${isSel ? " selected" : ""}${soldOutCls}" data-select-time="${escapeHtml(s.time)}">${escapeHtml(s.time)} &bull; ${escapeHtml(s.screen)}${soldTag}</button>`;
      })
      .join("");

    contextCard.innerHTML = `
      <div class="context-movie-info">
        <img src="${movie.poster}" alt="${escapeHtml(movie.title)} poster" class="context-poster" />
        <div>
          <div class="context-title-row">
            <h2 class="context-movie-title">${escapeHtml(movie.title)}</h2>
            <span class="context-format-badge">${escapeHtml(movie.rating)} &bull; ${escapeHtml(movie.format)}</span>
          </div>
          <p class="context-meta">${escapeHtml(movie.genre)} &bull; ${escapeHtml(movie.duration)}</p>
          <p class="context-cinema">${escapeHtml(movie.cinema)} &bull; ${escapeHtml(slot.screen)}</p>
          <span class="context-price">${formatRs(movie.price)} / seat</span>
        </div>
      </div>

      <div class="context-selectors">
        <div>
          <span class="selector-group-label">1. Select Date</span>
          <div class="selector-pills">${datesHtml}</div>
        </div>
        <div>
          <span class="selector-group-label">2. Select Showtime</span>
          <div class="selector-pills">${timesHtml}</div>
        </div>
      </div>
    `;

    if (colHeaders) {
      let colHtml = `<span class="row-label" aria-hidden="true"></span>`;
      for (let num = 1; num <= SEATS_PER_ROW; num += 1) {
        if (num === 5) colHtml += `<span class="seat-aisle" aria-hidden="true"></span>`;
        colHtml += `<span class="col-num">${num}</span>`;
      }
      colHtml += `<span class="row-label" aria-hidden="true"></span>`;
      colHeaders.innerHTML = colHtml;
    }

    seatMap.innerHTML = ROWS.map((row) => {
      let cells = `<span class="row-label" aria-hidden="true">${row}</span>`;
      for (let num = 1; num <= SEATS_PER_ROW; num += 1) {
        if (num === 5) cells += `<span class="seat-aisle" aria-hidden="true"></span>`;
        const seatId = `${row}${num}`;
        const isTaken = taken.has(seatId);
        const isSelected = state.selectedSeats.includes(seatId);
        const statusText = isTaken ? "Booked Already" : isSelected ? "Selected" : "Available";

        cells += `
          <button
            type="button"
            class="cinema-seat${isSelected ? " selected" : ""}"
            data-seat-id="${seatId}"
            ${isTaken ? "disabled" : ""}
            aria-pressed="${isSelected}"
            aria-label="Seat ${seatId}, ${statusText}, ${formatRs(movie.price)}"
            title="Seat ${seatId} (${statusText})"
          >
            ${getSeatIconSvg()}
            <span class="seat-num-overlay">${num}</span>
          </button>
        `;
      }
      cells += `<span class="row-label" aria-hidden="true">${row}</span>`;
      return `<div class="seat-row">${cells}</div>`;
    }).join("");

    legend.innerHTML = `
      <div class="legend-row">
        <span class="legend-seat-preview">${getSeatIconSvg()}</span>
        <span>Available</span>
      </div>
      <div class="legend-row">
        <span class="legend-seat-preview is-selected">${getSeatIconSvg()}</span>
        <span>Selected</span>
      </div>
      <div class="legend-row">
        <span class="legend-seat-preview is-occupied">${getSeatIconSvg()}</span>
        <span>Booked Already</span>
      </div>
    `;

    const sortedSeats = [...state.selectedSeats].sort();
    const count = sortedSeats.length;
    const total = count * movie.price;

    if (count === 0) {
      summaryEl.innerHTML = `
        <span class="summary-empty-hint">No seats selected yet — tap any available seat icon above to begin.</span>
      `;
      continueBtn.disabled = true;
    } else {
      const chipsHtml = sortedSeats
        .map(
          (id) =>
            `<button type="button" class="seat-chip" data-remove-seat="${id}" aria-label="Remove seat ${id}">${id} &times;</button>`
        )
        .join("");

      summaryEl.innerHTML = `
        <div class="selected-chips-row">
          ${chipsHtml}
          <button type="button" class="seat-clear-link" id="clear-seats-btn">Clear all</button>
        </div>
        <div class="seat-total-line">
          ${count} ${count === 1 ? "seat" : "seats"} &times; ${formatRs(movie.price)} = <strong>${formatRs(total)}</strong>
        </div>
      `;
      continueBtn.disabled = false;
    }

    contextCard.querySelectorAll("[data-select-date]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.date = btn.dataset.selectDate;
        state.selectedSeats = [];
        saveDraft();
        renderSeatsPage();
      });
    });

    contextCard.querySelectorAll("[data-select-time]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosenTime = btn.dataset.selectTime;
        const targetSlot = movie.showtimes.find((s) => s.time === chosenTime);
        state.time = chosenTime;
        state.selectedSeats = [];
        saveDraft();
        if (targetSlot && targetSlot.soldOut) {
          showSeatsView("soldout");
          return;
        }
        renderSeatsPage();
      });
    });

    seatMap.querySelectorAll("[data-seat-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.seatId;
        const idx = state.selectedSeats.indexOf(id);
        if (idx >= 0) {
          state.selectedSeats.splice(idx, 1);
        } else {
          if (state.selectedSeats.length >= MAX_SEATS) return;
          state.selectedSeats.push(id);
        }
        saveDraft();
        renderSeatsPage();
      });
    });

    summaryEl.querySelectorAll("[data-remove-seat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.removeSeat;
        state.selectedSeats = state.selectedSeats.filter((s) => s !== id);
        saveDraft();
        renderSeatsPage();
      });
    });

    const clearBtn = document.getElementById("clear-seats-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.selectedSeats = [];
        saveDraft();
        renderSeatsPage();
      });
    }
  }

  function renderSoldOutView() {
    const movie = getCurrentMovie();
    const slot = getCurrentSlot(movie);
    const panel = document.getElementById("soldout-content");
    if (!panel) return;

    panel.innerHTML = `
      <div class="status-icon status-error" aria-hidden="true">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
      </div>
      <h1 class="status-title" id="soldout-heading">Showtime Not Available</h1>
      <p class="status-copy">
        The <strong>${escapeHtml(slot.time)}</strong> screening of <strong>${escapeHtml(movie.title)}</strong> on <strong>${escapeHtml(state.date)}</strong> is sold out. Please choose another time — we're really sorry for the inconvenience.
      </p>
      <div class="status-actions">
        <button type="button" class="btn-primary" id="choose-another-time-btn">Choose Another Time</button>
        <a href="index.html" class="btn-secondary">Move to Home</a>
      </div>
    `;

    document.getElementById("choose-another-time-btn").addEventListener("click", () => {
      const firstOpen = movie.showtimes.find((s) => !s.soldOut) || movie.showtimes[0];
      state.time = firstOpen.time;
      state.selectedSeats = [];
      saveDraft();
      showSeatsView("seats");
    });
  }

  /* ------------------------------
     PAGE 2: BOOKING SUMMARY
     ------------------------------ */
  function renderSummaryPage() {
    const movie = getCurrentMovie();
    const slot = getCurrentSlot(movie);
    const sortedSeats = [...state.selectedSeats].sort();
    const total = sortedSeats.length * movie.price;
    const container = document.getElementById("summary-card-content");
    if (!container) return;

    const seatTags = sortedSeats
      .map((s) => `<span class="summary-seat-tag">${escapeHtml(s)}</span>`)
      .join("");

    container.innerHTML = `
      <div class="summary-poster-box">
        <img src="${movie.poster}" alt="${escapeHtml(movie.title)} poster" class="summary-poster-img" />
      </div>

      <div class="summary-details-list">
        <h2 class="summary-movie-heading">${escapeHtml(movie.title)}</h2>
        <div class="summary-row">
          <span class="summary-row-label">Cinema</span>
          <span class="summary-row-value">${escapeHtml(movie.cinema)} &bull; ${escapeHtml(slot.screen)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-row-label">Date &amp; Showtime</span>
          <span class="summary-row-value">${escapeHtml(state.date)} at ${escapeHtml(slot.time)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-row-label">Format</span>
          <span class="summary-row-value">${escapeHtml(movie.rating)} &bull; ${escapeHtml(movie.format)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-row-label">Seats (${sortedSeats.length})</span>
          <span class="summary-row-value summary-seats-inline">${seatTags}</span>
        </div>
        <div class="summary-row">
          <span class="summary-row-label">Ticket Price</span>
          <span class="summary-row-value">${sortedSeats.length} &times; ${formatRs(movie.price)}</span>
        </div>
        <div class="summary-row summary-total-row">
          <span>Total</span>
          <span>${formatRs(total)}</span>
        </div>
      </div>
    `;

    const confirmBtn = document.getElementById("confirm-booking-btn");
    if (confirmBtn) {
      confirmBtn.addEventListener("click", () => {
        state.holdExpiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
        saveDraft();
        window.location.href = "seat-confirmation.html";
      });
    }
  }

  /* ------------------------------
     PAGE 3: SEAT CONFIRMATION
     ------------------------------ */
  let holdTimerInterval = null;

  function clearHoldTimer() {
    if (holdTimerInterval) {
      clearInterval(holdTimerInterval);
      holdTimerInterval = null;
    }
  }

  function formatCountdown(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return [hours, minutes, seconds].map((n) => String(n).padStart(2, "0")).join(":");
  }

  function showConfirmationStage(stageName) {
    clearHoldTimer();
    state.confirmStage = stageName;
    const securedEl = document.getElementById("view-secured");
    const detailsEl = document.getElementById("view-details");
    const confirmedEl = document.getElementById("view-confirmed");
    const stepper = document.getElementById("booking-stepper");

    if (securedEl) securedEl.hidden = stageName !== "secured";
    if (detailsEl) detailsEl.hidden = stageName !== "details";
    if (confirmedEl) confirmedEl.hidden = stageName !== "confirmed";

    if (stepper) {
      stepper.classList.toggle("is-locked", stageName === "confirmed");
    }

    if (stageName === "secured") renderSecuredStage();
    if (stageName === "details") renderDetailsStage();
    if (stageName === "confirmed") renderConfirmedStage();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSecuredStage() {
    const movie = getCurrentMovie();
    const slot = getCurrentSlot(movie);
    const sortedSeats = [...state.selectedSeats].sort();
    const total = sortedSeats.length * movie.price;
    const panel = document.getElementById("seat-secured-content");
    if (!panel) return;

    if (!state.holdExpiresAt) {
      state.holdExpiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
      saveDraft();
    }
    const expiryDate = new Date(state.holdExpiresAt);
    const expiryLabel = expiryDate.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });

    const checkoutParams = new URLSearchParams({
      movie: movie.id,
      date: state.date,
      time: slot.time,
      seats: sortedSeats.join(",")
    });
    const checkoutUrl = `pages/checkout.html?${checkoutParams.toString()}`;

    panel.innerHTML = `
      <div class="status-icon status-success" aria-hidden="true">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      <h1 class="status-title" id="seat-secured-heading">Seat Secured</h1>
      <p class="status-copy">
        Your seats (<strong>${escapeHtml(sortedSeats.join(", "))}</strong>) for <strong>${escapeHtml(movie.title)}</strong> are temporarily held.
      </p>

      <div class="hold-notice-box" role="timer" aria-live="off">
        <div class="hold-timer-display" id="hold-countdown-timer">12:00:00</div>
        <p class="hold-timer-message" id="hold-timer-message">
          Complete your payment before the timer runs out to keep your selected seats.
        </p>
        <span class="hold-expiry-meta">Reservation hold valid until ${escapeHtml(expiryLabel)}</span>
      </div>

      <div class="receipt-box status-mini-receipt">
        <div class="receipt-row"><span>Cinema</span><span>${escapeHtml(movie.cinema)} &bull; ${escapeHtml(slot.screen)}</span></div>
        <div class="receipt-row"><span>Date &amp; Showtime</span><span>${escapeHtml(state.date)} &bull; ${escapeHtml(slot.time)}</span></div>
        <div class="receipt-row"><span>Seats</span><span>${escapeHtml(sortedSeats.join(", "))}</span></div>
        <div class="receipt-row"><span>Total Due</span><span>${formatRs(total)}</span></div>
      </div>

      <div class="status-actions">
        <a href="booking-summary.html" class="btn-secondary">&larr; Back to Summary</a>
        <a href="${escapeHtml(checkoutUrl)}" class="btn-primary" id="proceed-checkout-btn">Checkout &rarr;</a>
      </div>
    `;

    const timerEl = document.getElementById("hold-countdown-timer");
    const messageEl = document.getElementById("hold-timer-message");

    const updateHoldTimer = () => {
      const remainingMs = expiryDate.getTime() - Date.now();
      if (timerEl) {
        timerEl.textContent = formatCountdown(remainingMs);
      }
      if (remainingMs <= 0) {
        if (messageEl) {
          messageEl.textContent = "Your 12-hour reservation hold has expired.";
        }
        clearHoldTimer();
      }
    };

    updateHoldTimer();
    holdTimerInterval = setInterval(updateHoldTimer, 1000);

    document.getElementById("proceed-checkout-btn").addEventListener("click", () => {
      try {
        localStorage.setItem(
          "halide_checkout_draft_v1",
          JSON.stringify({
            movieId: movie.id,
            date: state.date,
            time: slot.time,
            seats: sortedSeats,
            name: state.guestName || "",
            email: state.guestEmail || ""
          })
        );
      } catch {
        // Ignore storage errors
      }
    });
  }

  function renderDetailsStage() {
    const movie = getCurrentMovie();
    const slot = getCurrentSlot(movie);
    const sortedSeats = [...state.selectedSeats].sort();
    const total = sortedSeats.length * movie.price;
    const layout = document.getElementById("details-layout");
    if (!layout) return;

    const hasAnyError = Object.keys(state.errors).length > 0;

    layout.innerHTML = `
      <form class="details-form-card" id="checkout-form" novalidate>
        <div class="form-alert-error" id="checkout-error-banner" ${hasAnyError ? "" : "hidden"}>
          Please fix the highlighted fields below before completing payment.
        </div>

        <div class="field-group">
          <label class="field-label" for="guest-name">Full Name</label>
          <input
            type="text"
            id="guest-name"
            class="field-input${state.errors.name ? " has-error" : ""}"
            placeholder="e.g. Hassaan Malik"
            value="${escapeHtml(state.guestName)}"
            required
          />
          ${state.errors.name ? `<span class="field-error">${escapeHtml(state.errors.name)}</span>` : ""}
        </div>

        <div class="field-group">
          <label class="field-label" for="guest-email">Email Address</label>
          <input
            type="email"
            id="guest-email"
            class="field-input${state.errors.email ? " has-error" : ""}"
            placeholder="you@example.com"
            value="${escapeHtml(state.guestEmail)}"
            required
          />
          ${state.errors.email ? `<span class="field-error">${escapeHtml(state.errors.email)}</span>` : ""}
        </div>

        <div class="field-group">
          <span class="field-label">Payment Method</span>
          <div class="payment-methods-grid" role="radiogroup" aria-label="Payment method">
            <label class="payment-option${state.paymentMethod === "Credit / Debit Card" ? " selected" : ""}">
              <input
                type="radio"
                name="paymentMethod"
                value="Credit / Debit Card"
                ${state.paymentMethod === "Credit / Debit Card" ? "checked" : ""}
              />
              <span>
                <span class="payment-option-title">Credit / Debit Card</span>
                <span class="payment-option-sub">Visa, Mastercard, UnionPay</span>
              </span>
            </label>

            <label class="payment-option${state.paymentMethod === "JazzCash / EasyPaisa" ? " selected" : ""}">
              <input
                type="radio"
                name="paymentMethod"
                value="JazzCash / EasyPaisa"
                ${state.paymentMethod === "JazzCash / EasyPaisa" ? "checked" : ""}
              />
              <span>
                <span class="payment-option-title">JazzCash / EasyPaisa</span>
                <span class="payment-option-sub">Instant mobile wallet</span>
              </span>
            </label>
          </div>
        </div>

        <p class="payment-note">
          Your e-tickets will be generated immediately after confirmation and saved to <strong>My Bookings</strong>.
        </p>

        <div class="flow-footer-actions">
          <button type="button" class="btn-secondary" id="details-back-btn">&larr; Back</button>
          <button type="submit" class="btn-primary">Pay Now &mdash; ${formatRs(total)}</button>
        </div>
      </form>

      <aside class="details-order-card" aria-label="Order summary">
        <h2>Order Summary</h2>
        <div class="booking-movie-bar">
          <img src="${movie.poster}" alt="" class="booking-thumb" />
          <div>
            <h3 class="booking-movie-name">${escapeHtml(movie.title)}</h3>
            <div class="booking-movie-meta">${escapeHtml(movie.cinema)} &bull; ${escapeHtml(slot.screen)}</div>
          </div>
        </div>
        <div class="receipt-box">
          <div class="receipt-row"><span>Date</span><span>${escapeHtml(state.date)}</span></div>
          <div class="receipt-row"><span>Showtime</span><span>${escapeHtml(slot.time)}</span></div>
          <div class="receipt-row"><span>Seats (${sortedSeats.length})</span><span>${escapeHtml(sortedSeats.join(", "))}</span></div>
          <div class="receipt-row"><span>Total</span><span>${formatRs(total)}</span></div>
        </div>
      </aside>
    `;

    const nameEl = document.getElementById("guest-name");
    const emailEl = document.getElementById("guest-email");
    const formEl = document.getElementById("checkout-form");

    nameEl.addEventListener("input", () => {
      state.guestName = nameEl.value;
      if (state.errors.name) {
        delete state.errors.name;
        nameEl.classList.remove("has-error");
        const err = nameEl.parentElement.querySelector(".field-error");
        if (err) err.remove();
      }
    });

    emailEl.addEventListener("input", () => {
      state.guestEmail = emailEl.value;
      if (state.errors.email) {
        delete state.errors.email;
        emailEl.classList.remove("has-error");
        const err = emailEl.parentElement.querySelector(".field-error");
        if (err) err.remove();
      }
    });

    layout.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        state.paymentMethod = radio.value;
        layout.querySelectorAll(".payment-option").forEach((opt) => {
          opt.classList.toggle("selected", opt.querySelector("input").checked);
        });
      });
    });

    document.getElementById("details-back-btn").addEventListener("click", () => {
      showConfirmationStage("secured");
    });

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = state.guestName.trim();
      const email = state.guestEmail.trim();
      const errors = {};

      if (!name) errors.name = "Please enter your full name.";
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = "Please enter a valid email address.";
      }

      if (Object.keys(errors).length > 0) {
        state.errors = errors;
        renderDetailsStage();
        return;
      }

      const booking = {
        ref: generateBookingId(),
        movieId: movie.id,
        movieTitle: movie.title,
        cinema: movie.cinema,
        format: movie.format,
        poster: movie.poster,
        date: state.date,
        time: slot.time,
        screen: slot.screen,
        seats: sortedSeats,
        unitPrice: movie.price,
        name,
        email,
        paymentMethod: state.paymentMethod,
        total,
        createdAt: new Date().toISOString()
      };

      const existing = getBookings();
      existing.unshift(booking);
      saveBookings(existing);

      state.confirmedBooking = booking;
      clearDraft();
      state.errors = {};
      showConfirmationStage("confirmed");
    });
  }

  function renderConfirmedStage() {
    const c = state.confirmedBooking;
    const container = document.getElementById("booking-confirmed-content");
    if (!container) return;

    if (!c) {
      showConfirmationStage("secured");
      return;
    }

    const backLink = document.getElementById("confirmation-back-link");
    if (backLink) {
      backLink.href = "seat-selection.html";
      backLink.textContent = "← Book More Seats";
    }

    const ticketsHtml = c.seats
      .map((seatId, index) => {
        const ticketNo = `${c.ref}-${String(index + 1).padStart(2, "0")}`;
        return `
          <article class="cinema-ticket" aria-label="Ticket for seat ${escapeHtml(seatId)}">
            <div class="ticket-main">
              <div class="ticket-top-band">
                <span class="ticket-brand-group">
                  <img src="assets/halide-logo.png" alt="Halide" class="ticket-brand-logo" />
                  <span>Cinema E-Ticket</span>
                </span>
                <span class="ticket-admit-tag">ADMIT ONE &bull; ${escapeHtml(c.format || "STANDARD")}</span>
              </div>

              <div class="ticket-body">
                <img src="${c.poster || getCurrentMovie().poster}" alt="${escapeHtml(c.movieTitle)} poster" class="ticket-poster" />
                <div>
                  <h2 class="ticket-movie-title">${escapeHtml(c.movieTitle)}</h2>
                  <div class="ticket-meta-grid">
                    <div>
                      <span class="ticket-field-label">Cinema &amp; Hall</span>
                      <span class="ticket-field-val">${escapeHtml(c.cinema || "Halide Cineplex")} &bull; ${escapeHtml(c.screen)}</span>
                    </div>
                    <div>
                      <span class="ticket-field-label">Date &amp; Time</span>
                      <span class="ticket-field-val">${escapeHtml(c.date)} &bull; ${escapeHtml(c.time)}</span>
                    </div>
                    <div>
                      <span class="ticket-field-label">Guest Name</span>
                      <span class="ticket-field-val">${escapeHtml(c.name)}</span>
                    </div>
                    <div>
                      <span class="ticket-field-label">Payment (${escapeHtml(c.paymentMethod)})</span>
                      <span class="ticket-field-val">${formatRs(c.unitPrice || c.total / c.seats.length)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="ticket-stub">
              <div>
                <span class="ticket-field-label">Seat</span>
                <div class="stub-seat-badge">${escapeHtml(seatId)}</div>
              </div>
              <div>
                <span class="ticket-field-label">Booking ID</span>
                <span class="stub-booking-id">${escapeHtml(ticketNo)}</span>
              </div>
              ${buildBarcodeSvg(ticketNo)}
            </div>
          </article>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="confirmed-header-banner">
        <div class="confirmed-badge-pill">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span>Booking Confirmed</span>
        </div>
        <h1 class="status-title" id="booking-confirmed-heading">Your Cinema Tickets</h1>
        <p class="status-copy">
          Booking ID <strong>${escapeHtml(c.ref)}</strong> sent to <strong>${escapeHtml(c.email)}</strong>. Present the ticket barcode below at the hall entrance.
        </p>
      </div>

      <div class="tickets-stack">
        ${ticketsHtml}
      </div>

      <div class="confirmed-total-summary">
        <span>Total Paid via <strong>${escapeHtml(c.paymentMethod)}</strong> (${c.seats.length} ${c.seats.length === 1 ? "ticket" : "tickets"})</span>
        <strong>${formatRs(c.total)}</strong>
      </div>

      <div class="status-actions" id="confirmed-actions-bar">
        <button type="button" class="btn-secondary" id="print-tickets-btn">Print / Save Tickets</button>
        <button type="button" class="btn-secondary" id="confirmed-view-bookings-btn">View Bookings</button>
        <a href="seat-selection.html" class="btn-primary">Book More Seats</a>
      </div>
    `;

    document.getElementById("print-tickets-btn").addEventListener("click", () => {
      window.print();
    });
    document.getElementById("confirmed-view-bookings-btn").addEventListener("click", openMyBookingsModal);
  }

  /* ------------------------------
     SHARED HEADER, SWITCHER, MODAL
     ------------------------------ */
  function renderQuickMovieSwitcher() {
    const pillsWrap = document.getElementById("quick-movie-pills");
    if (!pillsWrap) return;

    const q = state.switcherQuery.trim().toLowerCase();
    const filtered = MOVIES.filter(
      (m) =>
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.genre.toLowerCase().includes(q) ||
        m.format.toLowerCase().includes(q)
    );

    if (filtered.length === 0) {
      pillsWrap.innerHTML = `<span class="summary-empty-hint">No matching films found.</span>`;
      return;
    }

    pillsWrap.innerHTML = filtered
      .map(
        (m) => `
        <button
          type="button"
          class="filter-pill${m.id === state.movieId ? " active" : ""}"
          data-switch-movie="${m.id}"
        >
          ${escapeHtml(m.title)} (${escapeHtml(m.format)})
        </button>
      `
      )
      .join("");

    pillsWrap.querySelectorAll("[data-switch-movie]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMovie = MOVIES.find((m) => m.id === btn.dataset.switchMovie);
        if (!nextMovie) return;
        state.movieId = nextMovie.id;
        state.time = (nextMovie.showtimes.find((s) => !s.soldOut) || nextMovie.showtimes[0]).time;
        state.selectedSeats = [];
        state.holdExpiresAt = null;
        saveDraft();
        const drawer = document.getElementById("movie-switcher-drawer");
        if (drawer) drawer.hidden = true;
        showSeatsView("seats");
      });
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
          <p>Select your seats and complete checkout to see your confirmed tickets here.</p>
          <a href="seat-selection.html" class="btn-primary">Select Seats</a>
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
                <p>Seats: <strong>${escapeHtml((b.seats || []).join(", "))}</strong> &bull; Total: <strong>${formatRs(b.total)}</strong></p>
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
          if (state.page === "seats" && state.seatsView === "seats") {
            renderSeatsPage();
          }
        });
      });
    }

    modal.hidden = false;
  }

  function initSharedChrome() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const mobileNav = document.getElementById("mobile-nav");
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });
    }

    const openBookingsBtn = document.getElementById("open-bookings-btn");
    const closeBookingsBtn = document.getElementById("close-my-bookings");
    const bookingsModal = document.getElementById("my-bookings-modal");

    if (openBookingsBtn) openBookingsBtn.addEventListener("click", openMyBookingsModal);
    if (closeBookingsBtn && bookingsModal) {
      closeBookingsBtn.addEventListener("click", () => {
        bookingsModal.hidden = true;
      });
    }
    if (bookingsModal) {
      bookingsModal.addEventListener("click", (e) => {
        if (e.target === bookingsModal) bookingsModal.hidden = true;
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && bookingsModal && !bookingsModal.hidden) {
        bookingsModal.hidden = true;
      }
    });
  }

  function initSeatsPageEvents() {
    const params = new URLSearchParams(window.location.search);
    const movieParam = params.get("movie");
    const dateParam = params.get("date");
    const timeParam = params.get("time");

    hydrateDraft(false);

    if (movieParam) {
      const found = MOVIES.find((m) => m.id === movieParam);
      if (found) {
        state.movieId = found.id;
        state.time = found.showtimes[0].time;
        state.selectedSeats = [];
      }
    }
    if (dateParam && DATES.includes(dateParam)) {
      state.date = dateParam;
    }
    if (timeParam) {
      const foundSlot = getCurrentMovie().showtimes.find((s) => s.time === timeParam);
      if (foundSlot) state.time = foundSlot.time;
    }

    const searchBtn = document.getElementById("header-search-btn");
    const inlineSwitcherBtn = document.getElementById("open-switcher-inline");
    const drawer = document.getElementById("movie-switcher-drawer");
    const closeDrawerBtn = document.getElementById("close-switcher-btn");
    const quickSearch = document.getElementById("quick-movie-search");

    const toggleDrawer = (forceOpen) => {
      if (!drawer) return;
      const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : drawer.hidden;
      drawer.hidden = !shouldOpen;
      if (searchBtn) searchBtn.setAttribute("aria-expanded", String(shouldOpen));
      if (shouldOpen) {
        renderQuickMovieSwitcher();
        if (quickSearch) setTimeout(() => quickSearch.focus(), 60);
      }
    };

    if (searchBtn) searchBtn.addEventListener("click", () => toggleDrawer());
    if (inlineSwitcherBtn) inlineSwitcherBtn.addEventListener("click", () => toggleDrawer(true));
    if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", () => toggleDrawer(false));
    if (quickSearch) {
      quickSearch.addEventListener("input", () => {
        state.switcherQuery = quickSearch.value;
        renderQuickMovieSwitcher();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer && !drawer.hidden) {
        toggleDrawer(false);
      }
    });

    let allowUnload = false;

    window.addEventListener("beforeunload", (e) => {
      if (!allowUnload && state.selectedSeats.length > 0) {
        const message = "You have selected seats. Are you sure you want to leave this page?";
        e.preventDefault();
        e.returnValue = message;
        return message;
      }
    });

    const continueBtn = document.getElementById("continue-summary-btn");
    if (continueBtn) {
      continueBtn.addEventListener("click", () => {
        if (state.selectedSeats.length > 0) {
          allowUnload = true;
          saveDraft();
          window.location.href = "booking-summary.html";
        }
      });
    }

    showSeatsView("seats");
  }

  document.addEventListener("DOMContentLoaded", () => {
    state.page = document.body.dataset.page || "seats";
    updateBookingsBadge();
    initSharedChrome();

    if (state.page === "seats") {
      initSeatsPageEvents();
    } else if (state.page === "summary") {
      hydrateDraft(true);
      renderSummaryPage();
    } else if (state.page === "confirmation") {
      hydrateDraft(true);
      showConfirmationStage("secured");
    }
  });
})();
