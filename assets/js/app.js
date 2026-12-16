/* جِدّی‌اَپس — micro-interactions, scroll reveals, 3D tilt, counters */
(() => {
  "use strict";

  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const FA = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  const faNum = (n) => String(n).replace(/\d/g, (d) => FA[+d]);

  /* ---------- Sticky header state ---------- */
  const topbar = document.getElementById("topbar");
  let lastScrolled = null;
  const onScroll = () => {
    const scrolled = window.scrollY > 24;
    if (scrolled !== lastScrolled) {
      lastScrolled = scrolled;
      topbar?.classList.toggle("is-scrolled", scrolled);
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Cursor spotlight ---------- */
  const spotlight = document.querySelector(".spotlight");
  if (spotlight && finePointer && !reduced) {
    let raf = 0;
    let px = 0;
    let py = 0;
    window.addEventListener(
      "pointermove",
      (e) => {
        px = e.clientX;
        py = e.clientY;
        root.classList.add("has-pointer");
        if (!raf) {
          raf = requestAnimationFrame(() => {
            raf = 0;
            spotlight.style.setProperty("--mx", px + "px");
            spotlight.style.setProperty("--my", py + "px");
          });
        }
      },
      { passive: true }
    );
  }


  /* ---------- Hero fan: gentle pointer parallax ---------- */
  const fanItems = document.querySelectorAll(".fan__item");
  if (fanItems.length && finePointer && !reduced) {
    let fraf = 0;
    let nx = 0;
    let ny = 0;
    const applyFan = () => {
      fraf = 0;
      fanItems.forEach((item, i) => {
        const depth = i < 2 ? 1 : 1.35; // outer tiles respond a touch more
        const sign = i < 2 ? -1 : 1;
        item.style.setProperty("--px", (nx * depth * sign).toFixed(3));
        item.style.setProperty("--py", (ny * depth * 0.6).toFixed(3));
      });
    };
    const hero = document.querySelector(".hero");
    hero?.addEventListener(
      "pointermove",
      (e) => {
        const r = hero.getBoundingClientRect();
        nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        if (!fraf) fraf = requestAnimationFrame(applyFan);
      },
      { passive: true }
    );
    hero?.addEventListener("pointerleave", () => {
      nx = 0;
      ny = 0;
      if (!fraf) fraf = requestAnimationFrame(applyFan);
    });
  }

  /* ---------- Scroll reveals ---------- */
  const revealEls = document.querySelectorAll(".reveal, .app");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
    // Safety net: never leave content invisible if the observer misbehaves
    window.setTimeout(() => revealEls.forEach((el) => el.classList.add("is-in")), 4200);
  }

  /* ---------- 3D tilt + specular sheen on app cards ---------- */
  const MAX_TILT = 5.5;
  document.querySelectorAll(".app").forEach((card, index) => {
    if (!finePointer || reduced) return;

    let raf = 0;
    let target = null;

    const apply = () => {
      raf = 0;
      if (!target) return;
      const { x, y, w, h } = target;
      const nx = (x - w / 2) / (w / 2); // -1 … 1 (left → right)
      const ny = (y - h / 2) / (h / 2); // -1 … 1 (top → bottom)
      const rx = -ny * MAX_TILT;
      const ry = nx * MAX_TILT;
      card.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-6px)`;
      card.style.setProperty("--cx", ((nx + 1) / 2) * 100 + "%");
      card.style.setProperty("--cy", ((ny + 1) / 2) * 100 + "%");
    };

    card.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      target = { x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width, h: rect.height };
      if (!raf) raf = requestAnimationFrame(apply);
    });

    const reset = () => {
      target = null;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      card.style.transform = "";
      card.style.setProperty("--cx", "50%");
      card.style.setProperty("--cy", "0%");
    };
    card.addEventListener("pointerleave", reset);
    card.addEventListener("pointercancel", reset);
    card.addEventListener("blur", reset, true);

    // Subtle parallax on the aura driven by index so the grid feels alive
    if (index % 2 === 1) card.style.setProperty("--float-delay", "-3s");
  });

  /* ---------- Click ripple ---------- */
  if (!reduced) {
    document.querySelectorAll(".app").forEach((card) => {
      card.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch") return; // taps already respond with hover-free press
        const rect = card.getBoundingClientRect();
        const ripple = document.createElement("span");
        ripple.className = "ripple";
        ripple.style.left = e.clientX - rect.left + "px";
        ripple.style.top = e.clientY - rect.top + "px";
        card.querySelector(".app__body")?.appendChild(ripple);
        requestAnimationFrame(() => ripple.classList.add("is-on"));
        window.setTimeout(() => ripple.remove(), 950);
      });
    });
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll(".stat b[data-count]");
  const runCounter = (el) => {
    const end = Number(el.dataset.count) || 0;
    if (!end || reduced) return;
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const dur = 1300;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + faNum(Math.round(end * eased)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = prefix + faNum(0) + suffix;
    requestAnimationFrame(tick);
  };
  if (counters.length) {
    if (!("IntersectionObserver" in window) || reduced) {
      // leave the pre-rendered Persian numbers in place
    } else {
      const cio = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            runCounter(entry.target);
            cio.unobserve(entry.target);
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach((el) => {
        if ((Number(el.dataset.count) || 0) > 0) cio.observe(el);
      });
    }
  }

  /* ---------- Gentle scroll-linked aurora parallax ---------- */
  const auroras = document.querySelectorAll(".aurora");
  if (auroras.length && finePointer && !reduced) {
    let araf = 0;
    const move = () => {
      araf = 0;
      const y = window.scrollY;
      auroras.forEach((a, i) => {
        const speed = [0.06, -0.04, 0.09][i] || 0.05;
        a.style.marginTop = (y * speed).toFixed(1) + "px";
      });
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!araf) araf = requestAnimationFrame(move);
      },
      { passive: true }
    );
  }
})();
