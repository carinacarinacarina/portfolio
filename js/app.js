(function () {
  var projects = window.PROJECTS || [];

  var METHOD_LABELS = {
    kvalitativ: "kvalitativ",
    kvantitativ: "kvantitativ",
    mixed: "mixed methods",
    kreativt: "kreativt"
  };

  function el(tag, cls, html) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  }

  function caseHref(slug) {
    return "case.html?slug=" + encodeURIComponent(slug);
  }

  // ---- startsidan ----
  function initHome() {
    renderFeatured();
    renderPills();
    renderCards("alla");
    initReveal();
  }

  function renderFeatured() {
    var grid = document.getElementById("featured-grid");
    if (!grid) return;
    var featured = projects.filter(function (p) { return p.featured; }).slice(0, 3);

    featured.forEach(function (p, i) {
      var a = el("a", i === 0 ? "fcard fcard--lead" : "fcard");
      a.href = caseHref(p.slug);
      var media = '<div class="fcard-media' + (i === 0 ? " is-accent" : "") + '">' +
        (i === 0 ? '<span class="mono fig">' + p.fig + "</span>" : "") + "</div>";
      var body = '<div class="fcard-body">' +
        '<span class="mono meta' + (i % 2 === 0 ? " accent" : "") + '">' + p.methodLabel + " · " + p.year + "</span>" +
        "<h" + (i === 0 ? "2" : "3") + ">" + p.title + "</h" + (i === 0 ? "2" : "3") + ">" +
        "<p>" + p.summary + "</p>" +
        (i === 0 ? '<span class="readmore">Läs studien <span aria-hidden="true">→</span></span>' : "") +
        "</div>";
      a.innerHTML = media + body;
      grid.appendChild(a);
    });
  }

  function renderPills() {
    var wrap = document.getElementById("pills");
    if (!wrap) return;
    var present = projects.reduce(function (acc, p) { acc[p.method] = true; return acc; }, {});
    var order = ["alla", "kvalitativ", "kvantitativ", "mixed", "kreativt"];
    order.forEach(function (key) {
      if (key !== "alla" && !present[key]) return;
      var b = el("button", "pill" + (key === "alla" ? " is-active" : ""),
        key === "alla" ? "alla" : METHOD_LABELS[key]);
      b.setAttribute("data-filter", key);
      b.addEventListener("click", function () {
        wrap.querySelectorAll(".pill").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        renderCards(key);
      });
      wrap.appendChild(b);
    });
  }

  function renderCards(filter) {
    var wrap = document.getElementById("cards");
    var count = document.getElementById("count");
    if (!wrap) return;
    wrap.innerHTML = "";
    var list = projects.filter(function (p) { return filter === "alla" || p.method === filter; });

    list.forEach(function (p, i) {
      var a = el("a", "card");
      a.href = caseHref(p.slug);
      a.innerHTML =
        '<div class="card-media' + (i % 2 === 0 ? " is-accent" : "") + '"></div>' +
        '<div class="card-body">' +
        '<span class="mono meta' + (i % 2 === 0 ? " accent" : "") + '">' + p.methodLabel + " · " + p.year + "</span>" +
        "<h3>" + p.title + "</h3>" +
        "<p>" + p.summary + "</p>" +
        "</div>";
      wrap.appendChild(a);
    });

    if (count) count.textContent = list.length + " projekt";
  }

  // ---- case-sidan ----
  function initCase() {
    var params = new URLSearchParams(window.location.search);
    var slug = params.get("slug");
    var idx = projects.findIndex(function (p) { return p.slug === slug; });
    var p = idx > -1 ? projects[idx] : projects[0];
    if (idx < 0) idx = 0;

    document.title = p.title + " — Carina Ortiz";
    setText("c-method", p.methodLabel);
    setText("c-title", p.title);
    setText("c-summary", p.summary);
    setText("c-role", p.role);
    setText("c-year", String(p.year));
    setHTML("c-methods", (p.methods || []).join("<br>"));
    setText("c-background", p.background);
    setText("c-process", p.process);
    setHTML("c-fig", p.fig + " — fältmaterial");

    var tagsWrap = document.getElementById("c-tags");
    if (tagsWrap) {
      tagsWrap.innerHTML = "";
      (p.tags || []).forEach(function (t, i) {
        tagsWrap.appendChild(el("span", "tag" + (i === 0 ? " is-accent" : ""), t));
      });
    }

    var quoteWrap = document.getElementById("c-quote");
    if (quoteWrap) {
      if (p.quote) {
        quoteWrap.innerHTML = '<p>"' + p.quote.text + '"</p><span class="mono">— ' + p.quote.source + "</span>";
      } else {
        quoteWrap.style.display = "none";
      }
    }

    var insWrap = document.getElementById("c-insights");
    var insSection = document.getElementById("c-insights-section");
    if (insWrap && insSection) {
      if (p.insights && p.insights.length) {
        insWrap.innerHTML = "";
        p.insights.forEach(function (it) {
          insWrap.appendChild(el("div", "stat",
            '<div class="stat-value">' + it.value + "</div><div class=\"stat-text\">" + it.text + "</div>"));
        });
      } else {
        insSection.style.display = "none";
      }
    }

    var prev = projects[(idx - 1 + projects.length) % projects.length];
    var next = projects[(idx + 1) % projects.length];
    linkNav("c-prev", prev);
    linkNav("c-next", next);

    initReveal();
  }

  function linkNav(id, p) {
    var node = document.getElementById(id);
    if (!node) return;
    node.href = caseHref(p.slug);
    var title = node.querySelector(".pagenav-title");
    if (title) title.textContent = p.title;
  }

  function setText(id, val) { var n = document.getElementById(id); if (n) n.textContent = val; }
  function setHTML(id, val) { var n = document.getElementById(id); if (n) n.innerHTML = val; }

  // ---- scroll reveal ----
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (i) { i.classList.add("is-visible"); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (i) { obs.observe(i); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (document.body.classList.contains("page-case")) initCase();
    else initHome();
  });
})();
