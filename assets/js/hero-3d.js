(function () {
  var $ = function (s) { return document.querySelector(s); };
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* ---------- 3D hero: procedural laptop ---------- */
  var S = window.KD_STATE = { rx: 0, ry: -0.5, vx: 0, vy: 0, drag: false, sc: 0, mx: 0, my: 0, intro: 1, open: 0, glow: 0, fade: 0 };
  var grp;

  if (window.THREE) {
    var cv = $("#gl"), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    if (THREE.ACESFilmicToneMapping) {
      R.toneMapping = THREE.ACESFilmicToneMapping;
      R.toneMappingExposure = 1.18;
    }
    if (THREE.SRGBColorSpace) R.outputColorSpace = THREE.SRGBColorSpace;
    var sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    cam.position.set(0, 1.3, 8.2);

    /* Procedural studio environment for realistic anodized aluminum reflections */
    if (THREE.PMREMGenerator) {
      var pmrem = new THREE.PMREMGenerator(R);
      var envSc = new THREE.Scene();
      envSc.background = new THREE.Color(0x0b0e17);
      var sb1 = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      sb1.position.set(0, 6, 4);
      sb1.lookAt(0, 0, 0);
      var sb2 = new THREE.Mesh(new THREE.PlaneGeometry(8, 3), new THREE.MeshBasicMaterial({ color: 0x7cf5c8 }));
      sb2.position.set(6, 2, -2);
      sb2.lookAt(0, 0, 0);
      var sb3 = new THREE.Mesh(new THREE.PlaneGeometry(8, 3), new THREE.MeshBasicMaterial({ color: 0x7a8cff }));
      sb3.position.set(-6, 2, -2);
      sb3.lookAt(0, 0, 0);
      envSc.add(sb1, sb2, sb3);
      sc.environment = pmrem.fromScene(envSc, 0.04).texture;
      pmrem.dispose();
    }

    grp = new THREE.Group();
    sc.add(grp);
    var lap = new THREE.Group();
    lap.position.y = -0.9;
    grp.add(lap);

    var metal = new THREE.MeshPhysicalMaterial({ color: 0xb0b8c8, metalness: 0.85, roughness: 0.25, clearcoat: 0.35, clearcoatRoughness: 0.2, envMapIntensity: 1.35 });
    var dark = new THREE.MeshStandardMaterial({ color: 0x07080c, metalness: 0.35, roughness: 0.55 });

    function rr(w, h, r) {
      var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r);
      s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h);
      s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r);
      s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }

    function slab(w, h, d, r, bv) {
      var g = new THREE.ExtrudeGeometry(rr(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 3, curveSegments: 10 });
      g.translate(0, 0, -d / 2);
      return g;
    }

    var base = new THREE.Mesh(slab(3.3, 2.2, 0.04, 0.12, 0.012), metal);
    base.rotation.x = -Math.PI / 2;
    base.position.y = 0.0;
    lap.add(base);

    var deck = new THREE.Mesh(slab(3.04, 1.38, 0.01, 0.07, 0.003), dark);
    deck.rotation.x = -Math.PI / 2;
    deck.position.set(0, 0.05, -0.27);
    lap.add(deck);

    var pad = new THREE.Mesh(slab(1.1, 0.64, 0.008, 0.05, 0.003), new THREE.MeshStandardMaterial({ color: 0x242832, metalness: 0.7, roughness: 0.22 }));
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, 0.052, 0.68);
    lap.add(pad);

    var keyMat = new THREE.MeshStandardMaterial({ color: 0x12141c, emissive: 0x7cf5c8, emissiveIntensity: 0.14, metalness: 0.45, roughness: 0.42 });
    var cols = 14, rowsN = 5;
    var keys = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.165, 0.026, 0.15),
      keyMat,
      cols * rowsN - 6
    );
    var dm = new THREE.Object3D(), k = 0;
    for (var r = 0; r < rowsN; r++) {
      for (var q = 0; q < cols; q++) {
        if (r === 4 && q >= 4 && q <= 9) continue;
        dm.position.set(-1.33 + q * 0.205, 0.068, -0.8 + r * 0.2);
        dm.updateMatrix();
        keys.setMatrixAt(k++, dm.matrix);
      }
    }
    lap.add(keys);

    var spacebar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.026, 0.15), keyMat);
    spacebar.position.set(-0.005, 0.068, -0.8 + 4 * 0.2);
    lap.add(spacebar);

    var hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 16), new THREE.MeshStandardMaterial({ color: 0x2a2e38, metalness: 0.9, roughness: 0.35 }));
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, 0.05, -1.07);
    lap.add(hinge);

    var lid = new THREE.Group();
    lid.position.set(0, 0.05, -1.05);
    lid.rotation.x = -0.2;
    lap.add(lid);

    var shell = new THREE.Mesh(slab(3.3, 2.15, 0.035, 0.1, 0.01), metal);
    shell.position.y = 1.08;
    lid.add(shell);

    var bez = new THREE.Mesh(slab(3.2, 2.05, 0.012, 0.06, 0.002), dark);
    bez.position.set(0, 1.08, 0.04);
    lid.add(bez);

    var cam1 = new THREE.Mesh(new THREE.CircleGeometry(0.028, 20), new THREE.MeshBasicMaterial({ color: 0x1b1f2a }));
    cam1.position.set(0, 2.07, 0.0475);
    lid.add(cam1);

    /* Subtle glowing emblem on back of lid for 360° drag */
    var logoC = document.createElement("canvas");
    logoC.width = 256;
    logoC.height = 128;
    var lg = logoC.getContext("2d");
    lg.fillStyle = "#7cf5c8";
    lg.font = "700 64px 'Space Grotesk',sans-serif";
    lg.textAlign = "center";
    lg.textBaseline = "middle";
    lg.fillText("KD", 128, 66);
    var logoMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.21),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(logoC), transparent: true, opacity: 0.75 })
    );
    logoMesh.rotation.y = Math.PI;
    logoMesh.position.set(0, 1.08, -0.029);
    lid.add(logoMesh);

    /* screen texture with code (512x320 scaled 0.5x for 4x faster texture uploads) */
    var sc2 = document.createElement("canvas");
    sc2.width = 512;
    sc2.height = 320;
    var g = sc2.getContext("2d");
    g.scale(0.5, 0.5);
    var PJ = [
      { k: "GENAI  ·  FASTAPI", t: "Event Planner", d: "Plans events and budgets with rules, Gemini for ideas", s: "Python  ·  FastAPI  ·  Pydantic  ·  pytest", u: "event-planner-ten-ruby.vercel.app" },
      { k: "GENAI  ·  NEXT.JS", t: "FanFlow AI", d: "Match-day assistant for World Cup 2026 fans", s: "Next.js  ·  TypeScript  ·  Gemini  ·  Jest", u: "fanflow-ai-six.vercel.app" },
      { k: "MERN  ·  TYPESCRIPT", t: "EcoTrace", d: "Carbon footprint tracker with an AI assistant", s: "React  ·  Node.js  ·  MongoDB  ·  JWT", u: "ecotrace-mu.vercel.app" },
      { k: "JAVASCRIPT  ·  CANVAS", t: "AstroSim AI", d: "2D gravity sandbox with a voice AI tutor", s: "Canvas  ·  MathJax  ·  Gemini  ·  Web Speech", u: "astrosim-ai.vercel.app" }
    ];

    function drawScreen(t) {
      var gr = g.createLinearGradient(0, 0, 1024, 640);
      gr.addColorStop(0, "#080c18");
      gr.addColorStop(1, "#131032");
      g.fillStyle = gr;
      g.fillRect(0, 0, 1024, 640);

      /* Window chrome bar */
      g.fillStyle = "rgba(255,255,255,0.04)";
      g.fillRect(0, 0, 1024, 64);
      g.fillStyle = "rgba(255,255,255,0.08)";
      g.fillRect(0, 64, 1024, 1);
      ["#ff5f56", "#ffbd2e", "#27c93f"].forEach(function (c, idx) {
        g.fillStyle = c;
        g.beginPath();
        g.arc(38 + idx * 24, 32, 7, 0, 7);
        g.fill();
      });
      g.fillStyle = "rgba(255,255,255,0.06)";
      g.fillRect(310, 16, 404, 32);
      g.font = "500 18px monospace";
      g.fillStyle = "#98a2b3";
      g.textAlign = "center";
      g.fillText("kunaldeshmukh.dev · live", 512, 38);
      g.textAlign = "left";

      var P = 4.6, i = Math.floor(t / P) % PJ.length, ph = (t % P) / P;
      var a = ph < 0.1 ? ph / 0.1 : ph > 0.9 ? (1 - ph) / 0.1 : 1, d = PJ[i];
      a = Math.max(0, Math.min(1, a));
      g.globalAlpha = a;
      g.font = "600 20px 'Space Grotesk',sans-serif";
      g.fillStyle = "#7cf5c8";
      g.fillText(d.k, 52, 148);
      g.font = "700 84px 'Space Grotesk',sans-serif";
      g.fillStyle = "#f5f7fc";
      g.fillText(d.t, 52, 246);
      g.font = "500 30px 'Space Grotesk',sans-serif";
      g.fillStyle = "#cfd6e6";
      g.fillText(d.d, 52, 316);
      g.font = "500 24px 'Space Grotesk',sans-serif";
      g.fillStyle = "#9aa4bf";
      g.fillText(d.s, 52, 380);

      /* Mini terminal bar at bottom */
      g.fillStyle = "rgba(124,245,200,0.09)";
      g.fillRect(52, 436, 920, 68);
      g.fillStyle = "#7cf5c8";
      g.fillRect(52, 436, 4, 68);
      g.font = "500 22px monospace";
      g.fillStyle = "#7cf5c8";
      g.fillText("$ deploy --target " + d.u, 76, 478);
      if (Math.floor(t * 2.5) % 2 === 0) {
        g.fillRect(76 + g.measureText("$ deploy --target " + d.u).width + 8, 458, 12, 24);
      }
      g.globalAlpha = 1;
      for (var j = 0; j < PJ.length; j++) {
        g.fillStyle = j === i ? "#7cf5c8" : "rgba(255,255,255,.2)";
        g.beginPath();
        g.arc(52 + j * 24, 578, 6, 0, 7);
        g.fill();
      }
      var gx2 = ((t * 220) % 1700) - 500;
      g.save();
      g.globalCompositeOperation = "lighter";
      var gl = g.createLinearGradient(gx2, 0, gx2 + 260, 640);
      gl.addColorStop(0, "rgba(255,255,255,0)");
      gl.addColorStop(0.5, "rgba(255,255,255,.07)");
      gl.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gl;
      g.fillRect(0, 0, 1024, 640);
      g.restore();
    }

    drawScreen(0);
    var stx = new THREE.CanvasTexture(sc2);
    if (THREE.SRGBColorSpace) stx.colorSpace = THREE.SRGBColorSpace;
    if (R.capabilities && R.capabilities.getMaxAnisotropy) {
      stx.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
    }
    var smat = new THREE.MeshBasicMaterial({ map: stx, color: 0x000000 });
    var scr = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.875), smat);
    scr.position.set(0, 1.08, 0.058);
    lid.add(scr);

    var gc = document.createElement("canvas");
    gc.width = gc.height = 128;
    var gx = gc.getContext("2d"), gg = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gg.addColorStop(0, "rgba(124,245,200,.55)");
    gg.addColorStop(1, "rgba(124,245,200,0)");
    gx.fillStyle = gg;
    gx.fillRect(0, 0, 128, 128);
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    halo.scale.set(7, 5, 1);
    halo.position.set(0, 1.08, -0.25);
    lid.add(halo);

    /* soft contact shadow + glow floor */
    var shC = document.createElement("canvas");
    shC.width = shC.height = 128;
    var shX = shC.getContext("2d"), shG = shX.createRadialGradient(64, 64, 8, 64, 64, 64);
    shG.addColorStop(0, "rgba(0,0,0,0.55)");
    shG.addColorStop(1, "rgba(0,0,0,0)");
    shX.fillStyle = shG;
    shX.fillRect(0, 0, 128, 128);
    var shPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 3.6),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shC), transparent: true, depthWrite: false })
    );
    shPlane.rotation.x = -Math.PI / 2;
    shPlane.position.y = -0.99;
    grp.add(shPlane);

    var fl = new THREE.Mesh(new THREE.RingGeometry(2.05, 2.1, 96), new THREE.MeshBasicMaterial({ color: 0x7cf5c8, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
    fl.rotation.x = -Math.PI / 2;
    fl.position.y = -1.0;
    grp.add(fl);
    var fl2 = fl.clone();
    fl2.scale.set(1.3, 1.3, 1.3);
    fl2.material = fl.material.clone();
    fl2.material.color.set(0x8b7bff);
    fl2.material.opacity = 0;
    grp.add(fl2);

    sc.add(new THREE.AmbientLight(0xffffff, 1.05));
    var dl = new THREE.DirectionalLight(0xffffff, 1.6);
    dl.position.set(3, 6, 5);
    sc.add(dl);
    var l1 = new THREE.PointLight(0x7cf5c8, 2.4, 20);
    l1.position.set(0, 1.5, 3.5);
    var l2 = new THREE.PointLight(0x8b7bff, 2.4, 20);
    l2.position.set(-4, 1, -3);
    sc.add(l1, l2);

    function rs() {
      var w = innerWidth, h = innerHeight || 1;
      R.setPixelRatio(Math.min(devicePixelRatio || 1, w < 960 ? 1.5 : 2));
      R.setSize(w, h, false);
      cam.aspect = w / h;
      var mob = w < 960;
      S.mob = mob;
      var tanHalf = Math.tan((cam.fov * Math.PI) / 360);
      if (mob) {
        var zMob = w < 600 ? 14.5 : (w < 780 ? 13.0 : 12.0);
        S.camZ = zMob;
        cam.position.z = zMob + S.intro * 3;
        var halfHMob = zMob * tanHalf;
        var halfWMob = halfHMob * cam.aspect;
        var fitW = Math.min(1, (halfWMob * 0.88) / 2.2);
        var fitH = Math.min(1, (halfHMob * 0.44) / 1.35);
        S.scScale = Math.max(0.55, Math.min(fitW, fitH));
        S.px = 0;
        S.py = -(halfHMob * 0.42);
      } else {
        var zDesk = 8.2;
        S.camZ = zDesk;
        cam.position.z = zDesk + S.intro * 3;
        var halfHDesk = zDesk * tanHalf;
        var halfWDesk = halfHDesk * cam.aspect;
        var fitRight = Math.min(1, (halfWDesk * 0.46) / 2.05);
        var fitHeight = Math.min(1, (halfHDesk * 0.72) / 1.6);
        S.scScale = Math.max(0.62, Math.min(fitRight, fitHeight));
        S.px = halfWDesk * 0.5;
        S.py = 0;
      }
      grp.scale.setScalar(S.scScale);
      cam.updateProjectionMatrix();
      S.ay = null;
    }
    rs();
    addEventListener("resize", rs);

    var hero = $("#hero"), lx = 0, ly = 0;
    hero.addEventListener("pointerdown", function (e) {
      if (e.target.closest("a")) return;
      S.drag = true;
      lx = e.clientX;
      ly = e.clientY;
    });
    addEventListener("pointermove", function (e) {
      S.mx = e.clientX / innerWidth - 0.5;
      S.my = e.clientY / innerHeight - 0.5;
      if (S.drag) {
        S.vy = (e.clientX - lx) * 0.01;
        S.vx = (e.clientY - ly) * 0.004;
        lx = e.clientX;
        ly = e.clientY;
      }
    });
    ["pointerup", "pointercancel"].forEach(function (t) {
      addEventListener(t, function () { S.drag = false; });
    });

    var clk = new THREE.Clock(), TP = Math.PI * 2, rafId = 0;
    function loop() {
      var t = clk.getElapsedTime();
      S.ry += S.vy;
      S.rx = Math.max(-0.5, Math.min(0.5, S.rx + S.vx));
      if (!S.drag) {
        S.vy *= 0.94;
        S.vx *= 0.9;
        S.rx *= 0.97;
        if (Math.abs(S.vy) < 0.004) {
          var b0 = Math.round(S.ry / TP) * TP;
          S.ry += (b0 + Math.sin(t * 0.6) * 0.45 - S.ry) * 0.03;
        }
      }
      grp.rotation.y = S.ry + S.sc * TP;
      grp.rotation.x = 0.18 + S.rx;
      var sm = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
      var aboutEl = $("#about");
      if (aboutEl) {
        var ayy = (S.fr = ((S.fr || 0) + 1) % 30) === 1 || S.ay == null
          ? (S.ay = aboutEl.offsetTop - innerHeight * 0.92)
          : S.ay;
        S.fade = sm((scrollY - Math.max(0, ayy)) / (innerHeight * 0.45));
      }
      lid.rotation.x = 1.5 - 1.7 * S.open;
      smat.color.setScalar(S.glow);
      halo.material.opacity = 0.45 * S.glow;
      l1.intensity = 0.4 + 2 * S.glow;
      grp.position.y = Math.sin(t * 1.1) * 0.08 + (S.py || 0);
      grp.position.x = (S.px || 0) * (1 - S.fade);
      cv.style.opacity = 1 - S.fade;
      fl.rotation.z = t * 0.3;
      fl2.rotation.z = -t * 0.2;
      cam.position.x += (S.mx * 1.4 - cam.position.x) * 0.05;
      cam.position.y += (1.3 - S.my * 0.9 - cam.position.y) * 0.05;
      cam.position.z += ((S.camZ || 8.2) + S.intro * 3 - cam.position.z) * 0.08;
      cam.lookAt(0, 0.2, 0);
      if (S.fade < 0.5 && S.open > 0.05 && S.fr % 6 === 0) {
        drawScreen(t);
        stx.needsUpdate = true;
      }
      if (document.hidden) {
        rafId = 0;
        return;
      }
      if (S.fade > 0.99) {
        cv.style.visibility = "hidden";
        rafId = requestAnimationFrame(loop);
        return;
      }
      cv.style.visibility = "";
      if (S.fade > 0.9 && S.fr % 2) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      var r0 = performance.now();
      R.render(sc, cam);
      var rMs = performance.now() - r0;
      if (rMs > 24) {
        setTimeout(function () {
          if (!document.hidden) rafId = requestAnimationFrame(loop);
          else rafId = 0;
        }, Math.min(180, Math.round(rMs * 2)));
      } else {
        rafId = requestAnimationFrame(loop);
      }
    }
    rafId = requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && !rafId) rafId = requestAnimationFrame(loop);
    });
  } else {
    var glEl = $("#gl");
    if (glEl) glEl.remove();
  }

  /* ---------- ScrollTrigger integration for 3D hero ---------- */
  if (window.gsap && window.ScrollTrigger && !reduce && grp) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.to(S, { sc: 1, scrollTrigger: { trigger: "main", start: "top top", end: "bottom bottom", scrub: 1 } });
  }
})();
