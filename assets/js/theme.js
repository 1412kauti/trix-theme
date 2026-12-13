/* Kauti Trix - Theme JavaScript */

(function() {

/* --- Tag dropdown --- */
var tagDrop = document.getElementById("tag-drop");
var tagDropBtn = document.getElementById("tag-drop-btn");

function setTagDrop(open) {
  if (!tagDrop) return;
  tagDrop.classList.toggle("open", open);
  if (tagDropBtn) tagDropBtn.setAttribute("aria-expanded", open ? "true" : "false");
}

if (tagDropBtn) {
  tagDropBtn.addEventListener("click", function(e) {
    e.stopPropagation();
    setTagDrop(!tagDrop.classList.contains("open"));
  });
}

document.addEventListener("click", function() { setTagDrop(false); });
document.addEventListener("keydown", function(e) { if (e.key === "Escape") setTagDrop(false); });

/* --- Archive filter (delegated) --- */
var archiveFilters = document.querySelector(".archive-filters");
if (archiveFilters) {
  archiveFilters.addEventListener("click", function(e) {
    var btn = e.target.closest("button[data-filter]");
    if (!btn) return;
    var cat = btn.getAttribute("data-filter");
    archiveFilters.querySelectorAll("button").forEach(function(b) { b.classList.remove("active"); });
    btn.classList.add("active");
    document.querySelectorAll("#archive-list li").forEach(function(li) {
      li.style.display = (cat === "all" || li.dataset.cat === cat) ? "" : "none";
    });
  });
}

/* --- Table of contents --- */
var tocCollapsed = false;
var tocH3State = {};

function escapeHtml(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderH3s(h2Id, list) {
  var expanded = tocH3State[h2Id] !== false;
  var cls = expanded ? "" : " collapsed";
  var style = expanded ? "" : " style='max-height:0'";
  var out = "<div class='toc-h3-wrap" + cls + "' id='h3-wrap-" + h2Id + "'" + style + ">";
  list.forEach(function(h3) {
    out += "<a class='toc-h3' href='#" + h3.id + "' data-target='" + h3.id + "'>" + escapeHtml(h3.text) + "</a>";
  });
  out += "</div></div>";
  return out;
}

function initTOC() {
  var body = document.querySelector(".article-body");
  var tree = document.getElementById("toc-tree");
  if (!body || !tree) return;

  var headings = body.querySelectorAll("h2[id], h3[id]");
  var html = "";
  var currentH2 = null;
  var h3s = [];

  headings.forEach(function(h) {
    if (h.tagName === "H2") {
      if (currentH2 && h3s.length) { html += renderH3s(currentH2, h3s); h3s = []; }
      currentH2 = h.id;
      var expanded = tocH3State[h.id] !== false;
      html += "<div class='toc-group'>";
      html += "<a class='toc-h2' href='#" + h.id + "' data-target='" + h.id + "'>";
      html += "<span class='toc-arrow" + (expanded ? "" : " rotated") + "' data-toggle='" + h.id + "'>▸</span>";
      html += "<span>" + escapeHtml(h.textContent) + "</span>";
      html += "</a>";
    } else if (h.tagName === "H3" && currentH2) {
      h3s.push({id: h.id, text: h.textContent});
    }
  });
  if (currentH2 && h3s.length) { html += renderH3s(currentH2, h3s); }

  tree.innerHTML = html;
  setupScrollSpy();
}

function toggleH3(h2Id) {
  var isCollapsed = tocH3State[h2Id] === false;
  tocH3State[h2Id] = isCollapsed;
  var wrap = document.getElementById("h3-wrap-" + h2Id);
  if (wrap) {
    wrap.classList.toggle("collapsed", !isCollapsed);
    wrap.style.maxHeight = isCollapsed ? wrap.scrollHeight + "px" : "0";
  }
  var arrow = document.querySelector(".toc-h2[data-target='" + h2Id + "'] .toc-arrow");
  if (arrow) arrow.classList.toggle("rotated", !isCollapsed);
}

function scrollToSection(id) {
  var el = document.getElementById(id);
  if (!el) return;
  var headerOffset = 80;
  var top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
  window.scrollTo({ top: top, behavior: "smooth" });
}

var tocTree = document.getElementById("toc-tree");
if (tocTree) {
  tocTree.addEventListener("click", function(e) {
    var arrow = e.target.closest(".toc-arrow");
    if (arrow) {
      e.preventDefault();
      e.stopPropagation();
      toggleH3(arrow.getAttribute("data-toggle"));
      return;
    }
    var link = e.target.closest("a[data-target]");
    if (link) {
      e.preventDefault();
      scrollToSection(link.getAttribute("data-target"));
    }
  });
}

var tocToggleBtn = document.getElementById("toc-toggle");
if (tocToggleBtn) {
  tocToggleBtn.addEventListener("click", function() {
    tocCollapsed = !tocCollapsed;
    var tree = document.getElementById("toc-tree");
    if (tree) tree.classList.toggle("collapsed", tocCollapsed);
    tocToggleBtn.classList.toggle("collapsed", tocCollapsed);
    tocToggleBtn.setAttribute("aria-expanded", tocCollapsed ? "false" : "true");
  });
}

function setupScrollSpy() {
  var headings = document.querySelectorAll(".article-body h2[id], .article-body h3[id]");
  if (!headings.length) return;
  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        document.querySelectorAll(".toc-h2, .toc-h3").forEach(function(a) { a.classList.remove("active"); });
        var link = document.querySelector(".toc-h2[data-target='" + entry.target.id + "'], .toc-h3[data-target='" + entry.target.id + "']");
        if (link) link.classList.add("active");
      }
    });
  }, { rootMargin: "-80px 0px -70% 0px", threshold: 0 });
  headings.forEach(function(h) { observer.observe(h); });
}

