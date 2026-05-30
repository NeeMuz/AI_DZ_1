(() => {
  "use strict";

  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const lerp = (a, b, t) => a + (b - a) * t;

  const nav = $("#nav");
  const scrollProgress = $(".scroll-progress");
  const sections = $$("section[id]");
  const navLinks = $$(".nav-links a");

  function initGlassShine() {
    $$(".glass").forEach((el) => {
      if (el.querySelector(".glass-shine")) return;
      const shine = document.createElement("div");
      shine.className = "glass-shine";
      shine.setAttribute("aria-hidden", "true");
      el.prepend(shine);
    });
  }

  function initNav() {
    const toggle = $(".menu-toggle", nav);
    toggle?.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href?.startsWith("#")) return;
        e.preventDefault();
        nav.classList.remove("open");
        toggle?.setAttribute("aria-expanded", "false");
        $(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", href);
      });
    });
  }

  function initReveal() {
    const config = [
      { sel: ".section-title", cls: ["reveal"] },
      { sel: ".about-text", cls: ["reveal", "reveal-left"] },
      { sel: ".about-stats li", cls: ["reveal", "reveal-right"], stagger: 0.12 },
      { sel: ".skills-grid .card-hover", cls: ["reveal"], stagger: 0.1 },
      { sel: ".projects-grid .card-hover", cls: ["reveal"], stagger: 0.12 },
      { sel: ".contact-intro", cls: ["reveal"] },
      { sel: ".contact-item", cls: ["reveal", "reveal-left"], stagger: 0.1 },
    ];
    config.forEach(({ sel, cls, stagger }) => {
      $$(sel).forEach((el, i) => {
        el.classList.add(...cls);
        if (stagger) el.style.transitionDelay = `${i * stagger}s`;
      });
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          target.classList.add("is-visible");
          target.style.willChange = "auto";
          observer.unobserve(target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    $$(".reveal").forEach((el) => observer.observe(el));
  }

  function initMouseEffects() {
    if (REDUCED_MOTION) return;
    const tilt = $("#bgTilt");
    const layers = $$(".parallax-item[data-depth]");
    const lightOuter = $("#mouseLightOuter");
    const lightCore = $("#mouseLightCore");
    let mouseX = innerWidth / 2;
    let mouseY = innerHeight / 2;
    let normX = 0;
    let normY = 0;
    let curNormX = 0;
    let curNormY = 0;
    let lightX = mouseX;
    let lightY = mouseY;
    let coreX = mouseX;
    let coreY = mouseY;
    let active = false;
    window.addEventListener("mousemove", ({ clientX, clientY }) => {
      mouseX = clientX;
      mouseY = clientY;
      normX = clientX / innerWidth - 0.5;
      normY = clientY / innerHeight - 0.5;
      active = true;
    }, { passive: true });
    window.addEventListener("mouseleave", () => {
      active = false;
      normX = 0;
      normY = 0;
    });
    const tick = () => {
      curNormX = lerp(curNormX, normX, 0.07);
      curNormY = lerp(curNormY, normY, 0.07);
      const tx = active ? mouseX : innerWidth / 2;
      const ty = active ? mouseY : innerHeight / 2;
      lightX = lerp(lightX, tx, 0.09);
      lightY = lerp(lightY, ty, 0.09);
      coreX = lerp(coreX, tx, 0.14);
      coreY = lerp(coreY, ty, 0.14);
      lightOuter?.style.setProperty("transform", `translate3d(${lightX}px,${lightY}px,0)`);
      lightCore?.style.setProperty("transform", `translate3d(${coreX}px,${coreY}px,0)`);
      if (tilt) {
        tilt.style.transform =
          `rotateX(${-curNormY * 10}deg) rotateY(${curNormX * 12}deg) translate3d(${curNormX * 40}px,${curNormY * 32}px,0)`;
        layers.forEach((layer) => {
          const d = parseFloat(layer.dataset.depth) || 40;
          layer.style.transform = `translate3d(${curNormX * d}px,${curNormY * d * 0.85}px,0)`;
        });
      }
      requestAnimationFrame(tick);
    };
    tick();
  }

  function initSnow() {
    if (REDUCED_MOTION) return;
    const canvas = $("#snowCanvas");
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    const FLAKE_COUNT = 70;
    const flakes = [];
    let width = 0;
    let height = 0;
    let tick = 0;
    let running = true;
    const spawnFlake = (aboveOnly = true) => {
      const radius = Math.random() * 1.4 + 0.6;
      return {
        x: Math.random() * width,
        y: aboveOnly ? -(Math.random() * height * 1.5 + radius + 10) : -(radius + Math.random() * 40),
        radius,
        speed: Math.random() * 0.45 + 0.25,
        swayAmp: Math.random() * 0.6 + 0.25,
        swaySpeed: Math.random() * 0.015 + 0.008,
        phase: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.35 + 0.2,
        depth: Math.random() * 0.5 + 0.5,
      };
    };
    const resize = () => {
      width = canvas.width = innerWidth;
      height = canvas.height = innerHeight;
      if (!flakes.length) {
        for (let i = 0; i < FLAKE_COUNT; i++) flakes.push(spawnFlake(true));
      }
    };
    const drawFlake = (f) => {
      const alpha = f.opacity * f.depth;
      ctx.globalAlpha = alpha;
      const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 2.2);
      glow.addColorStop(0, "rgba(255,255,255,0.95)");
      glow.addColorStop(0.4, "rgba(220,210,255,0.5)");
      glow.addColorStop(1, "rgba(196,165,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius * 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${alpha * 0.9})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fill();
    };
    const draw = () => {
      if (running) {
        ctx.clearRect(0, 0, width, height);
        tick++;
        for (const f of flakes) {
          f.y += f.speed * f.depth;
          f.x += Math.sin(tick * f.swaySpeed + f.phase) * f.swayAmp;
          if (f.y - f.radius > height) Object.assign(f, spawnFlake(false));
          drawFlake(f);
        }
      }
      requestAnimationFrame(draw);
    };
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      running = !document.hidden;
    });
    resize();
    draw();
  }

  function onScroll() {
    const docH = document.documentElement.scrollHeight - innerHeight;
    if (scrollProgress && docH > 0) {
      scrollProgress.style.width = `${(scrollY / docH) * 100}%`;
    }
    const pos = scrollY + 140;
    let current = "";
    for (const section of sections) {
      if (pos >= section.offsetTop) current = section.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
    });
  }

  initGlassShine();
  initNav();
  initReveal();
  initMouseEffects();
  initSnow();
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
