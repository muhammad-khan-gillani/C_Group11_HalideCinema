(() => {
  "use strict";

  const normalizedPath = window.location.pathname.replace(/\\/g, "/");
  const isSubpage = /\/pages\//i.test(normalizedPath);
  const prefix = isSubpage ? "../" : "";
  const currentFile = (normalizedPath.split("/").pop() || "index.html").toLowerCase();

  const TOP_NAV_LINKS = [
    { label: "Home", path: "index.html", file: "index.html" },
    { label: "Now Showing", path: "index.html#now-showing", file: "" },
    { label: "Cinemas", path: "cinemas.html", file: "cinemas.html" },
    { label: "Showtimes", path: "showtimes.html", file: "showtimes.html" },
    { label: "About Us", path: "about.html", file: "about.html" },
    { label: "Contact Us", path: "contact.html", file: "contact.html" }
  ];

  const SIDE_MENU_GROUPS = [
    {
      title: "Browse & Showtimes",
      links: [
        { label: "Home", path: "index.html", file: "index.html" },
        { label: "Now Showing", path: "index.html#now-showing", file: "" },
        { label: "Movies", path: "pages/movies.html", file: "movies.html" },
        { label: "Cinemas", path: "cinemas.html", file: "cinemas.html" },
        { label: "Cinema Details", path: "cinema-details.html", file: "cinema-details.html" },
        { label: "Showtimes", path: "showtimes.html", file: "showtimes.html" }
      ]
    },
    {
      title: "Booking & Tickets",
      links: [
        { label: "Seat Selection", path: "seat-selection.html", file: "seat-selection.html" },
        { label: "Booking Summary", path: "booking-summary.html", file: "booking-summary.html" },
        { label: "Seat Confirmation", path: "seat-confirmation.html", file: "seat-confirmation.html" },
        { label: "My Bookings", path: "my-bookings.html", file: "my-bookings.html" }
      ]
    },
    {
      title: "Account & Info",
      links: [
        { label: "Sign In", path: "login.html", file: "login.html" },
        { label: "Register", path: "register.html", file: "register.html" },
        { label: "About Us", path: "about.html", file: "about.html" },
        { label: "Contact Us", path: "contact.html", file: "contact.html" }
      ]
    }
  ];

  function isActiveLink(item) {
    return Boolean(item.file) && item.file === currentFile;
  }

  function injectStyles() {
    if (document.getElementById("halide-side-menu-styles")) return;
    const style = document.createElement("style");
    style.id = "halide-side-menu-styles";
    style.textContent = `
      .header-actions .mobile-menu-btn,
      #mobile-menu-btn {
        display: inline-flex !important;
        align-items: center;
        justify-content: center;
        gap: 6px;
        width: auto;
        min-width: 38px;
        padding: 0 10px;
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 600;
      }

      @media (max-width: 960px) {
        .nav-links {
          display: none !important;
        }
      }

      .mobile-nav {
        display: none !important;
      }

      .halide-side-backdrop {
        position: fixed;
        inset: 0;
        z-index: 998;
        background: rgba(17, 17, 17, 0.45);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease;
      }

      .halide-side-backdrop.open {
        opacity: 1;
        pointer-events: auto;
      }

      .halide-side-menu {
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        z-index: 999;
        width: min(320px, 88vw);
        background: #ffffff;
        color: #111111;
        border-left: 1px solid #e5e5e5;
        box-shadow: -8px 0 28px rgba(0, 0, 0, 0.14);
        display: flex;
        flex-direction: column;
        transform: translateX(100%);
        transition: transform 0.22s ease;
        font-family: "Inter", system-ui, -apple-system, sans-serif;
      }

      .halide-side-menu.open {
        transform: translateX(0);
      }

      .halide-side-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 20px;
        border-bottom: 1px solid #e5e5e5;
      }

      .halide-side-title {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0;
        font-size: 1rem;
        font-weight: 700;
        color: #111111;
      }

      .halide-side-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #ffcc00;
        display: inline-block;
      }

      .halide-side-close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: 6px;
        border: 1px solid #d4d4d4;
        background: #ffffff;
        color: #111111;
        font-size: 1.25rem;
        line-height: 1;
        cursor: pointer;
      }

      .halide-side-close:hover {
        background: #f5f5f5;
        border-color: #111111;
      }

      .halide-side-body {
        flex: 1;
        overflow-y: auto;
        padding: 16px 20px 24px;
      }

      .halide-side-group {
        margin-bottom: 18px;
      }

      .halide-side-group:last-child {
        margin-bottom: 0;
      }

      .halide-side-group-title {
        margin: 0 0 8px;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #666666;
      }

      .halide-side-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .halide-side-link {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 9px 12px;
        border-radius: 6px;
        border-left: 3px solid transparent;
        color: #222222;
        text-decoration: none;
        font-size: 0.92rem;
        font-weight: 500;
        transition: background-color 0.15s ease, color 0.15s ease;
      }

      .halide-side-link:hover {
        background: #f6f6f6;
        color: #000000;
      }

      .halide-side-link.active {
        background: #fff9db;
        border-left-color: #ffcc00;
        color: #000000;
        font-weight: 700;
      }

      .halide-offcanvas-group-title {
        margin: 12px 0 4px;
        padding: 0 8px;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #666666;
      }

      .halide-offcanvas-group-title:first-child {
        margin-top: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function syncTopNav() {
    const topNav = document.querySelector(".nav-links");
    if (!topNav) return;

    topNav.innerHTML = TOP_NAV_LINKS.map((item) => {
      const active = isActiveLink(item);
      const cls = active ? "nav-link active" : "nav-link";
      const aria = active ? ' aria-current="page"' : "";
      return `<a href="${prefix}${item.path}" class="${cls}"${aria}>${item.label}</a>`;
    }).join("");
  }

  function syncBootstrapOffcanvas() {
    const offcanvasBody = document.querySelector("#halideMenuOffcanvas .offcanvas-body");
    if (!offcanvasBody) return false;

    offcanvasBody.innerHTML = SIDE_MENU_GROUPS.map((group) => {
      const linksHtml = group.links
        .map((item) => {
          const active = isActiveLink(item);
          const cls = active ? "halide-nav-link active" : "halide-nav-link";
          const aria = active ? ' aria-current="page"' : "";
          return `<a class="${cls}" href="${prefix}${item.path}"${aria}>${item.label}</a>`;
        })
        .join("");
      return `<div class="halide-offcanvas-group-title">${group.title}</div>${linksHtml}`;
    }).join("");

    return true;
  }

  function mountSideDrawer() {
    if (document.getElementById("halide-side-menu")) return;

    const backdrop = document.createElement("div");
    backdrop.id = "halide-side-backdrop";
    backdrop.className = "halide-side-backdrop";
    backdrop.setAttribute("aria-hidden", "true");

    const aside = document.createElement("aside");
    aside.id = "halide-side-menu";
    aside.className = "halide-side-menu";
    aside.setAttribute("role", "dialog");
    aside.setAttribute("aria-modal", "true");
    aside.setAttribute("aria-label", "All Halide Cinema pages");
    aside.setAttribute("aria-hidden", "true");

    const groupsHtml = SIDE_MENU_GROUPS.map((group) => {
      const linksHtml = group.links
        .map((item) => {
          const active = isActiveLink(item);
          const cls = active ? "halide-side-link active" : "halide-side-link";
          const aria = active ? ' aria-current="page"' : "";
          return `<a href="${prefix}${item.path}" class="${cls}"${aria}>${item.label}</a>`;
        })
        .join("");
      return `
        <div class="halide-side-group">
          <p class="halide-side-group-title">${group.title}</p>
          <div class="halide-side-list">${linksHtml}</div>
        </div>
      `;
    }).join("");

    aside.innerHTML = `
      <div class="halide-side-header">
        <h2 class="halide-side-title">
          <span class="halide-side-dot" aria-hidden="true"></span>
          <span>All Pages</span>
        </h2>
        <button type="button" class="halide-side-close" id="halide-side-close" aria-label="Close navigation menu">&times;</button>
      </div>
      <div class="halide-side-body">
        ${groupsHtml}
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(aside);

    const existingBtn = document.getElementById("mobile-menu-btn");
    let menuBtn = existingBtn;
    if (existingBtn && existingBtn.parentNode) {
      const cleanBtn = existingBtn.cloneNode(true);
      cleanBtn.setAttribute("aria-label", "Open all pages menu");
      cleanBtn.setAttribute("title", "All pages menu");
      cleanBtn.setAttribute("aria-controls", "halide-side-menu");
      cleanBtn.setAttribute("aria-expanded", "false");
      existingBtn.parentNode.replaceChild(cleanBtn, existingBtn);
      menuBtn = cleanBtn;
    }

    const closeBtn = document.getElementById("halide-side-close");

    function setOpen(open) {
      aside.classList.toggle("open", open);
      backdrop.classList.toggle("open", open);
      aside.setAttribute("aria-hidden", String(!open));
      if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
      if (open && closeBtn) {
        closeBtn.focus();
      }
    }

    if (menuBtn) {
      menuBtn.addEventListener("click", () => {
        setOpen(!aside.classList.contains("open"));
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => setOpen(false));
    }

    backdrop.addEventListener("click", () => setOpen(false));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && aside.classList.contains("open")) {
        setOpen(false);
        if (menuBtn) menuBtn.focus();
      }
    });
  }

  function init() {
    injectStyles();
    syncTopNav();
    const usedOffcanvas = syncBootstrapOffcanvas();
    if (!usedOffcanvas) {
      mountSideDrawer();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
