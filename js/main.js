/* =========================================================
   Bibo ED — main.js
   كل حاجة الموقع محتاجها: القائمة، الحركة، صفحة الأعمال،
   والرسالة الجاهزة على واتساب.
   ========================================================= */

(function () {
  "use strict";

  /* ====== عدّل من هنا ====== */
  // رقم واتساب بالكود الدولي من غير + أو أصفار
  var WA_NUMBER = "201207851063";
  // الرسالة الجاهزة اللي بتتفتح لأي حد يدوس على زر واتساب
  var WA_MESSAGE = "أهلاً، جيت من موقع Bibo ED وعايز أعرف أكتر عن شغلك في المونتاج.";
  /* ========================= */

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function waLink(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text || WA_MESSAGE);
  }

  function ytId(value) {
    if (!value) return "";
    var v = String(value).trim();
    var m = v.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
    return "";
  }

  function ytThumb(id) {
    return "https://i.ytimg.com/vi/" + id + "/maxresdefault.jpg";
  }

  /* ---------- السنة في الفوتر ---------- */
  function initYear() {
    var y = String(new Date().getFullYear());
    Array.prototype.forEach.call(document.querySelectorAll("[data-year]"), function (el) {
      el.textContent = y;
    });
  }

  /* ---------- شريط التقدم ---------- */
  function initProgress() {
    var bar = document.querySelector("[data-progress]");
    if (!bar) return;
    var ticking = false;
    function update() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
      bar.style.width = Math.min(100, Math.max(0, p * 100)) + "%";
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- قائمة الموبايل ---------- */
  function initMenu() {
    var btn = document.querySelector(".bibo-burger");
    var menu = document.getElementById("bibo-menu");
    if (!btn || !menu) return;
    function setOpen(open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "اقفل القائمة" : "افتح القائمة");
      menu.hidden = !open;
      document.body.style.overflow = open ? "hidden" : "";
    }
    btn.addEventListener("click", function () {
      setOpen(btn.getAttribute("aria-expanded") !== "true");
    });
    Array.prototype.forEach.call(menu.querySelectorAll("a"), function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") setOpen(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 960) setOpen(false);
    });
  }

  /* ---------- ظهور العناصر مع السكرول ---------- */
  function initReveal() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(els, function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    Array.prototype.forEach.call(els, function (el) { io.observe(el); });
  }

  /* ---------- صفحة الأعمال ---------- */
  function initWorks() {
    var grid = document.querySelector("[data-grid]");
    if (!grid || typeof VIDEOS === "undefined" || !Array.isArray(VIDEOS)) return;

    var filtersBox = document.querySelector("[data-filters]");
    var emptyEl = document.querySelector("[data-empty]");
    var lb = document.querySelector("[data-lightbox]");

    var items = VIDEOS.map(function (v) {
      return { data: v || {}, id: ytId(v && v.url) };
    });

    /* --- بناء الكروت --- */
    var cards = items.map(function (it) {
      var v = it.data;
      var card = document.createElement("article");
      card.className = "bibo-work";
      card.setAttribute("data-reveal", "");
      card.setAttribute("data-tag", v.tag || "");
      card.setAttribute("data-id", it.id);

      var media;
      if (it.id) {
        media = document.createElement("button");
        media.type = "button";
        media.setAttribute("aria-label", "شغّل الفيديو: " + (v.title || ""));
      } else {
        media = document.createElement("div");
        media.setAttribute("aria-hidden", "true");
      }
      media.className = "bibo-work-media";

      var img = document.createElement("img");
      img.alt = v.title ? "صورة من فيديو: " + v.title : "صورة فيديو";
      img.loading = "lazy";
      img.decoding = "async";
      var poster = it.id ? ytThumb(it.id) : (v.poster || "");
      if (poster) {
        img.src = poster;
        img.addEventListener("error", function () {
          if (it.id && img.src.indexOf("hqdefault") === -1) {
            img.src = "https://i.ytimg.com/vi/" + it.id + "/hqdefault.jpg";
            return;
          }
          img.style.display = "none";
        });
      }
      media.appendChild(img);

      if (v.duration) {
        var badge = document.createElement("span");
        badge.className = "bibo-work-badge";
        badge.dir = "ltr";
        badge.textContent = v.duration;
        media.appendChild(badge);
      }

      if (it.id) {
        var play = document.createElement("span");
        play.className = "bibo-work-play";
        play.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
        media.appendChild(play);
      }

      var body = document.createElement("div");
      body.className = "bibo-work-body";
      var h3 = document.createElement("h3");
      h3.textContent = v.title || "بدون عنوان";
      var tag = document.createElement("span");
      tag.className = "bibo-work-tag";
      tag.textContent = v.tag || "";
      body.appendChild(h3);
      if (v.tag) body.appendChild(tag);

      card.appendChild(media);
      card.appendChild(body);

      if (it.id) {
        media.addEventListener("click", function () { openLightbox(it); });
      }
      grid.appendChild(card);
      return card;
    });

    /* --- معاينة صامتة لما الكارت يبان في الشاشة --- */
    var previews = [];
    function mountPreview(card) {
      var id = card.getAttribute("data-id");
      if (!id || card.getAttribute("data-mounted") === "1") return;
      var media = card.querySelector(".bibo-work-media");
      if (!media) return;
      var frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + id +
        "?autoplay=1&mute=1&controls=0&loop=1&playlist=" + id +
        "&playsinline=1&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1";
      frame.title = "معاينة صامتة";
      frame.setAttribute("tabindex", "-1");
      frame.setAttribute("aria-hidden", "true");
      frame.allow = "autoplay; encrypted-media";
      media.appendChild(frame);
      card.setAttribute("data-mounted", "1");
      previews.push(frame);
    }
    function unmountPreview(card) {
      var frame = card.querySelector(".bibo-work-media iframe");
      if (frame) frame.parentNode.removeChild(frame);
      card.removeAttribute("data-mounted");
      previews = previews.filter(function (f) { return f !== frame; });
    }
    function pauseAllPreviews() {
      previews.forEach(function (f) { if (f.parentNode) f.parentNode.removeChild(f); });
      previews = [];
      cards.forEach(function (c) { c.removeAttribute("data-mounted"); });
    }

    if (!reduceMotion && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) mountPreview(entry.target);
          else unmountPreview(entry.target);
        });
      }, { threshold: 0.55 });
      cards.forEach(function (c) { if (c.getAttribute("data-id")) io.observe(c); });
    }

    /* --- الفلاتر --- */
    if (filtersBox) {
      var tags = [];
      items.forEach(function (it) {
        var t = it.data.tag;
        if (t && tags.indexOf(t) === -1) tags.push(t);
      });
      var allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "bibo-chip is-active";
      allBtn.setAttribute("data-filter", "*");
      allBtn.textContent = "الكل";
      filtersBox.appendChild(allBtn);
      tags.forEach(function (t) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "bibo-chip";
        b.setAttribute("data-filter", t);
        b.textContent = t;
        filtersBox.appendChild(b);
      });

      filtersBox.addEventListener("click", function (e) {
        var btn = e.target.closest(".bibo-chip");
        if (!btn) return;
        var value = btn.getAttribute("data-filter");
        Array.prototype.forEach.call(filtersBox.querySelectorAll(".bibo-chip"), function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        var shown = 0;
        cards.forEach(function (card) {
          var match = value === "*" || card.getAttribute("data-tag") === value;
          card.hidden = !match;
          if (!match) unmountPreview(card);
          if (match) shown++;
        });
        if (emptyEl) emptyEl.hidden = shown !== 0;
      });
    }

    /* --- اللايت بوكس --- */
    var closeBtn = lb ? lb.querySelector("[data-lightbox-close]") : null;

    function openLightbox(it) {
      if (!lb) return;
      var frameBox = lb.querySelector("[data-lightbox-frame]");
      var titleEl = lb.querySelector("[data-lightbox-title]");
      var ytEl = lb.querySelector("[data-lightbox-yt]");
      pauseAllPreviews();
      frameBox.innerHTML = "";
      var frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + it.id +
        "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
      frame.title = it.data.title || "فيديو";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
      frame.setAttribute("allowfullscreen", "");
      frameBox.appendChild(frame);
      if (titleEl) titleEl.textContent = it.data.title || "";
      if (ytEl) ytEl.href = "https://www.youtube.com/watch?v=" + it.id;
      lb.hidden = false;
      window.requestAnimationFrame(function () { lb.classList.add("is-open"); });
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      if (!lb || lb.hidden) return;
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
      var frameBox = lb.querySelector("[data-lightbox-frame]");
      window.setTimeout(function () {
        lb.hidden = true;
        if (frameBox) frameBox.innerHTML = "";
      }, 260);
    }

    if (lb) {
      if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
      lb.addEventListener("click", function (e) {
        if (e.target === lb) closeLightbox();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeLightbox();
      });
    }
  }

  /* ---------- صفحة التواصل ---------- */
  function initContact() {
    /* كل لينكات الواتساب بتتظبط من WA_MESSAGE */
    Array.prototype.forEach.call(document.querySelectorAll("[data-wa]"), function (a) {
      a.href = waLink();
    });

    /* نسخ الرقم */
    Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var value = btn.getAttribute("data-copy");
        var done = function () {
          var old = btn.textContent;
          btn.textContent = "اتنسخ ✓";
          window.setTimeout(function () { btn.textContent = old; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(done, done);
        } else {
          var tmp = document.createElement("textarea");
          tmp.value = value;
          document.body.appendChild(tmp);
          tmp.select();
          try { document.execCommand("copy"); } catch (err) {}
          document.body.removeChild(tmp);
          done();
        }
      });
    });

    /* الفورم بيجهّز رسالة واتساب */
    var form = document.querySelector("[data-form]");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (form.querySelector("#f-name") || {}).value || "";
      var type = (form.querySelector("#f-type") || {}).value || "";
      var details = (form.querySelector("#f-details") || {}).value || "";
      var lines = ["أهلاً بوب، أنا " + (name.trim() || "من موقعك") + "."];
      if (type.trim()) lines.push("عايز مونتاج: " + type.trim());
      if (details.trim()) lines.push(details.trim());
      var msg = lines.join("\n") + "\n(جيت من موقع Bibo ED)";
      window.open(waLink(msg), "_blank", "noopener");
    });
  }

  function initImageFallback() {
    Array.prototype.forEach.call(document.querySelectorAll(".bibo-reel-frame img"), function (img) {
      img.addEventListener("error", function () { img.style.display = "none"; });
    });
  }

  function boot() {
    initYear();
    initImageFallback();
    initProgress();
    initMenu();
    initReveal();
    initWorks();
    initContact();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
