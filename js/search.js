/**
 * ==========================================================================
 * Halide Cinema — Search Results Page Script (js/search.js)
 * ==========================================================================
 * Responsibilities:
 * 1. Read ?q= from URL and search across title, genre, cast, and language.
 * 2. Score and rank matches by relevance, highlighting matched terms safely.
 * 3. Display live result count ("Found N results") and 2-column movie cards.
 * 4. Handle empty queries with a search prompt + Now Showing movies.
 * 5. Handle zero-match queries without a dead end:
 *    "No results for 'x'", "Back to Movies", "Clear Search", quick genre chips,
 *    and "Other movies you may like" (6 Now Showing movies).
 * 6. Persist recent searches in localStorage as clickable chips.
 */

(function () {
  "use strict";

  const RECENT_SEARCHES_KEY = "halide_recent_searches";
  const MAX_RECENT_SEARCHES = 6;

  // DOM References
  const pageSearchForm = document.getElementById("pageSearchForm");
  const pageSearchInput = document.getElementById("pageSearchInput");
  const recentSearchesBar = document.getElementById("recentSearchesBar");
  const recentSearchesChips = document.getElementById("recentSearchesChips");
  const clearRecentSearchesBtn = document.getElementById("clearRecentSearchesBtn");
  const searchStatusLine = document.getElementById("searchStatusLine");
  const searchResultsSection = document.getElementById("searchResultsSection");
  const searchResultsGrid = document.getElementById("searchResultsGrid");
  const emptyQuerySection = document.getElementById("emptyQuerySection");
  const emptyQueryNowGrid = document.getElementById("emptyQueryNowGrid");
  const noResultsSection = document.getElementById("noResultsSection");
  const noResultsHeading = document.getElementById("noResultsHeading");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const noResultsRecommendedGrid = document.getElementById("noResultsRecommendedGrid");

  /**
   * Escapes special RegExp characters in user search tokens.
   */
  function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /**
   * Safely highlights matching query tokens inside escaped HTML text.
   */
  function highlightText(rawText, query) {
    const text = String(rawText || "");
    const tokens = query
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .sort(function (a, b) {
        return b.length - a.length;
      });

    if (tokens.length === 0) {
      return window.HalideApp.escapeHtml(text);
    }

    const pattern = new RegExp("(" + tokens.map(escapeRegExp).join("|") + ")", "gi");
    const parts = text.split(pattern);

    return parts
      .map(function (part, idx) {
        const safePart = window.HalideApp.escapeHtml(part);
        // Odd indices from split(capturingGroup) are regex matches
        return idx % 2 === 1 ? '<mark class="halide-highlight">' + safePart + "</mark>" : safePart;
      })
      .join("");
  }

  /**
   * Computes a relevance score for a movie against the search query.
   * Searches title, genre, cast, and language. Returns 0 if no match.
   */
  function scoreMovie(movie, rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return 0;

    const title = movie.title.toLowerCase();
    const genre = movie.genre.toLowerCase();
    const language = movie.language.toLowerCase();
    const castJoined = movie.cast.join(" ").toLowerCase();

    let score = 0;

    // Full phrase scoring
    if (title === q) score += 120;
    else if (title.startsWith(q)) score += 75;
    else if (title.includes(q)) score += 50;

    if (genre === q) score += 45;
    else if (genre.includes(q)) score += 30;

    if (language === q) score += 35;
    else if (language.includes(q)) score += 22;

    if (castJoined.includes(q)) score += 25;

    // Multi-word token scoring (only if all tokens match somewhere across the 4 fields)
    const tokens = q.split(/\s+/).filter(Boolean);
    if (tokens.length > 1) {
      const combined = [title, genre, language, castJoined].join(" ");
      const allTokensPresent = tokens.every(function (tok) {
        return combined.includes(tok);
      });
      if (allTokensPresent) {
        score += 20;
        tokens.forEach(function (tok) {
          if (title.includes(tok)) score += 10;
          if (genre.includes(tok)) score += 6;
          if (language.includes(tok)) score += 6;
          if (castJoined.includes(tok)) score += 5;
        });
      }
    }

    // Small tie-breaker boost for higher-rated & Now Showing films
    if (score > 0) {
      score += movie.rating * 0.1 + (movie.status === "now" ? 0.5 : 0);
    }

    return score;
  }

  /**
   * Saves a non-empty search term to localStorage (case-insensitive deduplication).
   */
  function saveRecentSearch(query) {
    const trimmed = query.trim();
    if (!trimmed) return;

    const existing = window.HalideApp.readStorage(RECENT_SEARCHES_KEY, []);
    const list = Array.isArray(existing) ? existing : [];
    const updated = [trimmed].concat(
      list.filter(function (item) {
        return String(item).toLowerCase() !== trimmed.toLowerCase();
      })
    ).slice(0, MAX_RECENT_SEARCHES);

    window.HalideApp.writeStorage(RECENT_SEARCHES_KEY, updated);
  }

  /**
   * Renders clickable recent search chips from localStorage.
   */
  function renderRecentSearches() {
    const list = window.HalideApp.readStorage(RECENT_SEARCHES_KEY, []);
    if (!Array.isArray(list) || list.length === 0) {
      recentSearchesBar.classList.add("d-none");
      recentSearchesBar.classList.remove("d-flex");
      recentSearchesChips.innerHTML = "";
      return;
    }

    recentSearchesChips.innerHTML = list
      .map(function (term) {
        return (
          '<button type="button" class="halide-chip-btn" data-recent-query="' +
          window.HalideApp.escapeHtml(term) +
          '">' +
          window.HalideApp.escapeHtml(term) +
          "</button>"
        );
      })
      .join("");

    recentSearchesBar.classList.remove("d-none");
    recentSearchesBar.classList.add("d-flex");
  }

  /**
   * Builds a search result card with highlighted title, genre, language, and matched cast.
   */
  function buildHighlightedCard(movie, query) {
    const qLower = query.trim().toLowerCase();
    const tokens = qLower.split(/\s+/).filter(Boolean);
    const matchedCast = movie.cast.filter(function (actor) {
      const actorLower = actor.toLowerCase();
      return actorLower.includes(qLower) || tokens.some(function (t) { return actorLower.includes(t); });
    });

    const castLine = matchedCast.length
      ? '<p class="small halide-muted mb-2">Cast match: ' +
        matchedCast
          .map(function (name) {
            return highlightText(name, query);
          })
          .join(", ") +
        "</p>"
      : "";

    return window.HalideApp.createMovieCardHtml(movie, {
      titleHtml: highlightText(movie.title, query),
      genreHtml: highlightText(movie.genre, query),
      languageHtml: highlightText(movie.language, query),
      extraMetaHtml: castLine
    });
  }

  /**
   * Executes search, updates URL without full reload, persists recent searches, and renders UI.
   */
  function runSearch(rawQuery, shouldPushUrl) {
    const query = String(rawQuery || "").trim();
    pageSearchInput.value = query;

    if (shouldPushUrl) {
      const nextUrl = "search-results.html?q=" + encodeURIComponent(query);
      window.history.pushState({ q: query }, "", nextUrl);
    }

    const nowShowing = HALIDE_MOVIES.filter(function (m) {
      return m.status === "now";
    });

    // Case 1: Empty query -> show prompt + Now Showing movies
    if (!query) {
      document.title = "Search Movies | Halide Cinema";
      searchStatusLine.textContent = "Showing " + nowShowing.length + " Now Showing movies";
      searchResultsSection.classList.add("d-none");
      noResultsSection.classList.add("d-none");
      emptyQuerySection.classList.remove("d-none");

      emptyQueryNowGrid.innerHTML = nowShowing
        .map(function (movie) {
          return window.HalideApp.createMovieCardHtml(movie);
        })
        .join("");
      renderRecentSearches();
      return;
    }

    // Record valid non-empty search
    saveRecentSearch(query);
    renderRecentSearches();

    // Rank matching movies
    const ranked = HALIDE_MOVIES.map(function (movie) {
      return { movie: movie, score: scoreMovie(movie, query) };
    })
      .filter(function (entry) {
        return entry.score > 0;
      })
      .sort(function (a, b) {
        return b.score - a.score;
      });

    // Case 2: Matches found
    if (ranked.length > 0) {
      document.title = 'Search "' + query + '" | Halide Cinema';
      searchStatusLine.textContent =
        "Found " + ranked.length + (ranked.length === 1 ? " result" : " results") + ' for "' + query + '"';

      searchResultsGrid.innerHTML = ranked
        .map(function (entry) {
          return buildHighlightedCard(entry.movie, query);
        })
        .join("");

      searchResultsSection.classList.remove("d-none");
      emptyQuerySection.classList.add("d-none");
      noResultsSection.classList.add("d-none");
      return;
    }

    // Case 3: Zero matches -> Recovery UI (No Dead End)
    document.title = 'No results for "' + query + '" | Halide Cinema';
    searchStatusLine.textContent = "Found 0 results";
    noResultsHeading.textContent = 'No results for "' + query + '"';

    const recommended = nowShowing.slice(0, 6);
    noResultsRecommendedGrid.innerHTML = recommended
      .map(function (movie) {
        return window.HalideApp.createMovieCardHtml(movie);
      })
      .join("");

    searchResultsSection.classList.add("d-none");
    emptyQuerySection.classList.add("d-none");
    noResultsSection.classList.remove("d-none");
  }

  function bindEvents() {
    pageSearchForm.addEventListener("submit", function (event) {
      event.preventDefault();
      runSearch(pageSearchInput.value, true);
    });

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener("click", function () {
        runSearch("", true);
        pageSearchInput.focus();
      });
    }

    if (clearRecentSearchesBtn) {
      clearRecentSearchesBtn.addEventListener("click", function () {
        window.HalideApp.writeStorage(RECENT_SEARCHES_KEY, []);
        renderRecentSearches();
      });
    }

    // Delegate click events for both recent search chips and quick genre chips
    document.addEventListener("click", function (event) {
      const recentChip = event.target.closest("[data-recent-query]");
      if (recentChip) {
        runSearch(recentChip.getAttribute("data-recent-query"), true);
        return;
      }

      const genreChip = event.target.closest("[data-genre-chip]");
      if (genreChip) {
        runSearch(genreChip.getAttribute("data-genre-chip"), true);
      }
    });

    // Support browser back/forward navigation across searches
    window.addEventListener("popstate", function () {
      const params = new URLSearchParams(window.location.search);
      runSearch(params.get("q") || "", false);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    window.HalideApp.initSharedHeader();
    bindEvents();

    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get("q") || "";
    runSearch(initialQuery, false);
  });
})();
