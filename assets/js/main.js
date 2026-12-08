(function () {
  var $ = function (s) { return document.querySelector(s); };
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var S = window.KD_STATE || { intro: 1, open: 0, glow: 0, fade: 0 };

  /* ---------- preloader ---------- */
  var T0 = performance.now(), pre = $("#pre"), c = 0, finished = false;
  var fallbackTimer = setTimeout(done, 1500);
  var iv = setInterval(function () {
    c = Math.min(100, Math.round((performance.now() - T0) / 2.5));
    if (pre) pre.textContent = c;
    if (c >= 100) done();
  }, 25);

  function done() {
    if (finished) return;
    finished = true;
    clearInterval(iv);
    clearTimeout(fallbackTimer);
    if (pre) {
      pre.style.pointerEvents = "none";
      if (window.gsap && !reduce) {
        gsap.to(pre, { yPercent: -100, duration: 0.4, ease: "power4.inOut", onComplete: function () { pre.remove(); } });
      } else {
        pre.remove();
      }
    }
    intro();
  }

  function intro() {
    if (window.gsap && !reduce) {
      gsap.from(".hero .tag,.hero h1,.hero .role,.hero .lead,.hero .row", { y: 28, opacity: 0, stagger: 0.08, duration: 0.75, ease: "expo.out", delay: 0.05, clearProps: "transform" });
      gsap.to(S, { intro: 0, duration: 2.0, ease: "power3.inOut" });
      gsap.to(S, { open: 1, duration: 1.8, ease: "power3.inOut", delay: 0.2 });
      gsap.to(S, { glow: 1, duration: 1.1, delay: 1.0 });
    } else {
      S.intro = 0;
      S.open = 1;
      S.glow = 1;
    }
  }

  /* ---------- GSAP scroll ---------- */
  var bar = $("#bar");
  addEventListener("scroll", function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (scrollY / h) + ")";
  }, { passive: true });

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (!reduce) {
      gsap.utils.toArray(".rv:not(h2)").forEach(function (e) {
        gsap.from(e, { scrollTrigger: { trigger: e, start: "top 88%" }, y: 44, opacity: 0, duration: 0.8, ease: "power3.out" });
      });
      var mm = gsap.matchMedia();
      mm.add("(min-width:801px)", function () {
        var hz = $("#hz"), trk = $("#trk");
        if (!hz || !trk) return;
        hz.style.overflowX = "hidden";
        gsap.to(trk, {
          x: function () { return -(trk.scrollWidth - innerWidth); },
          ease: "none",
          scrollTrigger: {
            trigger: "#hz",
            start: "top 15%",
            end: function () { return "+=" + (trk.scrollWidth - innerWidth); },
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true
          }
        });
        return function () {
          gsap.set(trk, { clearProps: "x" });
          hz.style.overflowX = "";
        };
      });
      mm.add("(max-width:800px)", function () {
        var hz = $("#hz");
        if (hz) hz.style.overflowX = "auto";
        return function () {
          if (hz) hz.style.overflowX = "";
        };
      });
    }
  }

  document.addEventListener("pointermove", function (e) {
    var cd = e.target.closest && e.target.closest(".card");
    if (cd) {
      var rc = cd.getBoundingClientRect();
      cd.style.setProperty("--mx", (e.clientX - rc.left) + "px");
      cd.style.setProperty("--my", (e.clientY - rc.top) + "px");
    }
  }, { passive: true });

  /* ---------- extra choreography: Lenis, typing, word scrub, velocity skew ---------- */
  (function () {
    if (!window.gsap) return;
    if (window.TextPlugin) gsap.registerPlugin(TextPlugin);
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    var lenis = null;
    if (window.Lenis && !reduce) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        if (a.id === "em-link") return;
        a.addEventListener("click", function (e) {
          var id = a.getAttribute("href");
          if (id && id.length > 1 && id.charAt(0) === "#" && $(id)) {
            e.preventDefault();
            lenis.scrollTo(id, { offset: -60, duration: 1.4 });
            if (window.history && history.replaceState) {
              history.replaceState(null, "", id);
            }
          }
        });
      });
    }

    var ab = $("#about .lead");
    if (ab && window.ScrollTrigger && !reduce) {
      ab.innerHTML = ab.innerHTML.replace(/(<[^>]+>)|([^\s<]+)/g, function (m, t, w) {
        return t ? t : '<span class="wd">' + w + "</span>";
      });
      gsap.fromTo("#about .wd", { opacity: 0.85 }, { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: "#about .lead", start: "top 80%", end: "bottom 45%", scrub: true } });
      gsap.utils.toArray("#skills .card").forEach(function (e, i) {
        gsap.from(e, { x: i % 2 ? 40 : -40, rotate: i % 2 ? 3 : -3, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: e, start: "top 90%" } });
      });
    }
  })();

  (function () {
    if (window.gsap && window.ScrollTrigger && !reduce) {
      document.querySelectorAll("main h2").forEach(function (h) {
        gsap.from(h, {
          y: 18,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: h, start: "top 96%", once: true }
        });
      });
    }
  })();

  /* ---------- particle name canvas ---------- */
  (function () {
    var c = $("#ptc");
    if (!c) return;
    var x = c.getContext("2d"), P = [], W = 0, H = 0, mx = -999, my = -999, vis = false, dpr = Math.min(devicePixelRatio || 1, 2);
    function build() {
      var r = c.getBoundingClientRect();
      W = Math.round(r.width);
      H = Math.round(r.height);
      if (!W || !H) return;
      c.width = W * dpr;
      c.height = H * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var o = document.createElement("canvas");
      o.width = W;
      o.height = H;
      var g = o.getContext("2d"), L = W < 700 ? ["KUNAL", "DESHMUKH"] : ["KUNAL DESHMUKH"];
      g.font = "700 100px Space Grotesk,sans-serif";
      var mw = 0;
      L.forEach(function (s) { mw = Math.max(mw, g.measureText(s).width); });
      var fs = Math.min(H / (L.length * 1.08), 100 * W * 0.94 / mw);
      g.font = "700 " + fs + "px Space Grotesk,sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      L.forEach(function (s, i) { g.fillText(s, W / 2, H / 2 + (i - (L.length - 1) / 2) * fs * 1.04); });
      var d = g.getImageData(0, 0, W, H).data, gap = W < 600 ? 5 : 6;
      var cs = getComputedStyle(document.documentElement);
      var a1 = cs.getPropertyValue("--ac").trim() || "#7cf5c8";
      var a2 = cs.getPropertyValue("--ac2").trim() || "#8b7bff";
      P = [];
      for (var y = 0; y < H; y += gap) {
        for (var i = 0; i < W; i += gap) {
          if (d[(y * W + i) * 4 + 3] > 128) {
            var hx = i, hy = y;
            P.push({ hx: hx, hy: hy, x: reduce ? hx : Math.random() * W, y: reduce ? hy : Math.random() * H, vx: 0, vy: 0, c: Math.random() < 0.22 ? a2 : a1 });
          }
        }
      }
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    else build();
    var rt;
    addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 200); });
    addEventListener("kd-theme", build);
    c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    c.addEventListener("pointerleave", function () { mx = my = -999; });
    var ptcRaf = 0;
    function f() {
      if (!vis || !P.length) { ptcRaf = 0; return; }
      x.clearRect(0, 0, W, H);
      for (var k = 0; k < P.length; k++) {
        var p = P[k], dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 9000) {
          var d = Math.sqrt(d2) || 1, fo = (95 - d) / 95 * 4;
          p.vx += dx / d * fo;
          p.vy += dy / d * fo;
        }
        p.vx = (p.vx + (p.hx - p.x) * 0.055) * 0.85;
        p.vy = (p.vy + (p.hy - p.y) * 0.055) * 0.85;
        p.x += p.vx;
        p.y += p.vy;
        x.fillStyle = p.c;
        x.fillRect(p.x, p.y, 2.2, 2.2);
      }
      ptcRaf = requestAnimationFrame(f);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        vis = en[0].isIntersecting;
        if (vis && !W) build();
        if (vis && !ptcRaf && P.length) ptcRaf = requestAnimationFrame(f);
      }).observe(c);
    } else {
      vis = true;
      ptcRaf = requestAnimationFrame(f);
    }
  })();

  /* ---------- theme toggle ---------- */
  (function () {
    var b = $("#th");
    if (!b) return;
    var r = document.documentElement, k = "kd-theme";
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    function syncTheme(theme) {
      var isDark = theme === "dark";
      b.setAttribute("aria-pressed", isDark ? "true" : "false");
      if (metaTheme) metaTheme.setAttribute("content", isDark ? "#0d1018" : "#f4f5fa");
    }
    try {
      var sv = localStorage.getItem(k);
      if (sv) r.setAttribute("data-theme", sv);
    } catch (e) {}
    syncTheme(r.getAttribute("data-theme") || "light");
    b.addEventListener("click", function () {
      var cur = r.getAttribute("data-theme") || "light", nx = cur === "dark" ? "light" : "dark";
      r.setAttribute("data-theme", nx);
      syncTheme(nx);
      try { localStorage.setItem(k, nx); } catch (e) {}
      dispatchEvent(new CustomEvent("kd-theme", { detail: nx }));
    });
  })();

  /* ---------- experience card stepper ---------- */
  (function () {
    var cd = $("#cd");
    if (!cd) return;
    var li = document.querySelectorAll("#experience ul.t li");
    var cap = ["01 · MCA, Software Engineering", "02 · AI internship, IBM SkillsBuild", "03 · Hackathon projects"];
    var ce = cd.querySelector(".cd-cap");
    function set(n) {
      if (n < 1 || n > 3) return;
      cd.setAttribute("data-step", n);
      ce.textContent = cap[n - 1];
    }
    li.forEach(function (e, i) { e.addEventListener("pointerenter", function () { set(i + 1); }); });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          if (x.isIntersecting) set([].indexOf.call(li, x.target) + 1);
        });
      }, { rootMargin: "-42% 0px -42% 0px" });
      li.forEach(function (e) { io.observe(e); });
    }
  })();

  /* ---------- t25 grid reveal ---------- */
  (function () {
    var t25 = $("#t25");
    if (t25) {
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (e) {
          if (e[0].isIntersecting) {
            t25.classList.add("go");
            this.disconnect();
          }
        }).observe(t25);
      } else {
        t25.classList.add("go");
      }
    }
  })();

  /* ---------- mobile/tablet nav menu ---------- */
  (function () {
    var toggle = $("#nav-toggle"), menu = $("#nav-menu");
    if (!toggle || !menu) return;
    var nav = toggle.closest("nav") || menu.parentElement;

    function setOpen(open) {
      menu.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function closeMenu() {
      if (menu.classList.contains("open")) setOpen(false);
    }

    toggle.addEventListener("click", function () {
      setOpen(!menu.classList.contains("open"));
    });

    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (e) {
      if (nav && !nav.contains(e.target)) closeMenu();
    });
  })();

  /* ---------- obfuscated email & copy ---------- */
  (function () {
    function buildEmail(el) {
      if (!el) return "";
      var u = el.getAttribute("data-u") || "";
      var d = el.getAttribute("data-d") || "";
      return u && d ? u + "@" + d : "";
    }

    var emLink = $("#em-link");
    if (emLink) {
      function syncMailto() {
        var email = buildEmail(emLink);
        if (email) emLink.setAttribute("href", "mailto:" + email);
      }
      emLink.addEventListener("focus", syncMailto);
      emLink.addEventListener("pointerenter", syncMailto);
      emLink.addEventListener("click", syncMailto);
    }

    var emCopy = $("#em-copy");
    if (emCopy) {
      var origText = emCopy.textContent;
      var copyTimer = null;

      function showCopied() {
        emCopy.textContent = "Copied!";
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          emCopy.textContent = origText;
        }, 2000);
      }

      function fallbackCopy(text) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          if (document.execCommand("copy")) showCopied();
        } catch (err) {}
        document.body.removeChild(ta);
      }

      emCopy.addEventListener("click", function () {
        var email = buildEmail(emCopy) || buildEmail(emLink);
        if (!email) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(showCopied, function () {
            fallbackCopy(email);
          });
        } else {
          fallbackCopy(email);
        }
      });
    }
  })();
})();
