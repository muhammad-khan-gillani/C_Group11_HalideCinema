(() => {
  "use strict";

  const {
    CHECKOUT_DRAFT_KEY,
    formatMoney,
    escapeHtml
  } = window.HalideCinema;

  const BOOKING_FEE = 1.5;
  const SEAT_POOL = ["C4", "C5", "C6", "C7", "D4", "D5"];
  const DATES = ["Today", "Tomorrow", "Sat, Nov 29", "Sun, Nov 30"];

  // Matches movie catalog from i263285 with inline SVG fallback artwork
  const MOVIES = [
    {
      id: "solaris-nine",
      title: "Solaris Nine",
      genre: "Sci-Fi",
      rating: "PG-13",
      format: "IMAX",
      price: 15.0,
      poster: "../assets/posters/solaris-nine.svg",
      fallbackSvg:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280"><rect width="400" height="280" fill="#141416"/><circle cx="280" cy="115" r="78" fill="#FFCC00"/><circle cx="245" cy="115" r="78" fill="#141416"/><line x1="36" y1="220" x2="364" y2="220" stroke="#2E2E34" stroke-width="1"/><text x="36" y="54" fill="#FFCC00" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="3">HALIDE PRESENTS</text><text x="36" y="198" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="28" font-weight="800">SOLARIS NINE</text><text x="36" y="246" fill="#A1A1AA" font-family="Arial,sans-serif" font-size="12" letter-spacing="2">SCI-FI • 70MM / IMAX</text></svg>',
      showtimes: [
        { time: "2:00 PM", screen: "Screen 1 (IMAX)" },
        { time: "5:30 PM", screen: "Screen 1 (IMAX)" },
        { time: "9:00 PM", screen: "Screen 1 (IMAX)" }
      ]
    },
    {
      id: "glass-archive",
      title: "The Glass Archive",
      genre: "Thriller",
      rating: "PG-13",
      format: "2D Laser",
      price: 12.5,
      poster: "../assets/posters/glass-archive.svg",
      fallbackSvg:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280"><rect width="400" height="280" fill="#F4F4F5"/><rect x="220" y="34" width="144" height="144" fill="#111111"/><rect x="248" y="62" width="88" height="88" fill="#FFCC00"/><rect x="276" y="90" width="32" height="32" fill="#FFFFFF"/><line x1="36" y1="220" x2="364" y2="220" stroke="#D4D4D8" stroke-width="1"/><text x="36" y="54" fill="#52525B" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="3">FEATURE FILM</text><text x="36" y="198" fill="#111111" font-family="Arial,sans-serif" font-size="26" font-weight="800">THE GLASS ARCHIVE</text><text x="36" y="246" fill="#52525B" font-family="Arial,sans-serif" font-size="12" letter-spacing="2">THRILLER • 2D LASER</text></svg>',
      showtimes: [
        { time: "1:15 PM", screen: "Screen 2 (2D)" },
        { time: "4:15 PM", screen: "Screen 2 (2D)" },
        { time: "7:45 PM", screen: "Screen 2 (2D)" }
      ]
    },
    {
      id: "paper-horizon",
      title: "Paper Horizon",
      genre: "Drama",
      rating: "PG",
      format: "Dolby Atmos",
      price: 13.0,
      poster: "../assets/posters/paper-horizon.svg",
      fallbackSvg:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280"><rect width="400" height="280" fill="#18181B"/><path d="M210 175 L285 45 L360 175 Z" fill="#FFCC00"/><path d="M248 175 L285 108 L322 175 Z" fill="#18181B"/><line x1="36" y1="220" x2="364" y2="220" stroke="#27272A" stroke-width="1"/><text x="36" y="54" fill="#A1A1AA" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="3">OFFICIAL SELECTION</text><text x="36" y="198" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="26" font-weight="800">PAPER HORIZON</text><text x="36" y="246" fill="#FFCC00" font-family="Arial,sans-serif" font-size="12" letter-spacing="2">DRAMA • DOLBY ATMOS</text></svg>',
      showtimes: [
        { time: "12:45 PM", screen: "Screen 3 (Atmos)" },
        { time: "3:45 PM", screen: "Screen 3 (Atmos)" },
        { time: "7:00 PM", screen: "Screen 3 (Atmos)" }
      ]
    },
    {
      id: "midnight-express",
      title: "Midnight Express",
      genre: "Action",
      rating: "PG-13",
      format: "IMAX",
      price: 15.0,
      poster: "../assets/posters/midnight-express.svg",
      fallbackSvg:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280"><rect width="400" height="280" fill="#FFCC00"/><rect x="236" y="36" width="22" height="130" fill="#111111"/><rect x="272" y="36" width="22" height="130" fill="#111111"/><rect x="308" y="36" width="22" height="130" fill="#111111"/><line x1="36" y1="220" x2="364" y2="220" stroke="#111111" stroke-opacity="0.2" stroke-width="1"/><text x="36" y="54" fill="#111111" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="3">NOW IN CINEMAS</text><text x="36" y="198" fill="#111111" font-family="Arial,sans-serif" font-size="26" font-weight="800">MIDNIGHT EXPRESS</text><text x="36" y="246" fill="#111111" font-family="Arial,sans-serif" font-size="12" font-weight="700" letter-spacing="2">ACTION • IMAX</text></svg>',
      showtimes: [
        { time: "3:00 PM", screen: "Screen 1 (IMAX)" },
        { time: "6:15 PM", screen: "Screen 4 (2D)" },
        { time: "9:30 PM", screen: "Screen 1 (IMAX)" }
      ]
    },
    {
      id: "kite-over-kyoto",
      title: "Kite Over Kyoto",
      genre: "Animation",
      rating: "G",
      format: "2D Laser",
      price: 11.0,
      poster: "../assets/posters/kite-over-kyoto.svg",
      fallbackSvg:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280"><rect width="400" height="280" fill="#202024"/><circle cx="290" cy="100" r="56" fill="none" stroke="#FFCC00" stroke-width="10"/><circle cx="290" cy="100" r="24" fill="#FFFFFF"/><line x1="36" y1="220" x2="364" y2="220" stroke="#3F3F46" stroke-width="1"/><text x="36" y="54" fill="#FFCC00" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="3">FAMILY MATINEE</text><text x="36" y="198" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="26" font-weight="800">KITE OVER KYOTO</text><text x="36" y="246" fill="#A1A1AA" font-family="Arial,sans-serif" font-size="12" letter-spacing="2">ANIMATION • 2D LASER</text></svg>',
      showtimes: [
        { time: "11:30 AM", screen: "Screen 2 (2D)" },
        { time: "2:15 PM", screen: "Screen 3 (2D)" },
        { time: "5:00 PM", screen: "Screen 2 (2D)" }
      ]
    },
    {
      id: "silent-signal",
      title: "Silent Signal",
      genre: "Thriller",
      rating: "R",
      format: "Dolby Atmos",
      price: 13.5,
      poster: "../assets/posters/silent-signal.svg",
      fallbackSvg:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280"><rect width="400" height="280" fill="#111111"/><rect x="224" y="46" width="130" height="10" fill="#FFCC00"/><rect x="224" y="72" width="96" height="10" fill="#FFFFFF"/><rect x="224" y="98" width="130" height="10" fill="#FFCC00"/><rect x="224" y="124" width="68" height="10" fill="#FFFFFF"/><line x1="36" y1="220" x2="364" y2="220" stroke="#27272A" stroke-width="1"/><text x="36" y="54" fill="#A1A1AA" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="3">LIMITED RUN</text><text x="36" y="198" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="26" font-weight="800">SILENT SIGNAL</text><text x="36" y="246" fill="#FFCC00" font-family="Arial,sans-serif" font-size="12" letter-spacing="2">MYSTERY • DOLBY ATMOS</text></svg>',
      showtimes: [
        { time: "4:30 PM", screen: "Screen 4 (Atmos)" },
        { time: "7:30 PM", screen: "Screen 4 (Atmos)" },
        { time: "10:15 PM", screen: "Screen 4 (Atmos)" }
      ]
    }
  ];

  const state = {
    movieId: "solaris-nine",
    date: "Today",
    time: "5:30 PM",
    seats: ["C4", "C5"],
    name: "",
    email: "",
    phone: "",
    delivery: "email-sms",
    addons: [],
    promoCode: "",
    holdSecondsRemaining: 600
  };

  let holdIntervalId = null;

  function svgToDataUri(svgString) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
  }

  function getSelectedMovie() {
    return MOVIES.find((m) => m.id === state.movieId) || MOVIES[0];
  }

  function getSelectedSlot(movie) {
    return movie.showtimes.find((s) => s.time === state.time) || movie.showtimes[0];
  }

  function loadInitialDraft() {
    let savedDraft = null;
    try {
      const raw = localStorage.getItem(CHECKOUT_DRAFT_KEY);
      if (raw) savedDraft = JSON.parse(raw);
    } catch {
      savedDraft = null;
    }

    if (savedDraft && typeof savedDraft === "object") {
      if (MOVIES.some((m) => m.id === savedDraft.movieId)) {
        state.movieId = savedDraft.movieId;
      }
      if (DATES.includes(savedDraft.date)) {
        state.date = savedDraft.date;
      }
      if (typeof savedDraft.time === "string" && savedDraft.time) {
        state.time = savedDraft.time;
      }
      if (Array.isArray(savedDraft.seats) && savedDraft.seats.length > 0) {
        state.seats = savedDraft.seats;
      }
      if (typeof savedDraft.name === "string") state.name = savedDraft.name;
      if (typeof savedDraft.email === "string") state.email = savedDraft.email;
      if (typeof savedDraft.phone === "string") state.phone = savedDraft.phone;
      if (typeof savedDraft.delivery === "string") state.delivery = savedDraft.delivery;
      if (Array.isArray(savedDraft.addons)) state.addons = savedDraft.addons;
      if (typeof savedDraft.promoCode === "string") state.promoCode = savedDraft.promoCode;
    }

    const params = new URLSearchParams(window.location.search);
    const paramMovie = params.get("movie");
    const paramDate = params.get("date");
    const paramTime = params.get("time");
    const paramSeats = params.get("seats");

    if (paramMovie && MOVIES.some((m) => m.id === paramMovie)) {
      state.movieId = paramMovie;
    }
    if (paramDate && DATES.includes(paramDate)) {
      state.date = paramDate;
    }
    if (paramTime) {
      state.time = paramTime;
    }
    if (paramSeats) {
      const parsedSeats = paramSeats
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      if (parsedSeats.length > 0) {
        state.seats = parsedSeats;
      }
    }

    const movie = getSelectedMovie();
    state.time = getSelectedSlot(movie).time;
  }

  function calculateTotals() {
    const movie = getSelectedMovie();
    const ticketCount = state.seats.length;
    const ticketsSubtotal = ticketCount * movie.price;
    const addonsTotal = state.addons.reduce((sum, item) => sum + item.price, 0);

    let discount = 0;
    let discountLabel = "";
    const code = state.promoCode.trim().toUpperCase();

    if (code === "HALIDE10") {
      discount = Number((ticketsSubtotal * 0.1).toFixed(2));
      discountLabel = "Promo (HALIDE10 — 10% off)";
    } else if (code === "MOVIE5" && ticketsSubtotal >= 15) {
      discount = 5.0;
      discountLabel = "Promo (MOVIE5 — $5.00 off)";
    }

    const total = Math.max(0, ticketsSubtotal + addonsTotal + BOOKING_FEE - discount);

    return {
      movie,
      ticketCount,
      ticketsSubtotal,
      addonsTotal,
      fee: BOOKING_FEE,
      discount,
      discountLabel,
      total
    };
  }

  function renderSummary() {
    const totals = calculateTotals();
    const { movie } = totals;
    const slot = getSelectedSlot(movie);

    const posterEl = document.getElementById("summary-poster");
    if (posterEl) {
      posterEl.alt = `${movie.title} poster`;
      posterEl.onerror = () => {
        posterEl.onerror = null;
        posterEl.src = svgToDataUri(movie.fallbackSvg);
      };
      posterEl.src = movie.poster;
    }

    const badgeEl = document.getElementById("summary-badge");
    const titleEl = document.getElementById("summary-movie-title");
    const metaEl = document.getElementById("summary-movie-meta");
    if (badgeEl) badgeEl.textContent = `${movie.rating} • ${movie.format}`;
    if (titleEl) titleEl.textContent = movie.title;
    if (metaEl) metaEl.textContent = `${state.date} • ${slot.time} • ${slot.screen}`;

    const seatsCountEl = document.getElementById("summary-seats-count");
    const chipsEl = document.getElementById("summary-seat-chips");
    if (seatsCountEl) {
      seatsCountEl.textContent = `${totals.ticketCount} ${totals.ticketCount === 1 ? "ticket" : "tickets"}`;
    }
    if (chipsEl) {
      chipsEl.innerHTML = state.seats
        .map((seat) => `<span class="seat-chip">${escapeHtml(seat)}</span>`)
        .join("");
    }

    const ticketsLabel = document.getElementById("summary-tickets-label");
    const ticketsPrice = document.getElementById("summary-tickets-price");
    if (ticketsLabel) {
      ticketsLabel.textContent = `Tickets (${totals.ticketCount} × ${formatMoney(movie.price)})`;
    }
    if (ticketsPrice) {
      ticketsPrice.textContent = formatMoney(totals.ticketsSubtotal);
    }

    const addonsRow = document.getElementById("summary-addons-row");
    const addonsLabel = document.getElementById("summary-addons-label");
    const addonsPrice = document.getElementById("summary-addons-price");
    if (addonsRow && addonsLabel && addonsPrice) {
      if (state.addons.length > 0) {
        addonsRow.hidden = false;
        addonsLabel.textContent = `Concessions (${state.addons.length})`;
        addonsPrice.textContent = formatMoney(totals.addonsTotal);
      } else {
        addonsRow.hidden = true;
      }
    }

    const feePrice = document.getElementById("summary-fee-price");
    if (feePrice) feePrice.textContent = formatMoney(totals.fee);

    const discountRow = document.getElementById("summary-discount-row");
    const discountLabel = document.getElementById("summary-discount-label");
    const discountPrice = document.getElementById("summary-discount-price");
    if (discountRow && discountLabel && discountPrice) {
      if (totals.discount > 0) {
        discountRow.hidden = false;
        discountLabel.textContent = totals.discountLabel;
        discountPrice.textContent = `-${formatMoney(totals.discount)}`;
      } else {
        discountRow.hidden = true;
      }
    }

    const totalEl = document.getElementById("summary-total");
    if (totalEl) totalEl.textContent = formatMoney(totals.total);

    const qtyValueEl = document.getElementById("seat-qty-value");
    const minusBtn = document.getElementById("seat-qty-minus");
    const plusBtn = document.getElementById("seat-qty-plus");
    if (qtyValueEl) qtyValueEl.textContent = String(state.seats.length);
    if (minusBtn) minusBtn.disabled = state.seats.length <= 1;
    if (plusBtn) plusBtn.disabled = state.seats.length >= SEAT_POOL.length;
  }

  function initHoldTimer() {
    const card = document.getElementById("hold-timer-card");
    const display = document.getElementById("hold-timer");
    const refreshBtn = document.getElementById("hold-refresh-btn");
    if (!card || !display || !refreshBtn) return;

    const renderTick = () => {
      const mins = Math.floor(state.holdSecondsRemaining / 60);
      const secs = state.holdSecondsRemaining % 60;
      display.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

      card.classList.toggle("is-warning", state.holdSecondsRemaining > 0 && state.holdSecondsRemaining <= 60);
      card.classList.toggle("is-expired", state.holdSecondsRemaining === 0);
      refreshBtn.hidden = state.holdSecondsRemaining > 0;
    };

    const startCountdown = () => {
      if (holdIntervalId) clearInterval(holdIntervalId);
      renderTick();
      holdIntervalId = setInterval(() => {
        if (state.holdSecondsRemaining > 0) {
          state.holdSecondsRemaining -= 1;
          renderTick();
        } else {
          clearInterval(holdIntervalId);
          holdIntervalId = null;
        }
      }, 1000);
    };

    refreshBtn.addEventListener("click", () => {
      state.holdSecondsRemaining = 600;
      startCountdown();
    });

    startCountdown();
  }

  function initScreeningSwitcher() {
    const toggleBtn = document.getElementById("toggle-demo-switcher");
    const panel = document.getElementById("screening-switcher");
    const movieSelect = document.getElementById("switcher-movie");
    const dateSelect = document.getElementById("switcher-date");
    const timeSelect = document.getElementById("switcher-time");
    const minusBtn = document.getElementById("seat-qty-minus");
    const plusBtn = document.getElementById("seat-qty-plus");

    if (!toggleBtn || !panel || !movieSelect || !dateSelect || !timeSelect) return;

    movieSelect.innerHTML = MOVIES.map(
      (m) => `<option value="${m.id}">${escapeHtml(m.title)} (${formatMoney(m.price)})</option>`
    ).join("");

    dateSelect.innerHTML = DATES.map(
      (d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`
    ).join("");

    const populateTimes = () => {
      const movie = getSelectedMovie();
      timeSelect.innerHTML = movie.showtimes
        .map((s) => `<option value="${escapeHtml(s.time)}">${escapeHtml(s.time)} — ${escapeHtml(s.screen)}</option>`)
        .join("");
      if (!movie.showtimes.some((s) => s.time === state.time)) {
        state.time = movie.showtimes[0].time;
      }
      timeSelect.value = state.time;
    };

    movieSelect.value = state.movieId;
    dateSelect.value = state.date;
    populateTimes();

    toggleBtn.addEventListener("click", () => {
      const nextHidden = !panel.hidden;
      panel.hidden = nextHidden;
      toggleBtn.setAttribute("aria-expanded", String(!nextHidden));
      toggleBtn.textContent = nextHidden ? "Change Show" : "Done";
    });

    movieSelect.addEventListener("change", () => {
      state.movieId = movieSelect.value;
      populateTimes();
      renderSummary();
      revalidatePromoSilent();
    });

    dateSelect.addEventListener("change", () => {
      state.date = dateSelect.value;
      renderSummary();
    });

    timeSelect.addEventListener("change", () => {
      state.time = timeSelect.value;
      renderSummary();
    });

    if (minusBtn) {
      minusBtn.addEventListener("click", () => {
        if (state.seats.length > 1) {
          state.seats = state.seats.slice(0, state.seats.length - 1);
          renderSummary();
          revalidatePromoSilent();
        }
      });
    }

    if (plusBtn) {
      plusBtn.addEventListener("click", () => {
        if (state.seats.length < SEAT_POOL.length) {
          const nextSeat = SEAT_POOL.find((s) => !state.seats.includes(s)) || `E${state.seats.length + 1}`;
          state.seats = [...state.seats, nextSeat];
          renderSummary();
          revalidatePromoSilent();
        }
      });
    }
  }

  function revalidatePromoSilent() {
    const feedback = document.getElementById("promo-feedback");
    if (!state.promoCode || !feedback) return;
    const totals = calculateTotals();
    if (totals.discount > 0) {
      feedback.textContent = `Applied ${state.promoCode.toUpperCase()} — saved ${formatMoney(totals.discount)}.`;
      feedback.className = "promo-feedback is-success";
      feedback.hidden = false;
    } else if (state.promoCode.trim().toUpperCase() === "MOVIE5") {
      feedback.textContent = "MOVIE5 requires at least $15.00 in tickets.";
      feedback.className = "promo-feedback is-error";
      feedback.hidden = false;
    }
  }

  function initPromoCode() {
    const input = document.getElementById("promo-code-input");
    const applyBtn = document.getElementById("apply-promo-btn");
    const feedback = document.getElementById("promo-feedback");
    if (!input || !applyBtn || !feedback) return;

    if (state.promoCode) {
      input.value = state.promoCode;
      revalidatePromoSilent();
    }

    const applyPromo = () => {
      const code = input.value.trim().toUpperCase();
      if (!code) {
        state.promoCode = "";
        feedback.hidden = true;
        renderSummary();
        return;
      }

      if (code !== "HALIDE10" && code !== "MOVIE5") {
        state.promoCode = "";
        feedback.textContent = "Invalid promo code. Try HALIDE10 or MOVIE5.";
        feedback.className = "promo-feedback is-error";
        feedback.hidden = false;
        renderSummary();
        return;
      }

      state.promoCode = code;
      const totals = calculateTotals();
      if (totals.discount === 0) {
        state.promoCode = "";
        feedback.textContent = "MOVIE5 requires at least $15.00 in tickets.";
        feedback.className = "promo-feedback is-error";
        feedback.hidden = false;
        renderSummary();
        return;
      }

      feedback.textContent = `Applied ${code} — you save ${formatMoney(totals.discount)}!`;
      feedback.className = "promo-feedback is-success";
      feedback.hidden = false;
      renderSummary();
    };

    applyBtn.addEventListener("click", applyPromo);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyPromo();
      }
    });
  }

  function initCheckoutForm() {
    const form = document.getElementById("checkout-form");
    const nameInput = document.getElementById("checkout-name");
    const emailInput = document.getElementById("checkout-email");
    const phoneInput = document.getElementById("checkout-phone");
    const bannerEl = document.getElementById("checkout-error-banner");
    const submitBtn = document.getElementById("continue-payment-btn");

    if (!form || !nameInput || !emailInput || !phoneInput) return;

    nameInput.value = state.name;
    emailInput.value = state.email;
    phoneInput.value = state.phone;

    const deliveryRadios = form.querySelectorAll('input[name="delivery"]');
    const syncDeliveryCards = () => {
      deliveryRadios.forEach((radio) => {
        const card = radio.closest(".delivery-option");
        if (radio.value === state.delivery) {
          radio.checked = true;
        }
        if (card) {
          card.classList.toggle("selected", radio.checked);
        }
      });
    };
    syncDeliveryCards();

    deliveryRadios.forEach((radio) => {
      radio.addEventListener("change", () => {
        state.delivery = radio.value;
        syncDeliveryCards();
      });
    });

    const addonCheckboxes = form.querySelectorAll(".addon-checkbox");
    const syncAddonStateFromDom = () => {
      const selected = [];
      addonCheckboxes.forEach((cb) => {
        const card = cb.closest(".addon-card");
        if (card) card.classList.toggle("selected", cb.checked);
        if (cb.checked) {
          selected.push({
            id: cb.dataset.addonId,
            name: cb.dataset.addonName,
            price: Number(cb.dataset.addonPrice)
          });
        }
      });
      state.addons = selected;
      renderSummary();
    };

    addonCheckboxes.forEach((cb) => {
      if (state.addons.some((a) => a.id === cb.dataset.addonId)) {
        cb.checked = true;
        const card = cb.closest(".addon-card");
        if (card) card.classList.add("selected");
      }
      cb.addEventListener("change", syncAddonStateFromDom);
    });

    const setFieldError = (input, errorId, message) => {
      const errEl = document.getElementById(errorId);
      if (message) {
        input.classList.add("has-error");
        input.setAttribute("aria-invalid", "true");
        if (errEl) {
          errEl.textContent = message;
          errEl.hidden = false;
        }
      } else {
        input.classList.remove("has-error");
        input.removeAttribute("aria-invalid");
        if (errEl) {
          errEl.textContent = "";
          errEl.hidden = true;
        }
      }
    };

    const validateName = () => {
      const val = nameInput.value.trim();
      if (!val) return "Please enter your full name.";
      if (val.length < 2) return "Name must be at least 2 characters.";
      return "";
    };

    const validateEmail = () => {
      const val = emailInput.value.trim();
      if (!val) return "Please enter your email address.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return "Please enter a valid email address.";
      return "";
    };

    const validatePhone = () => {
      const val = phoneInput.value.trim();
      const digits = val.replace(/\D/g, "");
      if (!val) return "Please enter your phone number.";
      if (digits.length < 7 || digits.length > 15) return "Enter a valid phone number (7–15 digits).";
      return "";
    };

    [
      [nameInput, "checkout-name-error", validateName],
      [emailInput, "checkout-email-error", validateEmail],
      [phoneInput, "checkout-phone-error", validatePhone]
    ].forEach(([input, errorId, validator]) => {
      input.addEventListener("input", () => {
        setFieldError(input, errorId, "");
        if (bannerEl) bannerEl.hidden = true;
      });
      input.addEventListener("blur", () => {
        if (input.value.trim()) {
          setFieldError(input, errorId, validator());
        }
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameErr = validateName();
      const emailErr = validateEmail();
      const phoneErr = validatePhone();

      setFieldError(nameInput, "checkout-name-error", nameErr);
      setFieldError(emailInput, "checkout-email-error", emailErr);
      setFieldError(phoneInput, "checkout-phone-error", phoneErr);

      const firstInvalid = [
        [nameErr, nameInput],
        [emailErr, emailInput],
        [phoneErr, phoneInput]
      ].find(([err]) => Boolean(err));

      if (firstInvalid) {
        if (bannerEl) bannerEl.hidden = false;
        firstInvalid[1].focus();
        return;
      }

      if (bannerEl) bannerEl.hidden = true;

      state.name = nameInput.value.trim();
      state.email = emailInput.value.trim();
      state.phone = phoneInput.value.trim();

      const totals = calculateTotals();
      const slot = getSelectedSlot(totals.movie);

      const draftPayload = {
        movieId: totals.movie.id,
        movieTitle: totals.movie.title,
        rating: totals.movie.rating,
        format: totals.movie.format,
        poster: totals.movie.poster,
        date: state.date,
        time: slot.time,
        screen: slot.screen,
        seats: state.seats,
        ticketPrice: totals.movie.price,
        ticketsSubtotal: totals.ticketsSubtotal,
        addons: state.addons,
        addonsTotal: totals.addonsTotal,
        fee: totals.fee,
        promoCode: state.promoCode,
        discount: totals.discount,
        total: totals.total,
        name: state.name,
        email: state.email,
        phone: state.phone,
        delivery: state.delivery,
        updatedAt: new Date().toISOString()
      };

      try {
        localStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draftPayload));
      } catch {
        // Ignore storage errors in restricted environments
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = "<span>Proceeding to Payment...</span>";
      }

      // Resolves to pages/payment.html since checkout.html is inside pages/
      window.location.href = "payment.html";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadInitialDraft();
    initHoldTimer();
    initScreeningSwitcher();
    initPromoCode();
    initCheckoutForm();
    renderSummary();
  });
})();