/* --- Tag carousel --- */
function initCarousel() {
  var track = document.querySelector(".carousel-track");
  var prev = document.querySelector(".carousel-prev");
  var next = document.querySelector(".carousel-next");
  var dots = document.getElementById("carousel-dots");
  if (!track || !dots) return;

  var carousel = document.querySelector(".tag-carousel");
  var autoplayMs = carousel ? parseInt(carousel.getAttribute("data-autoplay"), 10) : 5000;
  if (isNaN(autoplayMs) || autoplayMs < 1000) autoplayMs = 5000;

  var slides = track.children;
  var total = slides.length;
  if (total < 2) { dots.style.display = "none"; return; }

  var idx = 0;
  var interval = null;
  var visible = window.innerWidth < 720 ? 1 : 3;
  var maxIdx = Math.max(0, total - visible);

  function buildDots() {
    dots.innerHTML = "";
    var n = maxIdx + 1;
    for (var i = 0; i < n; i++) {
      var dot = document.createElement("button");
      dot.className = "dot" + (i === idx ? " active" : "");
      dot.setAttribute("type", "button");
      dot.setAttribute("aria-label", "Go to slide " + (i + 1));
      dot.addEventListener("click", function(j) { return function() { goTo(j); }; }(i));
      dots.appendChild(dot);
    }
  }

  function goTo(i) {
    if (i < 0) i = 0;
    if (i > maxIdx) i = maxIdx;
    idx = i;
    var offset = -(idx * (100 / visible));
    track.style.transform = "translateX(" + offset + "%)";
    dots.querySelectorAll(".dot").forEach(function(d, j) { d.classList.toggle("active", j === idx); });
  }

  function nextSlide() { goTo(Math.min(idx + 1, maxIdx)); }
  function prevSlide() { goTo(Math.max(idx - 1, 0)); }
  function startAuto() {
    stopAuto();
    interval = setInterval(function() {
      if (idx >= maxIdx) { goTo(0); } else { nextSlide(); }
    }, autoplayMs);
  }
  function stopAuto() { if (interval) { clearInterval(interval); interval = null; } }

  buildDots();
  goTo(0);
  startAuto();

  if (prev) prev.addEventListener("click", function() { stopAuto(); prevSlide(); startAuto(); });
  if (next) next.addEventListener("click", function() { stopAuto(); nextSlide(); startAuto(); });

  if (carousel) {
    carousel.addEventListener("mouseenter", stopAuto);
    carousel.addEventListener("mouseleave", startAuto);
    carousel.addEventListener("touchstart", stopAuto, { passive: true });
    carousel.addEventListener("touchend", startAuto);
  }

  window.addEventListener("resize", function() {
    var v = window.innerWidth < 720 ? 1 : 3;
    if (v !== visible) {
      visible = v;
      maxIdx = Math.max(0, total - visible);
      buildDots();
      goTo(Math.min(idx, maxIdx));
    }
  });
}

/* --- Init --- */
/* --- Code blocks: VS Code frame + line numbers --- */
function initCodeBlocks() {
  var pres = document.querySelectorAll(".article-body pre");
  pres.forEach(function(pre) {
    var code = pre.querySelector("code");
    if (!code) return;
    var m = (code.className + " " + pre.className).match(/language-([A-Za-z0-9-]+)/);
    var lang = m ? m[1] : "text";
    if (m && pre.className.indexOf("language-") === -1) pre.className += " language-" + lang;
    pre.classList.add("line-numbers");
    var frame = document.createElement("div");
    frame.className = "code-frame";
    var bar = document.createElement("div");
    bar.className = "code-bar";
    bar.innerHTML = "<span class=\"code-dots\"><i></i><i></i><i></i></span><span class=\"code-lang\">" + lang + "</span>";
    pre.parentNode.insertBefore(frame, pre);
    frame.appendChild(bar);
    frame.appendChild(pre);
  });
  if (window.Prism && window.Prism.highlightAll) window.Prism.highlightAll();
}

document.addEventListener("DOMContentLoaded", function() {
  if (document.querySelector(".article-body")) initTOC();
  if (document.querySelector(".article-body pre")) initCodeBlocks();
  initCarousel();
});

})();
