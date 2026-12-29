/* ==========================================================================
   MBA (@mba.iiq) — Living Interactive Photo Backdrop & VisionOS Engine
   ========================================================================== */
(() => {
  const WHATSAPP_NUMBER = "9647718046415";

  const SERVICE_MAP = {
    car:      { ar: "جلسة تصوير خاصة للسيارة (Rolling + 4K Reels)", en: "Private Car Session (Rolling + 4K Reels)" },
    drift:    { ar: "تصوير متسابق درفت (120fps + حلبة)",             en: "Drift Driver Coverage (120fps Track)" },
    event:    { ar: "تغطية فعالية / بطولة سيارات",                   en: "Motorsport Event / Championship" },
    business: { ar: "باقة معارض السيارات / مراكز الـ PPF",           en: "Dealership / PPF Monthly Retainer" },
    cgi:      { ar: "إعلان سيارات ثلاثي الأبعاد (3D CGI)",            en: "3D CGI Automotive Commercial" },
  };

  const urlParams = new URLSearchParams(window.location.search);
  const isStatic = urlParams.has("static");
  if (isStatic) document.documentElement.classList.add("is-static");

  let currentLang = "ar";
  let selectedService = "car";
  let selectedCityAr = "بغداد";
  let selectedCityEn = "Baghdad";
  let activeStageSvc = "car";

  const htmlEl = document.documentElement;
  const langBtn = document.getElementById("langToggle");
  const navbar = document.getElementById("navbar");
  const progressBar = document.getElementById("scrollProgressBar");

  // =========================================================================
  // 1. LIVING CROSSFADING PHOTO BACKDROP (Scroll-Synced + Hover-Reactive!)
  // =========================================================================
  const layerA = document.getElementById("stageLayerA");
  const layerB = document.getElementById("stageLayerB");
  const livingStage = document.getElementById("livingStage");
  const cursorAura = document.getElementById("cursorAura");
  let useLayerA = true;
  let currentBgUrl = "assets/photos/ferrari_488_baghdad.jpg";
  let sectionBgUrl = currentBgUrl;

  function setLivingBackdrop(imgUrl) {
    if (!imgUrl || imgUrl === currentBgUrl || !layerA || !layerB) return;
    currentBgUrl = imgUrl;
    const incoming = useLayerA ? layerB : layerA;
    const outgoing = useLayerA ? layerA : layerB;
    incoming.style.backgroundImage = `url('${imgUrl}')`;
    incoming.classList.add("active");
    outgoing.classList.remove("active");
    useLayerA = !useLayerA;
  }

  // Scroll-section ambient backdrop sync
  if ("IntersectionObserver" in window) {
    const bgObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.dataset.bg) {
            sectionBgUrl = entry.target.dataset.bg;
            setLivingBackdrop(sectionBgUrl);
          }
        });
      },
      { threshold: 0.35 }
    );
    document.querySelectorAll("section[data-bg]").forEach((sec) => bgObs.observe(sec));
  }

  // Hover ANY gallery card, highlight card, or crew card -> ENTIRE page atmosphere morphs live!
  document.querySelectorAll("[data-ambient]").forEach((card) => {
    card.addEventListener("pointerenter", () => {
      if (card.dataset.ambient) setLivingBackdrop(card.dataset.ambient);
    });
    card.addEventListener("pointerleave", () => {
      setLivingBackdrop(sectionBgUrl);
    });
  });

  // =========================================================================
  // 2. REALISTIC CINEMA BOKEH / AUTOMOTIVE LIGHT-STREAK CANVAS
  // =========================================================================
  const bokehCanvas = document.getElementById("bokehCanvas");
  let pointerX = 0.5, pointerY = 0.4;
  let smoothPX = 0.5, smoothPY = 0.4;
  let scrollVelocity = 0;

  if (bokehCanvas && !isStatic) {
    const ctx = bokehCanvas.getContext("2d");
    const orbs = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 55 + Math.random() * 145,
      vx: (Math.random() - 0.5) * 0.00028,
      vy: (Math.random() - 0.5) * 0.00024,
      color: i % 3 === 0 ? [235, 25, 35] : i % 3 === 1 ? [255, 190, 140] : [90, 155, 255],
      alpha: 0.08 + Math.random() * 0.12,
    }));

    function resizeCanvas() {
      bokehCanvas.width = Math.max(1, Math.floor(window.innerWidth * 0.5));
      bokehCanvas.height = Math.max(1, Math.floor(window.innerHeight * 0.5));
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function drawBokeh() {
      const w = bokehCanvas.width;
      const h = bokehCanvas.height;
      ctx.clearRect(0, 0, w, h);

      for (const o of orbs) {
        o.x += o.vx + (smoothPX - 0.5) * 0.00035;
        o.y += o.vy - scrollVelocity * 0.00018;
        if (o.x < -0.2) o.x = 1.2;
        if (o.x > 1.2) o.x = -0.2;
        if (o.y < -0.2) o.y = 1.2;
        if (o.y > 1.2) o.y = -0.2;

        const cx = o.x * w;
        const cy = o.y * h;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, o.r);
        const [r, g, b] = o.color;
        grad.addColorStop(0, `rgba(${r},${g},${b},${o.alpha})`);
        grad.addColorStop(0.55, `rgba(${r},${g},${b},${o.alpha * 0.35})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, o.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(drawBokeh);
    }
    requestAnimationFrame(drawBokeh);
  }

  // Pointer Spatial Parallax Tracking
  window.addEventListener("pointermove", (e) => {
    pointerX = e.clientX / Math.max(1, window.innerWidth);
    pointerY = e.clientY / Math.max(1, window.innerHeight);
    if (cursorAura) {
      cursorAura.style.left = `${e.clientX}px`;
      cursorAura.style.top = `${e.clientY}px`;
    }
  }, { passive: true });

  // =========================================================================
  // 3. 60FPS SCROLL & SPATIAL PARALLAX ENGINE
  // =========================================================================
  const heroEl = document.getElementById("top");
  const heroVidBg = document.getElementById("heroVideoBackdrop");
  const heroInner = document.getElementById("heroInner");
  const floaters = Array.from(document.querySelectorAll(".floater[data-depth]"));

  const hlSection = document.getElementById("highlights");
  const hlTrack = document.getElementById("hlTrack");
  const hlFill = document.getElementById("hlProgressFill");
  const hlPrev = document.getElementById("hlPrev");
  const hlNext = document.getElementById("hlNext");

  let smoothY = window.scrollY;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  function scrollTick() {
    const targetY = window.scrollY;
    const prevY = smoothY;
    smoothY += (targetY - smoothY) * 0.12;
    scrollVelocity = Math.max(-40, Math.min(40, targetY - prevY));

    smoothPX += (pointerX - smoothPX) * 0.08;
    smoothPY += (pointerY - smoothPY) * 0.08;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progressBar.style.width = `${(clamp01(smoothY / maxScroll) * 100).toFixed(2)}%`;
    navbar.classList.toggle("scrolled", smoothY > 24);

    // Subtle 3D spatial shift on living background layer
    if (!isStatic && livingStage) {
      const dx = (smoothPX - 0.5) * -18;
      const dy = (smoothPY - 0.5) * -14;
      livingStage.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }

    // Hero Full-Bleed Cinema Zoom + Floating Photo Cards Depth Parallax
    if (!isStatic && heroEl && heroVidBg && heroInner) {
      const hp = clamp01(smoothY / (heroEl.offsetHeight || 850));
      heroVidBg.style.transform = `scale(${(1 + hp * 0.12).toFixed(4)}) translate3d(0, ${(hp * 42).toFixed(1)}px, 0)`;
      heroVidBg.style.opacity = (1 - hp * 0.65).toFixed(3);
      heroInner.style.transform = `translate3d(0, ${(-hp * 45).toFixed(1)}px, 0)`;
      heroInner.style.opacity = (1 - hp * 0.95).toFixed(3);

      floaters.forEach((fl) => {
        const d = parseFloat(fl.dataset.depth || "15");
        const fx = (smoothPX - 0.5) * d * 2.2;
        const fy = (smoothPY - 0.5) * d * 1.8 - hp * d * 3.5;
        fl.style.transform = `translate3d(${fx.toFixed(1)}px, ${fy.toFixed(1)}px, 0)`;
      });
    }

    // Sticky Spatial Highlights Carousel Scrub
    if (!isStatic && hlSection && hlTrack) {
      const rect = hlSection.getBoundingClientRect();
      const scrollable = Math.max(1, hlSection.offsetHeight - window.innerHeight);
      const rp = clamp01(-rect.top / scrollable);
      const maxShift = Math.max(0, hlTrack.scrollWidth - window.innerWidth + 24);
      const x = rp * maxShift;
      const tilt = Math.max(-4, Math.min(4, scrollVelocity * 0.08));
      hlTrack.style.transform = `translate3d(${(-x).toFixed(1)}px, 0, 0) skewX(${tilt.toFixed(2)}deg)`;
      if (hlFill) hlFill.style.width = `${(rp * 100).toFixed(1)}%`;
    }

    requestAnimationFrame(scrollTick);
  }
  requestAnimationFrame(scrollTick);

  if (hlPrev) hlPrev.addEventListener("click", () => window.scrollTo({ top: window.scrollY - 340, behavior: "smooth" }));
  if (hlNext) hlNext.addEventListener("click", () => window.scrollTo({ top: window.scrollY + 340, behavior: "smooth" }));

  // =========================================================================
  // 4. SMART LAZY VIDEO AUTOPLAY
  // =========================================================================
  if ("IntersectionObserver" in window) {
    const vidObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const v = entry.target;
          if (entry.isIntersecting) {
            const p = v.play();
            if (p && p.catch) p.catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { rootMargin: "180px 0px", threshold: 0.05 }
    );
    document.querySelectorAll("video.auto-vid").forEach((v) => vidObs.observe(v));
  }

  // =========================================================================
  // 5. FULL-BLEED IMMERSIVE SERVICES STAGE (Syncs BOTH Window + Entire Background Video!)
  // =========================================================================
  const tabsWrap = document.getElementById("serviceTabs");
  const tabBtns = Array.from(document.querySelectorAll("#serviceTabs .apple-tab"));
  const tabGlider = document.getElementById("tabGlider");
  const serviceVideo = document.getElementById("serviceVideo");
  const serviceBgVideo = document.getElementById("serviceBgVideo");
  const serviceVideoWrap = document.getElementById("serviceVideoWrap");
  const svcFullBg = document.getElementById("svcFullBg");
  const stageTitle = document.getElementById("stageTitle");
  const stageDesc = document.getElementById("stageDesc");
  const stageBookBtn = document.getElementById("stageBookBtn");

  function positionGlider(btn) {
    if (!tabGlider || !tabsWrap || !btn || window.innerWidth <= 720) return;
    const wrapRect = tabsWrap.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    tabGlider.style.left = `${(btnRect.left - wrapRect.left).toFixed(1)}px`;
    tabGlider.style.width = `${btnRect.width.toFixed(1)}px`;
  }

  function activateServiceTab(btn) {
    if (!btn) return;
    tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
    positionGlider(btn);

    const svc = btn.dataset.service;
    if (stageTitle) stageTitle.textContent = currentLang === "ar" ? btn.dataset.titleAr : btn.dataset.titleEn;
    if (stageDesc) stageDesc.textContent = currentLang === "ar" ? btn.dataset.descAr : btn.dataset.descEn;

    if (svc !== activeStageSvc && btn.dataset.vid) {
      activeStageSvc = svc;
      if (serviceVideoWrap) serviceVideoWrap.classList.add("switching");
      if (svcFullBg) svcFullBg.classList.add("switching");
      if (btn.dataset.poster) setLivingBackdrop(btn.dataset.poster);

      setTimeout(() => {
        [serviceVideo, serviceBgVideo].forEach((vid) => {
          if (!vid) return;
          vid.poster = btn.dataset.poster || "";
          vid.src = btn.dataset.vid;
          vid.load();
          const p = vid.play();
          if (p && p.catch) p.catch(() => {});
        });
        if (serviceVideoWrap) serviceVideoWrap.classList.remove("switching");
        if (svcFullBg) svcFullBg.classList.remove("switching");
      }, 120);
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => activateServiceTab(btn));
    btn.addEventListener("mouseenter", () => {
      if (window.matchMedia("(hover: hover)").matches) activateServiceTab(btn);
    });
  });

  window.addEventListener("resize", () => {
    const active = document.querySelector("#serviceTabs .apple-tab.active");
    if (active) positionGlider(active);
  });

  if (stageBookBtn) {
    stageBookBtn.addEventListener("click", () => {
      setService(activeStageSvc);
      document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => document.getElementById("clientName")?.focus(), 550);
    });
  }

  requestAnimationFrame(() => positionGlider(tabBtns[0]));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      const act = document.querySelector("#serviceTabs .apple-tab.active");
      if (act) positionGlider(act);
    });
  }

  // =========================================================================
  // 6. 10-SECOND LIQUID-GLASS WHATSAPP BOOKING
  // =========================================================================
  const clientName = document.getElementById("clientName");
  const carModel = document.getElementById("carModel");
  const bookingNotes = document.getElementById("bookingNotes");
  const waPreview = document.getElementById("waPreview");
  const waTime = document.getElementById("waTime");
  const sendWaBtn = document.getElementById("sendWaBtn");
  const bookingForm = document.getElementById("bookingForm");
  const step2 = document.getElementById("step2");
  const step3 = document.getElementById("step3");

  function buildWhatsAppMessage() {
    const name = clientName.value.trim();
    const car = carModel.value.trim();
    const notes = bookingNotes.value.trim();
    const svc = SERVICE_MAP[selectedService][currentLang];
    const city = currentLang === "ar" ? selectedCityAr : selectedCityEn;

    if (currentLang === "ar") {
      const lines = ["مرحباً فريق MBA،", `الخدمة: ${svc}`, `المدينة: ${city}`];
      if (name) lines.push(`الاسم / المعرض: ${name}`);
      if (car) lines.push(`السيارة / المشروع: ${car}`);
      if (notes) lines.push(`ملاحظات: ${notes}`);
      lines.push("بانتظار تفاصيل الباقة والمواعيد المتاحة.");
      return lines.join("\n");
    } else {
      const lines = ["Hello MBA Team,", `Service: ${svc}`, `Location: ${city}`];
      if (name) lines.push(`Name / Showroom: ${name}`);
      if (car) lines.push(`Vehicle / Project: ${car}`);
      if (notes) lines.push(`Notes: ${notes}`);
      lines.push("Looking forward to package details & availability.");
      return lines.join("\n");
    }
  }

  function updatePreview() {
    waPreview.textContent = buildWhatsAppMessage();
    const now = new Date();
    if (waTime) waTime.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const hasDetails = Boolean(clientName.value.trim() || carModel.value.trim());
    if (step2) step2.classList.toggle("active", hasDetails);
    if (step3) step3.classList.toggle("active", hasDetails);
  }

  function setService(val) {
    if (!SERVICE_MAP[val]) return;
    selectedService = val;
    document.querySelectorAll("#serviceChips .cfg-opt").forEach((b) => b.classList.toggle("active", b.dataset.val === val));
    updatePreview();
  }

  document.querySelectorAll("#serviceChips .cfg-opt").forEach((b) => b.addEventListener("click", () => setService(b.dataset.val)));
  document.querySelectorAll("#cityChips .cpill").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#cityChips .cpill").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      selectedCityAr = b.dataset.city;
      selectedCityEn = b.dataset.cityEn;
      updatePreview();
    });
  });

  [clientName, carModel, bookingNotes].forEach((inp) => inp.addEventListener("input", updatePreview));
  function launchWhatsApp() {
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage())}`, "_blank", "noopener");
  }
  sendWaBtn.addEventListener("click", launchWhatsApp);
  bookingForm.addEventListener("submit", (e) => { e.preventDefault(); launchWhatsApp(); });

  // =========================================================================
  // 7. GALLERY FILTER PILLS
  // =========================================================================
  document.querySelectorAll("#portfolioFilters .fpill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#portfolioFilters .fpill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      document.querySelectorAll("#archiveGrid .bento-card").forEach((tile) => {
        const cats = (tile.dataset.cats || "").split(" ");
        tile.classList.toggle("hidden", !(filter === "all" || cats.includes(filter)));
      });
    });
  });

  // =========================================================================
  // 8. 3D TILT + PORTRAIT REVEAL ON CREW CARDS
  // =========================================================================
  const crewCards = document.querySelectorAll(".tilt-card");
  if (urlParams.has("preview_portraits")) crewCards.forEach((c) => c.classList.add("show-portrait"));
  crewCards.forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -8;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
      card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-5px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    card.addEventListener("click", (e) => {
      if (window.matchMedia("(hover: none)").matches && !card.classList.contains("show-portrait")) {
        e.preventDefault();
        crewCards.forEach((c) => c.classList.remove("show-portrait"));
        card.classList.add("show-portrait");
      }
    });
  });

  // =========================================================================
  // 9. FROSTED LIGHTBOX
  // =========================================================================
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxVideo = document.getElementById("lightboxVideo");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  function openLightbox({ imgSrc, vidSrc, caption }) {
    lightboxImg.classList.remove("show");
    lightboxVideo.classList.remove("show");
    lightboxVideo.pause();
    if (vidSrc) {
      lightboxVideo.src = vidSrc;
      lightboxVideo.classList.add("show");
      const p = lightboxVideo.play();
      if (p && p.catch) p.catch(() => {});
    } else if (imgSrc) {
      lightboxImg.src = imgSrc;
      lightboxImg.alt = caption || "MBA";
      lightboxImg.classList.add("show");
    }
    lightboxCaption.textContent = caption || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxVideo.pause();
  }

  document.querySelectorAll("[data-lightbox-img], [data-lightbox-video]").forEach((el) => {
    el.addEventListener("click", () => openLightbox({ imgSrc: el.dataset.lightboxImg, vidSrc: el.dataset.lightboxVideo, caption: el.dataset.caption }));
  });
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  // =========================================================================
  // 10. PROGRESSIVE REVEAL & BILINGUAL SWITCHER
  // =========================================================================
  if (!isStatic && "IntersectionObserver" in window) {
    htmlEl.classList.add("js-reveal");
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll(".reveal").forEach((el) => revObs.observe(el));
  }

  function applyLanguage(lang) {
    currentLang = lang;
    htmlEl.lang = lang;
    htmlEl.dir = lang === "ar" ? "rtl" : "ltr";
    langBtn.textContent = lang === "ar" ? "EN" : "عربي";
    document.querySelectorAll("[data-ar][data-en]").forEach((el) => {
      const txt = el.dataset[lang];
      if (txt.includes("<span") || txt.includes("<bdi")) el.innerHTML = txt;
      else el.textContent = txt;
    });
    document.querySelectorAll("[data-ph-ar][data-ph-en]").forEach((inp) => {
      inp.placeholder = lang === "ar" ? inp.dataset.phAr : inp.dataset.phEn;
    });
    const activeTab = document.querySelector("#serviceTabs .apple-tab.active");
    if (activeTab) {
      if (stageTitle) stageTitle.textContent = lang === "ar" ? activeTab.dataset.titleAr : activeTab.dataset.titleEn;
      if (stageDesc) stageDesc.textContent = lang === "ar" ? activeTab.dataset.descAr : activeTab.dataset.descEn;
      requestAnimationFrame(() => positionGlider(activeTab));
    }
    updatePreview();
  }

  langBtn.addEventListener("click", () => applyLanguage(currentLang === "ar" ? "en" : "ar"));
  if (urlParams.get("lang") === "en") applyLanguage("en");
  else updatePreview();
})();
