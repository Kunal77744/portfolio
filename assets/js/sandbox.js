(function () {
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var c = document.querySelector("#sim");
  if (!c || reduce) return;

  var S = window.KD_STATE || { fade: 0 };
  var x = c.getContext("2d");
  var dpr = Math.min(devicePixelRatio || 1, 1.5);
  var W = 0, H = 0, lastW = 0, lastH = 0, B = [], cx = 0, cy = 0, GM = 900000, mx = -1e4, my = -1e4;
  var A1 = "#7cf5c8", A2 = "#9a8cff", last = performance.now();

  function syncColors() {
    var cs = getComputedStyle(document.documentElement);
    A1 = cs.getPropertyValue("--ac").trim() || A1;
    A2 = cs.getPropertyValue("--ac2").trim() || A2;
    for (var i = 0; i < B.length; i++) {
      B[i].c = i % 2 ? A2 : A1;
    }
  }

  function init() {
    W = innerWidth;
    H = innerHeight;
    lastW = W;
    lastH = H;
    c.width = W * dpr;
    c.height = H * dpr;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    syncColors();
    var wide = W >= 960;
    cx = wide ? W * 0.74 : W * 0.5;
    cy = wide ? H * 0.52 : H * 0.74;
    B = [];
    var n = W < 700 ? 6 : 9;
    for (var i = 0; i < n; i++) {
      var r = (wide ? 120 : 80) + i * (wide ? 36 : 24);
      var a = Math.random() * 6.283;
      var v = Math.sqrt(GM / r);
      B.push({
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r * 0.62,
        vx: -Math.sin(a) * v,
        vy: Math.cos(a) * v * 0.62,
        px: 0,
        py: 0,
        c: i % 2 ? A2 : A1
      });
    }
    x.clearRect(0, 0, W, H);
  }

  init();
  addEventListener("resize", function () {
    if (Math.abs(innerWidth - lastW) > 2 || Math.abs(innerHeight - lastH) > 120) {
      init();
    }
  });
  addEventListener("kd-theme", syncColors);
  addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener("mouseleave", function () { mx = my = -1e4; });

  var sRaf = 0;
  function f(now) {
    if (document.hidden) { sRaf = 0; return; }
    var f0 = performance.now();
    var dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    var op = Math.max(0, 1 - S.fade);
    c.style.opacity = op * 0.7;
    if (op > 0.01) {
      x.globalCompositeOperation = "destination-out";
      x.fillStyle = "rgba(0,0,0,.09)";
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = "source-over";
      var gl = x.createRadialGradient(cx, cy, 0, cx, cy, 70);
      gl.addColorStop(0, A1 + "55");
      gl.addColorStop(1, A1 + "00");
      x.fillStyle = gl;
      x.fillRect(cx - 70, cy - 70, 140, 140);
      for (var i = 0; i < B.length; i++) {
        var b = B[i], dx = cx - b.x, dy = cy - b.y, d2 = dx * dx + dy * dy + 100, d = Math.sqrt(d2), ac = GM / d2;
        var ax = ac * dx / d, ay = ac * dy / d;
        var mx2 = mx - b.x, my2 = my - b.y, md2 = mx2 * mx2 + my2 * my2;
        if (md2 < 90000) {
          var md = Math.sqrt(md2) + 1, am = Math.min(1400, 45000 / (md2 + 600));
          ax += am * mx2 / md;
          ay += am * my2 / md;
        }
        b.vx += ax * dt;
        b.vy += ay * dt;
        b.px = b.x;
        b.py = b.y;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < -W || b.x > 2 * W || b.y < -H || b.y > 2 * H) {
          var r = 140, a = Math.random() * 6.283, v = Math.sqrt(GM / r);
          b.x = cx + Math.cos(a) * r;
          b.y = cy + Math.sin(a) * r * 0.62;
          b.vx = -Math.sin(a) * v;
          b.vy = Math.cos(a) * v * 0.62;
          b.px = b.x;
          b.py = b.y;
        }
        x.strokeStyle = b.c;
        x.globalAlpha = 0.55;
        x.lineWidth = 1.3;
        x.beginPath();
        x.moveTo(b.px, b.py);
        x.lineTo(b.x, b.y);
        x.stroke();
        x.globalAlpha = 0.9;
        x.fillStyle = b.c;
        x.beginPath();
        x.arc(b.x, b.y, 1.8, 0, 6.283);
        x.fill();
      }
      x.globalAlpha = 1;
    }
    var fMs = performance.now() - f0;
    if (fMs > 16) {
      setTimeout(function () { if (!document.hidden) sRaf = requestAnimationFrame(f); else sRaf = 0; }, 80);
    } else {
      sRaf = requestAnimationFrame(f);
    }
  }
  sRaf = requestAnimationFrame(f);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && !sRaf) { last = performance.now(); sRaf = requestAnimationFrame(f); }
  });
})();
