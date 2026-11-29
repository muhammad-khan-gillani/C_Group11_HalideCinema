/**
 * ==========================================================================
 * Halide Cinema — Movies Page Script (js/movies.js)
 * ==========================================================================
 * Responsibilities:
 * 1. Populate filter dropdowns (Language, Genre, Format, Age Rating) from HALIDE_MOVIES.
 * 2. Restore & persist active tab ("now" | "soon") and filter selections in localStorage.
 * 3. Filter movies and render the 2-column poster grid with Book and View buttons.
 * 4. Handle zero-match state cleanly with "No Movies Found", "Clear Filters",
 *    and a "You might also like" grid of 4 alternative movies.
 */

(function () {
  "use strict";

  const STORAGE_KEY = "halide_movies_state";

  const DEFAULT_STATE = {
    status: "now",
    language: "all",
    genre: "all",
    format: "all",
    ageRating: "all"
  };

  let state = Object.assign({}, DEFAULT_STATE);

  // DOM References
  const tabButtons = document.querySelectorAll(".halide-tab-btn");
  const filterLanguage = document.getElementById("filterLanguage");
  const filterGenre = document.getElementById("filterGenre");
  const filterFormat = document.getElementById("filterFormat");
  const filterAgeRating = document.getElementById("filterAgeRating");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const clearFiltersEmptyBtn = document.getElementById("clearFiltersEmptyBtn");
  const activeFiltersBadge = document.getElementById("activeFiltersBadge");
  const moviesResultCount = document.getElementById("moviesResultCount");
  const moviesGrid = document.getElementById("moviesGrid");
  const moviesEmptyState = document.getElementById("moviesEmptyState");
  const moviesFallbackGrid = document.getElementById("moviesFallbackGrid");

  /**
   * Extracts sorted unique values for a scalar property from HALIDE_MOVIES.
   */
  function getUniqueOptions(field) {
    const seen = new Set();
    HALIDE_MOVIES.forEach(function (movie) {
      if (movie[field]) {
        seen.add(movie[field]);
      }
    });
    return Array.from(seen).sort();
  }

  /**
   * Appends <option> elements to a <select> dropdown.
   */
  function populateSelect(selectEl, values) {
    values.forEach(function (val) {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = val;
      selectEl.appendChild(opt);
    });
  }

  /**
   * Loads saved tab & filter state from localStorage, validating values.
   */
  function loadState() {
    const saved = window.HalideApp.readStorage(STORAGE_KEY, null);
    if (!saved || typeof saved !== "object") return;

    state.status = saved.status === "soon" ? "soon" : "now";
    state.language = typeof saved.language === "string" ? saved.language : "all";
    state.genre = typeof saved.genre === "string" ? saved.genre : "all";
    state.format = typeof saved.format === "string" ? saved.format : "all";
    state.ageRating = typeof saved.ageRating === "string" ? saved.ageRating : "all";
  }

  /**
   * Persists current tab and filters to localStorage.
   */
  function saveState() {
    window.HalideApp.writeStorage(STORAGE_KEY, state);
  }

  /**
   * Syncs UI tabs and select controls with the current state object.
   */
  function syncControlsToState() {
    tabButtons.forEach(function (btn) {
      const isActive = btn.dataset.status === state.status;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    filterLanguage.value = hasOption(filterLanguage, state.language) ? state.language : "all";
    filterGenre.value = hasOption(filterGenre, state.genre) ? state.genre : "all";
    filterFormat.value = hasOption(filterFormat, state.format) ? state.format : "all";
    filterAgeRating.value = hasOption(filterAgeRating, state.ageRating) ? state.ageRating : "all";

    // Update mobile filter count badge
    const activeCount = [
      state.language !== "all",
      state.genre !== "all",
      state.format !== "all",
      state.ageRating !== "all"
    ].filter(Boolean).length;

    if (activeFiltersBadge) {
      activeFiltersBadge.textContent = String(activeCount);
      activeFiltersBadge.classList.toggle("d-none", activeCount === 0);
    }
  }

  function hasOption(selectEl, val) {
    return Array.from(selectEl.options).some(function (opt) {
      return opt.value === val;
    });
  }

  /**
   * Applies active tab + all 4 filter dropdowns together (AND logic).
   */
  function getFilteredMovies() {
    return HALIDE_MOVIES.filter(function (movie) {
      if (movie.status !== state.status) return false;
      if (state.language !== "all" && movie.language !== state.language) return false;
      if (state.genre !== "all" && movie.genre !== state.genre) return false;
      if (state.format !== "all" && !movie.format.includes(state.format)) return false;
      if (state.ageRating !== "all" && movie.ageRating !== state.ageRating) return false;
      return true;
    });
  }

  /**
   * Selects 4 fallback movies for "You might also like" when filters match nothing.
   * Prioritizes movies in the active tab, then tops up from the full catalog.
   */
  function getFallbackRecommendations() {
    const sameTab = HALIDE_MOVIES.filter(function (m) {
      return m.status === state.status;
    });
    const otherTab = HALIDE_MOVIES.filter(function (m) {
      return m.status !== state.status;
    });
    return sameTab.concat(otherTab).slice(0, 4);
  }

  /**
   * Renders the movie grid or the empty-state recovery view.
   */
  function renderMovies() {
    const filtered = getFilteredMovies();
    const statusLabel = state.status === "now" ? "Now Showing" : "Coming Soon";

    if (filtered.length > 0) {
      moviesResultCount.textContent =
        "Showing " + filtered.length + " " + statusLabel + (filtered.length === 1 ? " movie" : " movies");
      moviesGrid.innerHTML = filtered
        .map(function (movie) {
          return window.HalideApp.createMovieCardHtml(movie);
        })
        .join("");
      moviesGrid.classList.remove("d-none");
      moviesEmptyState.classList.add("d-none");
      moviesFallbackGrid.innerHTML = "";
    } else {
      moviesResultCount.textContent = "Showing 0 " + statusLabel + " movies";
      moviesGrid.innerHTML = "";
      moviesGrid.classList.add("d-none");

      const recommendations = getFallbackRecommendations();
      moviesFallbackGrid.innerHTML = recommendations
        .map(function (movie) {
          return window.HalideApp.createMovieCardHtml(movie);
        })
        .join("");
      moviesEmptyState.classList.remove("d-none");
    }
  }

  /**
   * Resets the 4 filter dropdowns while preserving the selected release tab.
   */
  function clearFilters() {
    state.language = "all";
    state.genre = "all";
    state.format = "all";
    state.ageRating = "all";
    saveState();
    syncControlsToState();
    renderMovies();
  }

  /**
   * Wires up tab clicks, keyboard tab navigation, filter changes, and reset actions.
   */
  function bindEvents() {
    tabButtons.forEach(function (btn, index) {
      btn.addEventListener("click", function () {
        state.status = btn.dataset.status === "soon" ? "soon" : "now";
        saveState();
        syncControlsToState();
        renderMovies();
      });

      // Accessible Left/Right arrow switching between tabs
      btn.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          const nextIndex = (index + 1) % tabButtons.length;
          tabButtons[nextIndex].focus();
          tabButtons[nextIndex].click();
        }
      });
    });

    [
      { el: filterLanguage, key: "language" },
      { el: filterGenre, key: "genre" },
      { el: filterFormat, key: "format" },
      { el: filterAgeRating, key: "ageRating" }
    ].forEach(function (binding) {
      binding.el.addEventListener("change", function () {
        state[binding.key] = binding.el.value;
        saveState();
        syncControlsToState();
        renderMovies();
      });
    });

    if (resetFiltersBtn) {
      resetFiltersBtn.addEventListener("click", clearFilters);
    }
    if (clearFiltersEmptyBtn) {
      clearFiltersEmptyBtn.addEventListener("click", clearFilters);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    window.HalideApp.initSharedHeader();

    populateSelect(filterLanguage, getUniqueOptions("language"));
    populateSelect(filterGenre, getUniqueOptions("genre"));
    populateSelect(filterAgeRating, ["G", "PG", "PG-13", "16+", "18+"].filter(function (rating) {
      return HALIDE_MOVIES.some(function (m) {
        return m.ageRating === rating;
      });
    }));

    loadState();
    syncControlsToState();
    bindEvents();
    renderMovies();
  });
})();
