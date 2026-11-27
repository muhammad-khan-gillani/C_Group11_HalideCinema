/**
 * ==========================================================================
 * Halide Cinema — Movie Details Page Script (js/movie-details.js)
 * ==========================================================================
 * Responsibilities:
 * 1. Read ?id= from URL and look up the movie in HALIDE_MOVIES.
 * 2. Handle invalid/missing IDs with "Movie not found", "Browse All Movies",
 *    and a grid of other available movies.
 * 3. Render poster, metadata ("Rating ★ X, Duration Y, Genre"), synopsis,
 *    Book Tickets link (?movie=id), and Cast & Crew circular avatars.
 * 4. Persist Watchlist toggle and Recently Viewed strip in localStorage.
 * 5. Provide a Ticket Price Estimator (1–10 seats × format) with validation.
 * 6. Drive the interactive Trailer Modal preview player.
 */

(function () {
  "use strict";

  const WATCHLIST_KEY = "halide_watchlist";
  const RECENTLY_VIEWED_KEY = "halide_recently_viewed";
  const AVATAR_PALETTE = ["#F5B841", "#60A5FA", "#34D399", "#F472B6", "#A78BFA", "#FB923C"];

  const detailsContainer = document.getElementById("movieDetailsContainer");
  const notFoundContainer = document.getElementById("movieNotFoundContainer");
  const notFoundReason = document.getElementById("movieNotFoundReason");
  const notFoundGrid = document.getElementById("notFoundOtherMoviesGrid");
  const recentlyViewedSection = document.getElementById("recentlyViewedSection");
  const recentlyViewedStrip = document.getElementById("recentlyViewedStrip");
  const clearRecentBtn = document.getElementById("clearRecentBtn");

  let trailerTimerId = null;
  let trailerElapsed = 0;
  let trailerPlaying = false;
  const TRAILER_DURATION = 15;

  /**
   * Computes 1-2 uppercase initials for circular Cast & Crew avatars.
   */
  function getInitials(name) {
    const clean = String(name || "")
      .replace(/\(.*?\)/g, "")
      .trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  /**
   * Deterministic color from a person's name so avatars look distinct yet consistent.
   */
  function getAvatarColor(name) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_PALETTE.length;
    }
    return AVATAR_PALETTE[Math.abs(hash)];
  }

  function getWatchlistIds() {
    const list = window.HalideApp.readStorage(WATCHLIST_KEY, []);
    return Array.isArray(list) ? list.map(Number) : [];
  }

  function isInWatchlist(movieId) {
    return getWatchlistIds().includes(Number(movieId));
  }

  function toggleWatchlist(movieId) {
    const idNum = Number(movieId);
    const list = getWatchlistIds();
    const idx = list.indexOf(idNum);
    let added = false;

    if (idx === -1) {
      list.unshift(idNum);
      added = true;
    } else {
      list.splice(idx, 1);
      added = false;
    }

    window.HalideApp.writeStorage(WATCHLIST_KEY, list);
    return added;
  }

  /**
   * Records current movie in Recently Viewed localStorage (max 6 entries, newest first).
   */
  function recordRecentlyViewed(movieId) {
    const idNum = Number(movieId);
    const existing = window.HalideApp.readStorage(RECENTLY_VIEWED_KEY, []);
    const normalized = Array.isArray(existing) ? existing.map(Number) : [];
    const updated = [idNum].concat(
      normalized.filter(function (id) {
        return id !== idNum;
      })
    ).slice(0, 6);
    window.HalideApp.writeStorage(RECENTLY_VIEWED_KEY, updated);
  }

  /**
   * Renders the Recently Viewed strip at the bottom of the page.
   */
  function renderRecentlyViewed(excludeMovieId) {
    const storedIds = window.HalideApp.readStorage(RECENTLY_VIEWED_KEY, []);
    if (!Array.isArray(storedIds) || storedIds.length === 0) {
      recentlyViewedSection.classList.add("d-none");
      return;
    }

    const recentMovies = storedIds
      .map(function (id) {
        return HALIDE_MOVIES.find(function (m) {
          return Number(m.id) === Number(id);
        });
      })
      .filter(function (movie) {
        return movie && Number(movie.id) !== Number(excludeMovieId);
      })
      .slice(0, 4);

    if (recentMovies.length === 0) {
      recentlyViewedSection.classList.add("d-none");
      return;
    }

    recentlyViewedStrip.innerHTML = recentMovies
      .map(function (movie) {
        const posterSrc = window.HalideApp.resolveAssetPath(movie.poster);
        return (
          '<div class="col">' +
          '  <a href="movie-details.html?id=' + encodeURIComponent(movie.id) + '" class="halide-recent-card">' +
          '    <img src="' + window.HalideApp.escapeHtml(posterSrc) + '" alt="' + window.HalideApp.escapeHtml(movie.posterAlt) + '" class="halide-recent-thumb" />' +
          '    <div class="min-w-0">' +
          '      <p class="fw-bold mb-0 text-truncate small">' + window.HalideApp.escapeHtml(movie.title) + "</p>" +
          '      <p class="halide-muted mb-0 small">&#9733; ' + movie.rating.toFixed(1) + " &middot; " + window.HalideApp.escapeHtml(movie.genre) + "</p>" +
          "    </div>" +
          "  </a>" +
          "</div>"
        );
      })
      .join("");

    recentlyViewedSection.classList.remove("d-none");
  }

  /**
   * Renders the "Movie not found" error state plus 4 recommended movies.
   */
  function renderNotFound(rawId) {
    document.title = "Movie Not Found | Halide Cinema";
    detailsContainer.innerHTML = "";
    detailsContainer.classList.add("d-none");

    if (rawId) {
      notFoundReason.textContent =
        'No film with ID "' + rawId + '" exists in our current Halide Cinema lineup.';
    } else {
      notFoundReason.textContent =
        "No movie ID was provided in the address bar. Pick a film below or browse the full schedule.";
    }

    const otherMovies = HALIDE_MOVIES.slice(0, 4);
    notFoundGrid.innerHTML = otherMovies
      .map(function (movie) {
        return window.HalideApp.createMovieCardHtml(movie);
      })
      .join("");

    notFoundContainer.classList.remove("d-none");
  }

  /**
   * Builds the Cast & Crew row of circular avatars (Director + Cast).
   */
  function buildCastRowHtml(movie) {
    const people = [{ name: movie.director, role: "Director" }].concat(
      movie.cast.map(function (actorName) {
        return { name: actorName, role: "Cast" };
      })
    );

    return people
      .map(function (person) {
        const initials = getInitials(person.name);
        const bgColor = getAvatarColor(person.name);
        return (
          '<div class="halide-cast-item">' +
          '  <div class="halide-avatar" style="background-color: ' + bgColor + ';" aria-hidden="true">' +
               window.HalideApp.escapeHtml(initials) +
          "  </div>" +
          '  <p class="small fw-semibold mb-0">' + window.HalideApp.escapeHtml(person.name) + "</p>" +
          '  <p class="halide-muted mb-0" style="font-size: 0.75rem;">' + window.HalideApp.escapeHtml(person.role) + "</p>" +
          "</div>"
        );
      })
      .join("");
  }

  /**
   * Renders full Movie Details UI for a valid movie object.
   */
  function renderMovieDetails(movie) {
    document.title = movie.title + " | Halide Cinema";
    notFoundContainer.classList.add("d-none");
    detailsContainer.classList.remove("d-none");

    const posterSrc = window.HalideApp.resolveAssetPath(movie.poster);
    const saved = isInWatchlist(movie.id);
    const statusText = movie.status === "now" ? "Now Showing" : "Coming Soon";
    const formatOptionsHtml = movie.format
      .map(function (fmt) {
        const extra = window.HalideApp.getFormatSurcharge(fmt);
        const label = extra > 0 ? fmt + " (+" + window.HalideApp.formatPKR(extra) + ")" : fmt + " (Standard)";
        return '<option value="' + window.HalideApp.escapeHtml(fmt) + '">' + window.HalideApp.escapeHtml(label) + "</option>";
      })
      .join("");

    detailsContainer.innerHTML =
      '<nav aria-label="Breadcrumb" class="mb-4">' +
      '  <ol class="breadcrumb mb-0 small">' +
      '    <li class="breadcrumb-item"><a href="movies.html" class="text-warning text-decoration-none">Movies</a></li>' +
      '    <li class="breadcrumb-item active text-light" aria-current="page">' + window.HalideApp.escapeHtml(movie.title) + "</li>" +
      "  </ol>" +
      "</nav>" +

      '<div class="row g-4 g-lg-5 align-items-start">' +
      '  <div class="col-12 col-md-5 col-lg-4">' +
      '    <div class="halide-detail-poster-wrap shadow-lg">' +
      '      <img src="' + window.HalideApp.escapeHtml(posterSrc) + '" alt="' + window.HalideApp.escapeHtml(movie.posterAlt) + '" class="halide-detail-poster" />' +
      "    </div>" +
      "  </div>" +

      '  <div class="col-12 col-md-7 col-lg-8">' +
      '    <div class="d-flex flex-wrap align-items-center gap-2 mb-2">' +
      '      <span class="badge text-bg-warning text-dark fw-bold">' + statusText + "</span>" +
      '      <span class="halide-format-pill">' + window.HalideApp.escapeHtml(movie.year) + "</span>" +
      '      <span class="halide-format-pill">' + window.HalideApp.escapeHtml(movie.ageRating) + "</span>" +
      '      <span class="halide-format-pill">' + window.HalideApp.escapeHtml(movie.language) + "</span>" +
      "    </div>" +

      '    <h1 class="display-5 fw-bold mb-2">' + window.HalideApp.escapeHtml(movie.title) + "</h1>" +
      '    <p class="fst-italic halide-muted mb-3">' + window.HalideApp.escapeHtml(movie.tagline) + "</p>" +

      '    <div class="halide-meta-strip mb-4" aria-label="Movie key facts">' +
      '      <span class="halide-meta-chip halide-meta-chip-gold">Rating &#9733; ' + movie.rating.toFixed(1) + "</span>" +
      '      <span class="halide-meta-chip">Duration ' + window.HalideApp.escapeHtml(movie.duration) + "</span>" +
      '      <span class="halide-meta-chip">Genre: ' + window.HalideApp.escapeHtml(movie.genre) + "</span>" +
      '      <span class="halide-meta-chip">Formats: ' + window.HalideApp.escapeHtml(movie.format.join(" / ")) + "</span>" +
      "    </div>" +

      '    <div class="d-flex flex-wrap gap-2 mb-4">' +
      '      <a href="showtimes.html?movie=' + encodeURIComponent(movie.id) + '" class="btn halide-btn-primary btn-lg px-4">Book Tickets</a>' +
      '      <button id="openTrailerBtn" type="button" class="btn halide-btn-outline btn-lg px-4" data-bs-toggle="modal" data-bs-target="#trailerModal">Watch Trailer</button>' +
      '      <button id="watchlistToggleBtn" type="button" class="btn halide-btn-outline btn-lg px-4 halide-watchlist-btn ' + (saved ? "is-saved" : "") + '" aria-pressed="' + (saved ? "true" : "false") + '">' +
               (saved ? "&#10003; In Watchlist" : "+ Add to Watchlist") +
      "      </button>" +
      "    </div>" +

      '    <section class="mb-4" aria-label="Synopsis">' +
      '      <h2 class="h5 fw-bold mb-2">Synopsis</h2>' +
      '      <p class="halide-muted lh-lg mb-0">' + window.HalideApp.escapeHtml(movie.synopsis) + "</p>" +
      "    </section>" +

      '    <section class="mb-4" aria-label="Cast and Crew">' +
      '      <h2 class="h5 fw-bold mb-3">Cast &amp; Crew</h2>' +
      '      <div class="d-flex flex-wrap gap-3">' + buildCastRowHtml(movie) + "</div>" +
      "    </section>" +

      '    <section class="halide-panel p-3 p-md-4" aria-label="Ticket Price Estimator">' +
      '      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">' +
      '        <h2 class="h5 fw-bold mb-0">Ticket Price Estimator</h2>' +
      '        <span class="small halide-muted">Base ticket: <strong class="text-light">' + window.HalideApp.formatPKR(movie.price) + "</strong></span>" +
      "      </div>" +

      '      <div class="row g-3 align-items-end">' +
      '        <div class="col-12 col-sm-5">' +
      '          <label for="estimatorSeatsInput" class="form-label small fw-semibold halide-muted">Seats (1–10)</label>' +
      '          <div class="input-group">' +
      '            <button id="seatsDecrementBtn" class="btn halide-btn-outline" type="button" aria-label="Decrease seats">&minus;</button>' +
      '            <input id="estimatorSeatsInput" type="number" class="form-control halide-input text-center" min="1" max="10" step="1" value="2" aria-describedby="estimatorErrorMsg" />' +
      '            <button id="seatsIncrementBtn" class="btn halide-btn-outline" type="button" aria-label="Increase seats">+</button>' +
      "          </div>" +
      "        </div>" +

      '        <div class="col-12 col-sm-4">' +
      '          <label for="estimatorFormatSelect" class="form-label small fw-semibold halide-muted">Format</label>' +
      '          <select id="estimatorFormatSelect" class="form-select halide-select">' + formatOptionsHtml + "</select>" +
      "        </div>" +

      '        <div class="col-12 col-sm-3 text-sm-end">' +
      '          <p class="small halide-muted mb-0">Estimated Total</p>' +
      '          <p id="estimatorTotalOutput" class="h4 fw-bold text-warning mb-0" aria-live="polite"></p>' +
      "        </div>" +
      "      </div>" +

      '      <p id="estimatorBreakdownMsg" class="small halide-muted mt-3 mb-0"></p>' +
      '      <p id="estimatorErrorMsg" class="small text-danger mt-2 mb-0 d-none" role="alert"></p>' +
      "    </section>" +
      "  </div>" +
      "</div>";

    bindMovieInteractions(movie);
    setupTrailerModal(movie);
  }

  /**
   * Wires up Watchlist button and Ticket Price Estimator validation/calculation.
   */
  function bindMovieInteractions(movie) {
    const watchlistBtn = document.getElementById("watchlistToggleBtn");
    if (watchlistBtn) {
      watchlistBtn.addEventListener("click", function () {
        const added = toggleWatchlist(movie.id);
        watchlistBtn.classList.toggle("is-saved", added);
        watchlistBtn.setAttribute("aria-pressed", added ? "true" : "false");
        watchlistBtn.innerHTML = added ? "&#10003; In Watchlist" : "+ Add to Watchlist";
      });
    }

    const seatsInput = document.getElementById("estimatorSeatsInput");
    const decBtn = document.getElementById("seatsDecrementBtn");
    const incBtn = document.getElementById("seatsIncrementBtn");
    const formatSelect = document.getElementById("estimatorFormatSelect");
    const totalOutput = document.getElementById("estimatorTotalOutput");
    const breakdownMsg = document.getElementById("estimatorBreakdownMsg");
    const errorMsg = document.getElementById("estimatorErrorMsg");

    function updateEstimate() {
      const rawVal = seatsInput.value.trim();
      const seatsNum = Number(rawVal);
      const selectedFormat = formatSelect.value;
      const surcharge = window.HalideApp.getFormatSurcharge(selectedFormat);
      const unitPrice = movie.price + surcharge;

      const isValid =
        rawVal !== "" &&
        Number.isInteger(seatsNum) &&
        seatsNum >= 1 &&
        seatsNum <= 10;

      if (!isValid) {
        seatsInput.classList.add("is-invalid");
        errorMsg.textContent = "Please enter a whole number of seats between 1 and 10.";
        errorMsg.classList.remove("d-none");
        totalOutput.textContent = "—";
        breakdownMsg.textContent = "Adjust seat count to calculate your ticket total.";
        return;
      }

      seatsInput.classList.remove("is-invalid");
      errorMsg.classList.add("d-none");
      errorMsg.textContent = "";

      const total = unitPrice * seatsNum;
      totalOutput.textContent = window.HalideApp.formatPKR(total);
      breakdownMsg.textContent =
        seatsNum +
        (seatsNum === 1 ? " seat" : " seats") +
        " × " +
        selectedFormat +
        " (" +
        window.HalideApp.formatPKR(unitPrice) +
        " each)";
    }

    seatsInput.addEventListener("input", updateEstimate);
    formatSelect.addEventListener("change", updateEstimate);

    decBtn.addEventListener("click", function () {
      const current = parseInt(seatsInput.value, 10) || 1;
      if (current > 1) {
        seatsInput.value = String(current - 1);
      } else {
        seatsInput.value = "1";
      }
      updateEstimate();
    });

    incBtn.addEventListener("click", function () {
      const current = parseInt(seatsInput.value, 10) || 1;
      if (current < 10) {
        seatsInput.value = String(current + 1);
      } else {
        seatsInput.value = "10";
      }
      updateEstimate();
    });

    updateEstimate();
  }

  /**
   * Configures the interactive Trailer Modal preview stage for the current movie.
   */
  function setupTrailerModal(movie) {
    const modalEl = document.getElementById("trailerModal");
    const titleEl = document.getElementById("trailerModalLabel");
    const subEl = document.getElementById("trailerModalSub");
    const backdropImg = document.getElementById("trailerBackdropImg");
    const stageEl = document.getElementById("trailerStage");
    const captionEl = document.getElementById("trailerCaption");
    const timeLabel = document.getElementById("trailerTimeLabel");
    const progressBar = document.getElementById("trailerProgressBar");
    const playPauseBtn = document.getElementById("trailerPlayPauseBtn");
    const formatsText = document.getElementById("trailerFormatsText");
    const bookLink = document.getElementById("trailerBookLink");

    if (!modalEl) return;

    const captions = [
      movie.tagline,
      "Directed by " + movie.director + " · Starring " + movie.cast.slice(0, 2).join(", "),
      "Experience " + movie.title + " in " + movie.format.join(" & ") + " at Halide Cinema."
    ];

    titleEl.textContent = movie.title + " — Official Preview";
    subEl.textContent = movie.genre + " · " + movie.duration + " · " + movie.ageRating;
    backdropImg.src = window.HalideApp.resolveAssetPath(movie.poster);
    backdropImg.alt = movie.posterAlt;
    formatsText.textContent = movie.format.join(", ");
    bookLink.href = "showtimes.html?movie=" + encodeURIComponent(movie.id);

    function renderFrame() {
      const pct = Math.min(100, Math.round((trailerElapsed / TRAILER_DURATION) * 100));
      progressBar.style.width = pct + "%";
      const secStr = trailerElapsed < 10 ? "0" + trailerElapsed : String(trailerElapsed);
      timeLabel.textContent = "0:" + secStr + " / 0:" + TRAILER_DURATION;
      const captionIdx = Math.min(captions.length - 1, Math.floor(trailerElapsed / 5));
      captionEl.textContent = captions[captionIdx];
    }

    function stopTrailer() {
      trailerPlaying = false;
      stageEl.classList.remove("is-playing");
      playPauseBtn.textContent = "Play Preview";
      if (trailerTimerId) {
        window.clearInterval(trailerTimerId);
        trailerTimerId = null;
      }
    }

    function startTrailer() {
      if (trailerTimerId) window.clearInterval(trailerTimerId);
      trailerPlaying = true;
      stageEl.classList.add("is-playing");
      playPauseBtn.textContent = "Pause Preview";
      trailerTimerId = window.setInterval(function () {
        trailerElapsed += 1;
        if (trailerElapsed > TRAILER_DURATION) {
          trailerElapsed = 0;
        }
        renderFrame();
      }, 1000);
    }

    playPauseBtn.onclick = function () {
      if (trailerPlaying) {
        stopTrailer();
      } else {
        startTrailer();
      }
    };

    modalEl.addEventListener("shown.bs.modal", function () {
      trailerElapsed = 0;
      renderFrame();
      startTrailer();
    });

    modalEl.addEventListener("hidden.bs.modal", function () {
      stopTrailer();
      trailerElapsed = 0;
      renderFrame();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    window.HalideApp.initSharedHeader();

    const params = new URLSearchParams(window.location.search);
    const rawId = params.get("id");
    const matchedMovie = rawId
      ? HALIDE_MOVIES.find(function (m) {
          return String(m.id) === String(rawId).trim();
        })
      : null;

    if (matchedMovie) {
      recordRecentlyViewed(matchedMovie.id);
      renderMovieDetails(matchedMovie);
      renderRecentlyViewed(matchedMovie.id);
    } else {
      renderNotFound(rawId);
      renderRecentlyViewed(null);
    }

    if (clearRecentBtn) {
      clearRecentBtn.addEventListener("click", function () {
        window.HalideApp.writeStorage(RECENTLY_VIEWED_KEY, []);
        renderRecentlyViewed(matchedMovie ? matchedMovie.id : null);
      });
    }
  });
})();
