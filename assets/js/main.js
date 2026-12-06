(function () {
  "use strict";

  var root = document.documentElement;
  var reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fineQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  var reduced = function () { return reducedQuery.matches; };

  function q(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(v, min, max) { return Math.min(max === undefined ? 1 : max, Math.max(min === undefined ? 0 : min, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function splitLines(el) {
    var parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = parts.map(function (part, i) {
      return '<span class="line"><span class="line__in" style="--d:' + i * 110 + '">' + part + "</span></span>";
    }).join("");
  }

  function splitChars(el) {
    var d = 0;
    var build = function (node, dest) {
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) {
          n.nodeValue.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              dest.appendChild(document.createTextNode(" "));
              return;
            }
            var word = document.createElement("span");
            word.className = "word";
            Array.prototype.forEach.call(part, function (c) {
              var ch = document.createElement("span");
              var inner = document.createElement("i");
              ch.className = "ch";
              inner.textContent = c;
              inner.style.setProperty("--d", Math.round(d));
              d += 24;
              ch.appendChild(inner);
              word.appendChild(ch);
            });
            dest.appendChild(word);
          });
        } else if (n.nodeName === "BR") {
          dest.appendChild(document.createElement("br"));
          d += 110;
        } else if (n.nodeType === 1) {
          var clone = n.cloneNode(false);
          build(n, clone);
          dest.appendChild(clone);
        }
      });
    };
    var frag = document.createDocumentFragment();
    build(el, frag);
    el.textContent = "";
    el.appendChild(frag);
  }

  qa("[data-split]").forEach(function (el) {
    qa(".ch", el).forEach(function (c) { c.remove(); });
    if (el.dataset.split === "chars") splitChars(el);
    else splitLines(el);
  });

  qa("[data-delay]").forEach(function (el) {
    el.style.setProperty("--d", el.dataset.delay);
  });

  qa("[data-words]").forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) { return '<span class="w">' + w + "</span>"; }).join(" ");
  });

  var observed = qa(".reveal, [data-split], .foot__word").filter(function (el) {
    return !el.closest(".hero");
  });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    observed.forEach(function (el) { io.observe(el); });
  } else {
    observed.forEach(function (el) { el.classList.add("is-in"); });
  }

  qa(".elastic").forEach(function (el) {
    var text = el.textContent.trim();
    el.textContent = "";
    Array.prototype.forEach.call(text, function (c, i) {
      var s = document.createElement("span");
      s.textContent = c;
      s.style.setProperty("--i", i);
      el.appendChild(s);
    });
  });

  var cursor = q(".cursor");
  var cursorDot = q(".cursor__dot");
  var cursorRing = q(".cursor__ring");
  var cursorLabel = document.createElement("span");
  cursorLabel.className = "cursor__label";
  if (cursor) cursor.appendChild(cursorLabel);

  var pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  var ring = { x: pointer.x, y: pointer.y };
  var dotPos = { x: pointer.x, y: pointer.y };
  var cursorActive = false;

  if (cursor && fineQuery.matches) {
    window.addEventListener("pointermove", function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!cursorActive) {
        cursorActive = true;
        cursor.classList.add("is-on");
        ring.x = dotPos.x = pointer.x;
        ring.y = dotPos.y = pointer.y;
      }
    }, { passive: true });

    window.addEventListener("pointerleave", function () {
      cursor.classList.remove("is-on");
      cursorActive = false;
    });

    document.addEventListener("pointerover", function (e) {
      var labelled = e.target.closest("[data-cursor]");
      var interactive = e.target.closest("a, button, .chip, .exp");
      cursor.classList.toggle("is-label", !!labelled);
      cursor.classList.toggle("is-hot", !labelled && !!interactive);
      if (labelled) cursorLabel.textContent = labelled.dataset.cursor;
    });
  }

  var magnets = qa(".magnet").map(function (el) {
    return { el: el, tx: 0, ty: 0, x: 0, y: 0 };
  });

  if (fineQuery.matches) {
    magnets.forEach(function (m) {
      m.el.addEventListener("pointermove", function (e) {
        var r = m.el.getBoundingClientRect();
        m.tx = clamp((e.clientX - (r.left + r.width / 2)) * 0.16, -12, 12);
        m.ty = clamp((e.clientY - (r.top + r.height / 2)) * 0.22, -10, 10);
      });
      m.el.addEventListener("pointerleave", function () {
        m.tx = 0;
        m.ty = 0;
      });
    });
  }

  var haloStage = q(".exp__stage--halo");
  var halo = q(".halo");
  var haloPos = { x: 0, y: 0, tx: 0, ty: 0 };

  if (haloStage && halo) {
    haloStage.addEventListener("pointermove", function (e) {
      var r = haloStage.getBoundingClientRect();
      haloPos.tx = e.clientX - r.left;
      haloPos.ty = e.clientY - r.top;
    });
    haloStage.addEventListener("pointerenter", function () {
      haloPos.x = haloPos.tx || haloStage.offsetWidth / 2;
      haloPos.y = haloPos.ty || haloStage.offsetHeight / 2;
    });
  }

  var meshStage = q(".exp__stage--mesh");
  if (meshStage) {
    meshStage.addEventListener("pointermove", function (e) {
      var r = meshStage.getBoundingClientRect();
      meshStage.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      meshStage.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  }

  var toast = q(".toast");
  var toastText = toast ? q("span", toast) : null;
  var toastTimer = null;

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (err) {
        reject(err);
      }
      document.body.removeChild(area);
    });
  }

  qa("[data-copy]").forEach(function (el) {
    el.addEventListener("click", function () {
      var value = el.dataset.copy;
      copyText(value).then(function () {
        showToast("copiado · " + value);
      }).catch(function () {
        showToast("copia manual: " + value);
      });
    });
  });

  var field = (function () {
    var canvas = q("#field");
    if (!canvas) return null;
    var ctx = canvas.getContext("2d");
    var size = { w: 0, h: 0 };
    var dots = [];
    var gap = 26;
    var t = 0;
    var running = false;
    var visible = true;
    var color = { r: 241, g: 235, b: 224 };
    var accent = { r: 255, g: 74, b: 23 };
    var mouse = { x: -9999, y: -9999 };

    function parse(hex) {
      var value = hex.trim().replace("#", "");
      if (value.length === 3) value = value.split("").map(function (c) { return c + c; }).join("");
      var num = parseInt(value, 16);
      return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
    }

    function refresh() {
      var styles = getComputedStyle(root);
      color = parse(styles.getPropertyValue("--fg") || "#f1ebe0");
      accent = parse(styles.getPropertyValue("--accent") || "#ff4a17");
    }

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.getBoundingClientRect();
      size.w = rect.width;
      size.h = rect.height;
      canvas.width = Math.round(size.w * dpr);
      canvas.height = Math.round(size.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gap = size.w < 720 ? 22 : size.w < 1200 ? 25 : 28;
      dots = [];
      for (var y = gap / 2; y < size.h + gap; y += gap) {
        for (var x = gap / 2; x < size.w + gap; x += gap) {
          dots.push({ x: x, y: y, n: Math.random() });
        }
      }
      draw();
    }

    function draw() {
      if (!size.w) return;
      var styles = getComputedStyle(root);
      var soft = styles.getPropertyValue("--dim");
      var fg = "rgb(" + color.r + "," + color.g + "," + color.b + ")";
      var fl = "rgb(" + accent.r + "," + accent.g + "," + accent.b + ")";
      ctx.clearRect(0, 0, size.w, size.h);

      var w = size.w;
      var h = size.h;
      var min = Math.min(w, h);
      var arms = [
        { x: w * (0.5 + 0.34 * Math.sin(t * 0.19)), y: h * (0.5 + 0.3 * Math.cos(t * 0.15)), r: min * 0.42 },
        { x: w * (0.5 + 0.4 * Math.cos(t * 0.13 + 1.7)), y: h * (0.5 + 0.36 * Math.sin(t * 0.21 + 0.6)), r: min * 0.3 },
        { x: w * (0.5 + 0.26 * Math.sin(t * 0.27 + 3.1)), y: h * (0.5 + 0.22 * Math.sin(t * 0.11 + 2.2)), r: min * 0.24 }
      ];

      var buckets = [[], [], []];
      var hot = [];

      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        var dens = 0;
        for (var a = 0; a < arms.length; a++) {
          var arm = arms[a];
          var dx = (d.x - arm.x) / arm.r;
          var dy = (d.y - arm.y) / arm.r;
          var q = 1 / (1 + dx * dx + dy * dy);
          dens += q * q * 2.1;
        }
        var mdx = (d.x - mouse.x) / (min * 0.2);
        var mdy = (d.y - mouse.y) / (min * 0.2);
        dens += 1.5 / (1 + mdx * mdx + mdy * mdy);
        dens += Math.sin(d.x * 0.0042 + t * 0.55) * 0.26;
        dens += Math.cos(d.y * 0.0034 - t * 0.42) * 0.2;
        dens += d.n * 0.12;
        dens = clamp(dens, 0, 1.7);

        var radius = 0.8 + dens * 2.4;
        if (dens > 0.92) {
          hot.push(d.x, d.y, 1.3 + Math.min(dens, 1.5) * 1.9);
        } else {
          var b = dens > 0.6 ? 2 : dens > 0.3 ? 1 : 0;
          buckets[b].push(d.x, d.y, radius);
        }
      }

      var alphas = [0.16, 0.34, 0.62];
      for (var k = 0; k < buckets.length; k++) {
        var arr = buckets[k];
        if (!arr.length) continue;
        ctx.globalAlpha = alphas[k];
        ctx.fillStyle = fg;
        ctx.beginPath();
        for (var j = 0; j < arr.length; j += 3) {
          ctx.moveTo(arr[j] + arr[j + 2], arr[j + 1]);
          ctx.arc(arr[j], arr[j + 1], arr[j + 2], 0, Math.PI * 2);
        }
        ctx.fill();
      }

      ctx.globalAlpha = 0.92;
      ctx.fillStyle = fl;
      ctx.beginPath();
      for (var n = 0; n < hot.length; n += 3) {
        ctx.moveTo(hot[n] + hot[n + 2], hot[n + 1]);
        ctx.arc(hot[n], hot[n + 1], hot[n + 2], 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
      if (soft) void soft;
    }

    function step() {
      if (!running) return;
      t += 0.006;
      draw();
      requestAnimationFrame(step);
    }

    function start() {
      if (running) return;
      running = true;
      if (reduced()) {
        draw();
        running = false;
        return;
      }
      requestAnimationFrame(step);
    }

    window.addEventListener("resize", function () {
      clearTimeout(resize.timer);
      resize.timer = setTimeout(resize, 140);
    });

    var hero = q(".hero");
    if (hero) {
      hero.addEventListener("pointermove", function (e) {
        var r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
      }, { passive: true });
      hero.addEventListener("pointerleave", function () {
        mouse.x = -9999;
        mouse.y = -9999;
      });
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else running = false;
      }, { threshold: 0.05 }).observe(canvas);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) running = false;
      else if (visible) start();
    });

    refresh();
    resize();

    return { start: start, refresh: refresh, resize: resize };
  })();

  var sections = qa("[data-watch]");
  var heroInner = q(".hero__inner");
  var navLinks = qa(".nav a, .rail a");
  var progressBar = q(".progress span");
  var head = q(".head");
  var spine = q(".spine span");
  var chaptersBody = q(".chapters__body");
  var manifesto = q(".manifesto__text");
  var manifestoWords = manifesto ? qa(".w", manifesto) : [];
  var lab = q(".lab");
  var labTrack = q(".lab__track");
  var labBar = q(".lab__bar span");
  var labProgress = 0;
  var activeIndex = -1;

  function updateScrollState() {
    var vh = window.innerHeight;
    var docHeight = document.documentElement.scrollHeight - vh;
    var y = window.scrollY || window.pageYOffset;

    if (progressBar) progressBar.style.setProperty("--p", clamp(y / (docHeight || 1)));

    if (head) head.classList.toggle("is-solid", y > 40);

    if (heroInner && y < vh * 1.1) {
      var fade = clamp(y / (vh * 0.86));
      heroInner.style.transform = reduced() ? "" : "translate3d(0," + (-y * 0.14).toFixed(2) + "px,0)";
      heroInner.style.opacity = String(1 - fade * 0.9);
    }

    if (spine && chaptersBody) {
      var r = chaptersBody.getBoundingClientRect();
      var p = clamp((vh * 0.72 - r.top) / (r.height || 1));
      spine.parentElement.style.setProperty("--sp", p);
    }

    if (manifesto && manifestoWords.length) {
      var mr = manifesto.getBoundingClientRect();
      var mp = clamp((vh * 0.82 - mr.top) / (mr.height + vh * 0.24));
      var lit = Math.floor(mp * manifestoWords.length * 1.18);
      for (var i = 0; i < manifestoWords.length; i++) {
        manifestoWords[i].classList.toggle("is-lit", i < lit);
        manifestoWords[i].classList.toggle("is-now", i === lit - 1);
      }
    }

    if (lab && labTrack && window.innerWidth > 860) {
      var lr = lab.getBoundingClientRect();
      var total = lab.offsetHeight - vh;
      var lp = clamp(-lr.top / (total || 1));
      var max = Math.max(0, labTrack.scrollWidth - window.innerWidth);
      labProgress = lerp(labProgress, lp, reduced() ? 1 : 0.16);
      labTrack.style.transform = "translate3d(" + (-labProgress * max).toFixed(2) + "px,0,0)";
      if (labBar) labBar.style.setProperty("--lp", labProgress);
    } else if (labTrack && window.innerWidth <= 860) {
      labTrack.style.transform = "";
    }

    var current = 0;
    for (var s = 0; s < sections.length; s++) {
      var sr = sections[s].getBoundingClientRect();
      if (sr.top <= vh * 0.42) current = s;
    }
    if (current !== activeIndex) {
      activeIndex = current;
      var id = sections[current].dataset.watch;
      navLinks.forEach(function (link) {
        var key = link.dataset.nav || link.dataset.rail;
        link.classList.toggle("is-active", key === id);
      });
    }
  }

  var tickerTrack = q(".ticker__track");
  var tickerX = 0;
  var tickerVel = 0;
  var lastScrollY = window.scrollY || 0;
  var lastFrame = performance.now();

  if (tickerTrack && !reduced()) {
    tickerTrack.style.animation = "none";
    tickerVel = 0;
  }

  function moveTicker(now) {
    if (!tickerTrack) return;
    var dt = Math.min(48, now - lastFrame) / 16.667;
    lastFrame = now;
    var dy = (window.scrollY || 0) - lastScrollY;
    lastScrollY = window.scrollY || 0;
    tickerVel = lerp(tickerVel, clamp(dy, -60, 60), 0.12);
    var half = tickerTrack.scrollWidth / 2;
    if (!half) return;
    tickerX -= (1.35 + tickerVel * 0.55) * dt;
    while (tickerX <= -half) tickerX += half;
    while (tickerX > 0) tickerX -= half;
    tickerTrack.style.transform = "translate3d(" + tickerX.toFixed(2) + "px,0,0)";
  }

  var clocks = qa("[data-clock]");
  function tickClock() {
    var now = new Date();
    var value = now.toLocaleTimeString("es-ES", { hour12: false });
    clocks.forEach(function (el) { el.textContent = value; });
  }
  tickClock();
  setInterval(tickClock, 1000);

  var menuBtn = q(".menu-btn");
  var menu = q(".menu");
  var menuLinks = qa("[data-menu-link]");

  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Cerrar índice" : "Abrir índice");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      menuLinks.forEach(function (link, i) { link.style.setProperty("--i", i); });
      if (menuLinks[0]) menuLinks[0].focus({ preventScroll: true });
    } else if (document.activeElement && menu.contains(document.activeElement)) {
      menuBtn.focus({ preventScroll: true });
    }
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(!menu.classList.contains("is-open"));
    });
    menuLinks.forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
  }

  var toggle = q(".toggle");
  var toggleText = q(".toggle__text");

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    var day = theme === "dia";
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(day));
      toggle.setAttribute("aria-label", day ? "Cambiar a modo noche" : "Cambiar a modo día");
    }
    if (toggleText) toggleText.textContent = day ? "Día" : "Noche";
    if (persist) {
      try { localStorage.setItem("steven-theme", theme); } catch (err) { void err; }
    }
    if (field) field.refresh();
    var meta = q('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", day ? "#f1ebe0" : "#0b0a09");
  }

  applyTheme(root.dataset.theme === "dia" ? "dia" : "noche", false);

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.dataset.theme === "dia" ? "noche" : "dia";
      var run = function () { applyTheme(next, true); };
      if (document.startViewTransition && !reduced()) document.startViewTransition(run);
      else run();
    });
  }

  window.addEventListener("resize", function () {
    if (window.innerWidth > 860) setMenu(false);
  });

  window.addEventListener("keydown", function (e) {
    var tag = document.activeElement ? document.activeElement.tagName : "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "x" || e.key === "X") root.toggleAttribute("data-xray");
    if (e.key === "Escape") {
      root.removeAttribute("data-xray");
      setMenu(false);
    }
  });

  function frame() {
    if (cursor && fineQuery.matches && cursorActive) {
      dotPos.x = pointer.x;
      dotPos.y = pointer.y;
      ring.x = lerp(ring.x, pointer.x, 0.16);
      ring.y = lerp(ring.y, pointer.y, 0.16);
      cursorDot.style.transform = "translate3d(" + dotPos.x + "px," + dotPos.y + "px,0)";
      cursorRing.style.transform = "translate3d(" + ring.x + "px," + ring.y + "px,0)";
      cursorLabel.style.transform = "translate3d(" + ring.x + "px," + ring.y + "px,0)";
    }

    for (var i = 0; i < magnets.length; i++) {
      var m = magnets[i];
      m.x = lerp(m.x, m.tx, 0.14);
      m.y = lerp(m.y, m.ty, 0.14);
      if (Math.abs(m.x) > 0.01 || Math.abs(m.y) > 0.01) {
        m.el.style.transform = "translate3d(" + m.x.toFixed(2) + "px," + m.y.toFixed(2) + "px,0)";
      } else {
        m.el.style.transform = "";
      }
    }

    if (haloStage && halo) {
      haloPos.x = lerp(haloPos.x, haloPos.tx, 0.12);
      haloPos.y = lerp(haloPos.y, haloPos.ty, 0.12);
      halo.style.transform = "translate3d(" + haloPos.x.toFixed(1) + "px," + haloPos.y.toFixed(1) + "px,0) translate(-50%,-50%)";
    }

    updateScrollState();
    if (tickerTrack && !reduced()) moveTicker(performance.now());
    requestAnimationFrame(frame);
  }

  var loader = q(".loader");
  var loaderCount = q(".loader__count");
  var loaderBar = q(".loader__bar span");
  var loaderDone = false;

  function finishBoot() {
    if (loaderDone) return;
    loaderDone = true;
    root.classList.add("is-ready");
    if (loader) {
      loader.classList.add("is-done");
      setTimeout(function () { loader.remove(); }, 1500);
    }
    qa(".hero .reveal, .hero__title, .hero").forEach(function (el) {
      el.classList.add("is-in");
    });
    if (field) field.start();
  }

  if (loader) {
    var started = performance.now();
    var duration = reduced() ? 380 : 1500;
    var paint = function () {
      var k = clamp((performance.now() - started) / duration);
      var eased = 1 - Math.pow(1 - k, 2);
      var value = Math.round(eased * 100);
      if (loaderCount) loaderCount.textContent = value < 10 ? "0" + value : String(value);
      if (loaderBar) loaderBar.style.transform = "scaleX(" + eased + ")";
      if (k < 1) {
        requestAnimationFrame(paint);
      } else {
        var settle = function () { finishBoot(); };
        if (document.fonts && document.fonts.ready) {
          var timeout = setTimeout(settle, 1200);
          document.fonts.ready.then(function () {
            clearTimeout(timeout);
            setTimeout(settle, 90);
          });
        } else {
          setTimeout(settle, 120);
        }
      }
    };
    requestAnimationFrame(paint);
  } else {
    finishBoot();
  }

  requestAnimationFrame(frame);
  window.addEventListener("resize", function () {
    if (field) field.resize();
  });
})();
