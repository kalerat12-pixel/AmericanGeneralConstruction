/**
 * Pine Lake Water Park — shared front-end behavior.
 * Reads content from window.SITE_DATA (assets/js/site-data.js).
 * No build step, no frameworks — plain DOM APIs.
 */

(function () {
  "use strict";

  var DATA = window.SITE_DATA || {};

  function getPath(obj, path) {
    return path.split(".").reduce(function (acc, key) {
      return acc && acc[key] !== undefined ? acc[key] : undefined;
    }, obj);
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (key === "class") node.className = attrs[key];
        else if (key === "text") node.textContent = attrs[key];
        else if (key === "html") node.innerHTML = attrs[key];
        else node.setAttribute(key, attrs[key]);
      });
    }
    (children || []).forEach(function (child) {
      if (child) node.appendChild(child);
    });
    return node;
  }

  /* ---------- Declarative data bindings (used on every page) ---------- */

  function applyBindings(root) {
    root = root || document;

    root.querySelectorAll("[data-bind]").forEach(function (node) {
      var val = getPath(DATA, node.getAttribute("data-bind"));
      if (val !== undefined && val !== null) node.textContent = val;
    });

    root.querySelectorAll("[data-bind-href]").forEach(function (node) {
      var val = getPath(DATA, node.getAttribute("data-bind-href"));
      if (val !== undefined && val !== null) node.setAttribute("href", val);
    });

    root.querySelectorAll("[data-bind-src]").forEach(function (node) {
      var val = getPath(DATA, node.getAttribute("data-bind-src"));
      if (val !== undefined && val !== null) node.setAttribute("src", val);
    });
  }

  /* ---------- Mobile navigation ---------- */

  function initNav() {
    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.querySelector(".primary-nav");
    if (!header || !toggle || !nav) return;

    toggle.addEventListener("click", function () {
      var isOpen = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (isOpen) {
        var firstLink = nav.querySelector("a");
        if (firstLink) firstLink.focus();
      }
    });

    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        header.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("nav-open")) {
        header.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---------- Footer year ---------- */

  function initFooterYear() {
    var node = document.querySelector("[data-current-year]");
    if (node) node.textContent = new Date().getFullYear();
  }

  /* ---------- Season countdown (days left until we close on Labor Day) ---------- */

  function daysBetween(a, b) {
    var msPerDay = 24 * 60 * 60 * 1000;
    return Math.ceil((b - a) / msPerDay);
  }

  function initSeasonCountdown() {
    var nodes = document.querySelectorAll("[data-season-countdown]");
    if (!nodes.length || !DATA.season) return;

    var now = new Date();
    var open = new Date(DATA.season.openDateISO + "T00:00:00");
    var close = new Date(DATA.season.closeDateISO + "T23:59:59");
    var year = DATA.season.year;

    var text;
    if (now < open) {
      var daysToOpen = daysBetween(now, open);
      text =
        "🌞 " +
        daysToOpen +
        (daysToOpen === 1 ? " day" : " days") +
        " until we open for the " +
        year +
        " season!";
    } else if (now <= close) {
      var daysLeft = daysBetween(now, close);
      text =
        daysLeft <= 0
          ? "🌞 Today's our last day of the " + year + " season — see you next year!"
          : "🌞 " +
            daysLeft +
            (daysLeft === 1 ? " day" : " days") +
            " left in the " +
            year +
            " season — see you at the lake!";
    } else {
      text = "🌞 See you next season! We reopen in " + (year + 1) + ".";
    }

    nodes.forEach(function (node) {
      node.textContent = text;
    });
  }

  /* ---------- Attraction card builder (shared by Home teaser + Attractions page) ---------- */

  function placeholderIcon() {
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' +
      '<path d="M2 17c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0 3 2 4.5 0" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M2 12c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0 3 2 4.5 0" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  function buildAttractionCard(item) {
    var media;
    if (item.image) {
      media = el("div", { class: "media" }, [
        el("img", {
          src: item.image,
          alt: item.imageAlt || item.name,
          loading: "lazy",
          decoding: "async",
          width: "800",
          height: "600",
        }),
      ]);
    } else {
      media = el("div", { class: "media placeholder", html: placeholderIcon() });
    }

    var bodyChildren = [];
    if (item.badge) {
      bodyChildren.push(el("span", { class: "badge", text: item.badge }));
    }
    bodyChildren.push(el("h3", { text: item.name }));
    bodyChildren.push(el("p", { text: item.description }));

    var card = el("article", { class: "attraction-card" }, [
      media,
      el("div", { class: "body" }, bodyChildren),
    ]);
    return card;
  }

  function renderAttractionsGrid(container, list) {
    if (!container) return;
    list.forEach(function (item) {
      container.appendChild(buildAttractionCard(item));
    });
  }

  /* ---------- Home page ---------- */

  function renderHome() {
    var teaserGrid = document.querySelector("[data-attractions-teaser]");
    if (teaserGrid) {
      renderAttractionsGrid(teaserGrid, (DATA.attractions || []).slice(0, 6));
    }

    var hoursSnapshot = document.querySelector("[data-hours-snapshot]");
    if (hoursSnapshot) {
      (DATA.hours || []).forEach(function (row) {
        hoursSnapshot.appendChild(
          el("li", {}, [el("strong", { text: row.days + ": " }), document.createTextNode(row.time)])
        );
      });
    }

    var priceSnapshot = document.querySelector("[data-pricing-snapshot]");
    if (priceSnapshot) {
      (DATA.pricing.admission || []).forEach(function (row) {
        priceSnapshot.appendChild(
          el("li", {}, [el("strong", { text: row.group + ": " }), document.createTextNode(row.price)])
        );
      });
    }
  }

  /* ---------- Hours & Pricing page ---------- */

  function renderHoursPricing() {
    var hoursBody = document.querySelector("[data-hours-table-body]");
    if (hoursBody) {
      (DATA.hours || []).forEach(function (row) {
        hoursBody.appendChild(
          el("tr", {}, [el("td", { text: row.days }), el("td", { text: row.time })])
        );
      });
    }

    var admissionBody = document.querySelector("[data-admission-table-body]");
    if (admissionBody) {
      (DATA.pricing.admission || []).forEach(function (row) {
        admissionBody.appendChild(
          el("tr", {}, [el("td", { text: row.group }), el("td", { text: row.price })])
        );
      });
    }

    var passesBody = document.querySelector("[data-passes-table-body]");
    if (passesBody) {
      (DATA.pricing.seasonPasses || []).forEach(function (row) {
        passesBody.appendChild(
          el("tr", {}, [el("td", { text: row.type }), el("td", { text: row.price })])
        );
      });
    }
  }

  /* ---------- Attractions page ---------- */

  function renderAttractionsPage() {
    var grid = document.querySelector("[data-attractions-full]");
    if (grid) renderAttractionsGrid(grid, DATA.attractions || []);
  }

  /* ---------- FAQs page ---------- */

  function renderFaqs() {
    var container = document.querySelector("[data-faq-container]");
    if (!container) return;

    (DATA.faqs || []).forEach(function (category) {
      var section = el("div", { class: "faq-category" }, [
        el("h2", { text: category.category }),
      ]);

      category.items.forEach(function (item) {
        var details = el("details", { class: "faq-item" }, [
          el("summary", { text: item.q }),
          el("div", { class: "faq-answer" }, [el("p", { text: item.a, class: "mt-0" })]),
        ]);
        section.appendChild(details);
      });

      container.appendChild(section);
    });
  }

  /* ---------- Our Story page ---------- */

  function renderOurStory() {
    var timeline = document.querySelector("[data-history-timeline]");
    if (timeline) {
      (DATA.history.timeline || []).forEach(function (entry) {
        timeline.appendChild(
          el("li", {}, [
            el("span", { class: "year", text: entry.year }),
            el("span", { text: entry.text }),
          ])
        );
      });
    }

    var intro = document.querySelector("[data-history-intro]");
    if (intro) intro.textContent = DATA.history.intro;

    var closing = document.querySelector("[data-history-closing]");
    if (closing) closing.textContent = DATA.history.closing;
  }

  /* ---------- Waivers page ---------- */

  function renderWaivers() {
    var grid = document.querySelector("[data-waiver-grid]");
    if (grid) {
      (DATA.waivers.languages || []).forEach(function (lang) {
        grid.appendChild(
          el("div", { class: "waiver-card" }, [
            el("h3", { text: lang.label }),
            el("a", {
              href: lang.href,
              class: "btn btn-secondary btn-block",
              target: "_blank",
              rel: "noopener",
              text: "Fill out waiver",
            }),
          ])
        );
      });
    }

    var intro = document.querySelector("[data-waiver-intro]");
    if (intro) intro.textContent = DATA.waivers.intro;

    var note = document.querySelector("[data-waiver-note]");
    if (note) note.textContent = DATA.waivers.note;
  }

  /* ---------- Init ---------- */

  document.addEventListener("DOMContentLoaded", function () {
    applyBindings(document);
    initNav();
    initFooterYear();
    initSeasonCountdown();

    var page = document.body.getAttribute("data-page");
    switch (page) {
      case "home":
        renderHome();
        break;
      case "hours-pricing":
        renderHoursPricing();
        break;
      case "attractions":
        renderAttractionsPage();
        break;
      case "faqs":
        renderFaqs();
        break;
      case "our-story":
        renderOurStory();
        break;
      case "waivers":
        renderWaivers();
        break;
    }
  });
})();
