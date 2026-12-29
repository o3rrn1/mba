/* ==========================================================================
   MBA (@mba.iiq) — Apple Pro Keynote Interactive Scroll & Configurator Engine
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

  // Apple Scroll Choreography Elements
  const heroEl = document.getElementById("top");
  const heroCopy = document.getElementById("heroCopy");
  const heroFrame = document.getElementById("heroCinemaFrame");

  const hlSection = document.getElementById("highlights");
  const hlTrack = document.getElementById("hlTrack");
  const hlFill = document.getElementById("hlProgressFill");
  const hlPrev = document.getElementById("hlPrev");
  const hlNext = document.getElementById("hlNext");

  // =========================================================================
  // 1. 60FPS APPLE-STYLE SMOOTH SCROLL CHOREOGRAPHY
  // =========================================================================
  let smoothY = window.scrollY;
  let manualOffset = 0;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  function scrollTick() {
    const targetY = window.scrollY;
    smoothY += (targetY - smoothY) * 0.12;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const globalProg = clamp01(smoothY / maxScroll);
    progressBar.style.width = `${(globalProg * 100).toFixed(2)}%`;
    navbar.classList.toggle("scrolled", smoothY > 24);

    // A. Apple Keynote Hero Cinema Frame Expand on Scroll
    if (!isStatic && heroEl && heroFrame && heroCopy) {
      const p = clamp01(smoothY / 520);
      const scale = 0.94 + p * 0.08; // Smoothly grows from 0.94 -> 1.02 as you scroll into the reel
      const rad = 28 - p * 10;       // Crisp subtle radius tightening
      heroFrame.style.transform = `scale(${scale.toFixed(4)})`;
      heroFrame.style.borderRadius = `${rad.toFixed(1)}px`;
      heroCopy.style.transform = `translate3d(0, ${(-p * 36).toFixed(1)}px, 0)`;
      heroCopy.style.opacity = (1 - p * 0.82).toFixed(3);
    }

    // B. Sticky "Get the highlights." Horizontal Carousel Scrub
    if (!isStatic && hlSection && hlTrack) {
      const rect = hlSection.getBoundingClientRect();
      const scrollable = Math.max(1, hlSection.offsetHeight - window.innerHeight);
      const rp = clamp01(-rect.top / scrollable);
      const maxShift = Math.max(0, hlTrack.scrollWidth - window.innerWidth + 24);
      const rawX = rp * maxShift + manualOffset;
      const clampedX = Math.max(0, Math.min(maxShift, rawX));
      hlTrack.style.transform = `translate3d(${(-clampedX).toFixed(1)}px, 0, 0)`;
      if (hlFill) {
        const pct = maxShift > 0 ? (clampedX / maxShift) * 100 : 0;
        hlFill.style.width = `${pct.toFixed(1)}%`;
      }
    }

    requestAnimationFrame(scrollTick);
  }
  requestAnimationFrame(scrollTick);

  // Apple Carousel Prev / Next glass buttons gently scroll within the sticky section
  function nudgeHighlights(delta) {
    if (!hlSection) return;
    const target = window.scrollY + delta;
    window.scrollTo({ top: target, behavior: "smooth" });
  }
  if (hlPrev) hlPrev.addEventListener("click", () => nudgeHighlights(-340));
  if (hlNext) hlNext.addEventListener("click", () => nudgeHighlights(340));

  // =========================================================================
  // 2. SMART LAZY VIDEO AUTOPLAY (Only decodes visible videos -> silky 60fps!)
  // =========================================================================
  const autoVids = document.querySelectorAll("video.auto-vid");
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
    autoVids.forEach((v) => vidObs.observe(v));
  }

  // =========================================================================
  // 3. APPLE SLIDING GLASS SEGMENTED TABS FOR SERVICES
  // =========================================================================
  const tabsWrap = document.getElementById("serviceTabs");
  const tabBtns = Array.from(document.querySelectorAll("#serviceTabs .apple-tab"));
  const tabGlider = document.getElementById("tabGlider");
  const serviceVideo = document.getElementById("serviceVideo");
  const serviceVideoWrap = document.getElementById("serviceVideoWrap");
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

    if (svc !== activeStageSvc && serviceVideo && btn.dataset.vid) {
      activeStageSvc = svc;
      if (serviceVideoWrap) serviceVideoWrap.classList.add("switching");
      setTimeout(() => {
        serviceVideo.poster = btn.dataset.poster || "";
        serviceVideo.src = btn.dataset.vid;
        serviceVideo.load();
        const p = serviceVideo.play();
        if (p && p.catch) p.catch(() => {});
        if (serviceVideoWrap) serviceVideoWrap.classList.remove("switching");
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

  // Initial glider position after font/layout settle
  requestAnimationFrame(() => positionGlider(tabBtns[0]));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      const act = document.querySelector("#serviceTabs .apple-tab.active");
      if (act) positionGlider(act);
    });
  }

  // =========================================================================
  // 4. APPLE CONFIGURATOR — 10-SECOND WHATSAPP BOOKING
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
      const lines = [
        "مرحباً فريق MBA،",
        `الخدمة: ${svc}`,
        `المدينة: ${city}`,
      ];
      if (name) lines.push(`الاسم / المعرض: ${name}`);
      if (car) lines.push(`السيارة / المشروع: ${car}`);
      if (notes) lines.push(`ملاحظات: ${notes}`);
      lines.push("بانتظار تفاصيل الباقة والمواعيد المتاحة.");
      return lines.join("\n");
    } else {
      const lines = [
        "Hello MBA Team,",
        `Service: ${svc}`,
        `Location: ${city}`,
      ];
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
    if (waTime) {
      waTime.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    }
    const hasDetails = Boolean(clientName.value.trim() || carModel.value.trim());
    if (step2) step2.classList.toggle("active", hasDetails);
    if (step3) step3.classList.toggle("active", hasDetails);
  }

  function setService(val) {
    if (!SERVICE_MAP[val]) return;
    selectedService = val;
    document.querySelectorAll("#serviceChips .cfg-opt").forEach((b) => {
      b.classList.toggle("active", b.dataset.val === val);
    });
    updatePreview();
  }

  document.querySelectorAll("#serviceChips .cfg-opt").forEach((b) => {
    b.addEventListener("click", () => setService(b.dataset.val));
  });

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
    const msg = encodeURIComponent(buildWhatsAppMessage());
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank", "noopener");
  }
  sendWaBtn.addEventListener("click", launchWhatsApp);
  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    launchWhatsApp();
  });

  // =========================================================================
  // 5. GALLERY FILTER PILLS
  // =========================================================================
  document.querySelectorAll("#portfolioFilters .fpill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#portfolioFilters .fpill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      document.querySelectorAll("#archiveGrid .bento-card").forEach((tile) => {
        const cats = (tile.dataset.cats || "").split(" ");
        const show = filter === "all" || cats.includes(filter);
        tile.classList.toggle("hidden", !show);
      });
    });
  });

  // =========================================================================
  // 6. SUBTLE 3D TILT + PORTRAIT REVEAL ON CREW CARDS
  // =========================================================================
  const crewCards = document.querySelectorAll(".tilt-card");
  if (urlParams.has("preview_portraits")) {
    crewCards.forEach((c) => c.classList.add("show-portrait"));
  }
  crewCards.forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 7;
      card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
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
  // 7. FROSTED FULLSCREEN LIGHTBOX (PHOTO + LOOPING VIDEO)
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
    el.addEventListener("click", () => {
      openLightbox({
        imgSrc: el.dataset.lightboxImg,
        vidSrc: el.dataset.lightboxVideo,
        caption: el.dataset.caption,
      });
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  // =========================================================================
  // 8. PROGRESSIVE SCROLL REVEAL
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

  // =========================================================================
  // 9. BILINGUAL SWITCHER (AR RTL <-> EN LTR)
  // =========================================================================
  function applyLanguage(lang) {
    currentLang = lang;
    htmlEl.lang = lang;
    htmlEl.dir = lang === "ar" ? "rtl" : "ltr";
    langBtn.textContent = lang === "ar" ? "EN" : "عربي";

    document.querySelectorAll("[data-ar][data-en]").forEach((el) => {
      const txt = el.dataset[lang];
      if (txt.includes("<span") || txt.includes("<bdi")) {
        el.innerHTML = txt;
      } else {
        el.textContent = txt;
      }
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

  if (urlParams.get("lang") === "en") {
    applyLanguage("en");
  } else {
    updatePreview();
  }
})();
