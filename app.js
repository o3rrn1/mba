/* ==========================================================================
   MBA (@mba.iiq) — V3 Scroll-Driven Cinema Choreography & Interactive Engine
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

  const htmlEl = document.documentElement;
  const langBtn = document.getElementById("langToggle");
  const navbar = document.getElementById("navbar");
  const progressBar = document.getElementById("scrollProgressBar");
  const hudTimecode = document.getElementById("hudTimecode");

  // Hero parallax nodes
  const heroEl = document.getElementById("top");
  const heroStage = document.getElementById("heroStage");
  const heroInner = document.getElementById("heroInner");
  const scrollCue = document.getElementById("scrollCue");

  // Sticky Scroll-Scrubbed Cinema Wall nodes
  const reelWall = document.getElementById("reelwall");
  const trackA = document.getElementById("reelTrackA");
  const trackB = document.getElementById("reelTrackB");
  const rwFill = document.getElementById("rwScrubFill");
  const rwPct = document.getElementById("rwScrubPct");

  // Archive Parallax columns
  const parallaxCols = Array.from(document.querySelectorAll(".archive-col[data-parallax]"));

  // =========================================================================
  // 1. MASTER 60FPS SCROLL-DRIVEN CHOREOGRAPHY (Smooth Inertial Lerp Engine)
  // =========================================================================
  let targetY = window.scrollY;
  let smoothY = window.scrollY;
  let smoothSkew = 0;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  function formatTimecode(progress) {
    const totalFrames = Math.floor(progress * 24 * 24); // 24s @ 24fps
    const ff = String(totalFrames % 24).padStart(2, "0");
    const ss = String(Math.floor(totalFrames / 24) % 60).padStart(2, "0");
    const mm = String(Math.floor(totalFrames / (24 * 60))).padStart(2, "0");
    return `TC 00:${mm}:${ss}:${ff}`;
  }

  function renderScrollFrame() {
    targetY = window.scrollY;
    const prevY = smoothY;
    smoothY += (targetY - smoothY) * 0.11;
    const vel = targetY - prevY;
    const targetSkew = Math.max(-5, Math.min(5, vel * 0.08));
    smoothSkew += (targetSkew - smoothSkew) * 0.12;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const globalProg = clamp01(smoothY / maxScroll);

    // A. Top Progress Laser & Camera Timecode
    progressBar.style.width = `${(globalProg * 100).toFixed(2)}%`;
    if (hudTimecode) hudTimecode.textContent = formatTimecode(globalProg);
    navbar.classList.toggle("scrolled", smoothY > 24);

    // B. Hero Scroll-Zoom & Depth Parallax
    if (!isStatic && heroEl) {
      const heroH = heroEl.offsetHeight || 800;
      const hp = clamp01(smoothY / heroH);
      heroStage.style.transform = `scale(${(1 + hp * 0.14).toFixed(4)}) translate3d(0, ${(hp * 48).toFixed(1)}px, 0)`;
      heroStage.style.opacity = (1 - hp * 0.55).toFixed(3);
      heroInner.style.transform = `translate3d(0, ${(-hp * 65).toFixed(1)}px, 0)`;
      heroInner.style.opacity = (1 - hp * 1.15).toFixed(3);
      if (scrollCue) scrollCue.style.opacity = (1 - hp * 3).toFixed(3);
    }

    // C. Sticky Dual-Track Horizontal Cinema Scrub + Momentum Skew
    if (!isStatic && reelWall && trackA && trackB) {
      const rect = reelWall.getBoundingClientRect();
      const scrollable = Math.max(1, reelWall.offsetHeight - window.innerHeight);
      const rp = clamp01(-rect.top / scrollable);

      const vw = window.innerWidth;
      const maxShiftA = Math.max(0, trackA.scrollWidth - vw + 48);
      const maxShiftB = Math.max(0, trackB.scrollWidth - vw + 48);

      // Track A glides left-to-right (-maxShift -> 0), Track B glides right-to-left (0 -> -maxShift)
      const xA = -maxShiftA * (1 - rp);
      const xB = -maxShiftB * rp;
      const sk = Math.abs(smoothSkew) < 0.04 ? 0 : smoothSkew;

      trackA.style.transform = `translate3d(${xA.toFixed(1)}px, 0, 0) skewX(${sk.toFixed(2)}deg)`;
      trackB.style.transform = `translate3d(${xB.toFixed(1)}px, 0, 0) skewX(${(-sk).toFixed(2)}deg)`;

      if (rwFill) rwFill.style.width = `${(rp * 100).toFixed(1)}%`;
      if (rwPct) rwPct.textContent = `${String(Math.round(rp * 100)).padStart(2, "0")}%`;
    }

    // D. 3-Column Archive Depth Parallax (Desktop only)
    if (!isStatic && window.innerWidth > 1024 && parallaxCols.length) {
      const archiveSec = document.getElementById("portfolio");
      if (archiveSec) {
        const aRect = archiveSec.getBoundingClientRect();
        const vh = window.innerHeight;
        if (aRect.top < vh && aRect.bottom > 0) {
          const ap = clamp01((vh - aRect.top) / (vh + aRect.height)) - 0.5; // -0.5 .. +0.5
          parallaxCols.forEach((col) => {
            const amp = parseFloat(col.dataset.parallax || "0");
            col.style.transform = `translate3d(0, ${(ap * amp * 2).toFixed(1)}px, 0)`;
          });
        }
      }
    } else if (parallaxCols.length) {
      parallaxCols.forEach((col) => { col.style.transform = ""; });
    }

    requestAnimationFrame(renderScrollFrame);
  }
  requestAnimationFrame(renderScrollFrame);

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
      { rootMargin: "160px 0px", threshold: 0.05 }
    );
    autoVids.forEach((v) => vidObs.observe(v));
  }

  // =========================================================================
  // 3. INTERACTIVE LIVE-VIDEO SERVICES STAGE (Hover + Tap + Scroll-Spy)
  // =========================================================================
  const svcRows = Array.from(document.querySelectorAll(".svc-row"));
  const serviceVideo = document.getElementById("serviceVideo");
  const serviceMonitor = document.getElementById("serviceMonitor");
  const monitorScreen = serviceMonitor?.querySelector(".monitor-screen");
  const monitorCode = document.getElementById("monitorCode");
  const monitorTag = document.getElementById("monitorTag");
  const monitorBookBtn = document.getElementById("monitorBookBtn");
  let activeMonitorSvc = "car";

  function activateServiceStage(row) {
    if (!row) return;
    const svc = row.dataset.service;
    svcRows.forEach((r) => r.classList.toggle("active", r === row));
    const idx = svcRows.indexOf(row) + 1;
    if (monitorCode) monitorCode.textContent = `${String(idx).padStart(2, "0")} / 05`;
    if (monitorTag) {
      monitorTag.textContent = currentLang === "ar" ? row.dataset.tagAr : row.dataset.tagEn;
    }

    if (svc !== activeMonitorSvc && serviceVideo && row.dataset.vid) {
      activeMonitorSvc = svc;
      if (monitorScreen) monitorScreen.classList.add("switching");
      setTimeout(() => {
        serviceVideo.poster = row.dataset.poster || "";
        serviceVideo.src = row.dataset.vid;
        serviceVideo.load();
        const p = serviceVideo.play();
        if (p && p.catch) p.catch(() => {});
        if (monitorScreen) monitorScreen.classList.remove("switching");
      }, 110);
    }
  }

  svcRows.forEach((row) => {
    row.addEventListener("mouseenter", () => activateServiceStage(row));
    row.addEventListener("focus", () => activateServiceStage(row));
    row.addEventListener("click", (e) => {
      if (e.target.closest(".svc-pick-btn")) return;
      activateServiceStage(row);
    });
  });

  // Scroll-spy for services rows on mobile & desktop scroll!
  if (!isStatic && "IntersectionObserver" in window) {
    const svcObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) activateServiceStage(entry.target);
        });
      },
      { rootMargin: "-38% 0px -42% 0px", threshold: 0.1 }
    );
    svcRows.forEach((r) => svcObs.observe(r));
  }

  function jumpToBooking(svcVal) {
    setService(svcVal);
    document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => document.getElementById("clientName")?.focus(), 550);
  }

  document.querySelectorAll(".svc-pick-btn").forEach((btn) => {
    btn.addEventListener("click", () => jumpToBooking(btn.dataset.service));
  });
  if (monitorBookBtn) {
    monitorBookBtn.addEventListener("click", () => jumpToBooking(activeMonitorSvc));
  }

  // =========================================================================
  // 4. REFINED 10-SECOND WHATSAPP BOOKING COCKPIT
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
    if (step2) step2.classList.toggle("done", hasDetails);
    if (step3) step3.classList.toggle("done", hasDetails);
  }

  function setService(val) {
    if (!SERVICE_MAP[val]) return;
    selectedService = val;
    document.querySelectorAll("#serviceChips .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.val === val);
    });
    updatePreview();
  }

  document.querySelectorAll("#serviceChips .seg-btn").forEach((b) => {
    b.addEventListener("click", () => setService(b.dataset.val));
  });

  document.querySelectorAll("#cityChips .city-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#cityChips .city-btn").forEach((x) => x.classList.remove("active"));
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
  // 5. ARCHIVE FILTERING
  // =========================================================================
  document.querySelectorAll("#portfolioFilters .ftab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#portfolioFilters .ftab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      document.querySelectorAll("#archiveGrid .arch-tile").forEach((tile) => {
        const cats = (tile.dataset.cats || "").split(" ");
        const show = filter === "all" || cats.includes(filter);
        tile.classList.toggle("hidden", !show);
      });
    });
  });

  // =========================================================================
  // 6. 3D MAGNETIC TILT + CURSOR SPOTLIGHT + TOUCH PORTRAIT ON CREW CARDS
  // =========================================================================
  const crewCards = document.querySelectorAll(".tilt-card");
  if (urlParams.has("preview_portraits")) {
    crewCards.forEach((c) => c.classList.add("show-portrait"));
  }
  crewCards.forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const rx = ((y / r.height) - 0.5) * -10;
      const ry = ((x / r.width) - 0.5) * 10;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
      card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.015)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
    // On touch devices: first tap reveals member portrait, second tap opens Instagram
    card.addEventListener("click", (e) => {
      if (window.matchMedia("(hover: none)").matches && !card.classList.contains("show-portrait")) {
        e.preventDefault();
        crewCards.forEach((c) => c.classList.remove("show-portrait"));
        card.classList.add("show-portrait");
      }
    });
  });

  // =========================================================================
  // 7. CINEMA LIGHTBOX (PHOTO + LOOPING VIDEO)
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
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      closeNetworkModal();
    }
  });

  // =========================================================================
  // 7B. VIP SHOOTER NETWORK APPLICATION MODAL (WhatsApp Funnel + ?join=1)
  // =========================================================================
  const networkModal = document.getElementById("networkModal");
  const openNetworkBtn = document.getElementById("openNetworkModalBtn");
  const footerJoinBtn = document.getElementById("footerJoinBtn");
  const closeNetworkBtn = document.getElementById("networkModalClose");
  const networkForm = document.getElementById("networkForm");
  const netName = document.getElementById("netName");
  const netPortfolio = document.getElementById("netPortfolio");
  const netGear = document.getElementById("netGear");
  const netError = document.getElementById("netError");

  let selectedNetRoleAr = "تصوير + مونتاج كامل";
  let selectedNetRoleEn = "Shooting + Full Edit";
  let selectedNetCityAr = "بغداد";
  let selectedNetCityEn = "Baghdad";

  function openNetworkModal() {
    if (!networkModal) return;
    networkModal.classList.add("open");
    networkModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (netError) netError.hidden = true;
    if (netPortfolio) netPortfolio.classList.remove("input-invalid");
  }

  function closeNetworkModal() {
    if (!networkModal || !networkModal.classList.contains("open")) return;
    networkModal.classList.remove("open");
    networkModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  if (openNetworkBtn) openNetworkBtn.addEventListener("click", openNetworkModal);
  if (footerJoinBtn) footerJoinBtn.addEventListener("click", openNetworkModal);
  if (closeNetworkBtn) closeNetworkBtn.addEventListener("click", closeNetworkModal);
  if (networkModal) {
    networkModal.addEventListener("click", (e) => {
      if (e.target === networkModal) closeNetworkModal();
    });
  }

  document.querySelectorAll("#netRoleChips .net-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#netRoleChips .net-chip").forEach((x) => x.classList.remove("active"));
      btn.classList.add("active");
      selectedNetRoleAr = btn.dataset.roleAr;
      selectedNetRoleEn = btn.dataset.roleEn;
    });
  });

  document.querySelectorAll("#netCityChips .net-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#netCityChips .net-chip").forEach((x) => x.classList.remove("active"));
      btn.classList.add("active");
      selectedNetCityAr = btn.dataset.cityAr;
      selectedNetCityEn = btn.dataset.cityEn;
    });
  });

  if (netPortfolio) {
    netPortfolio.addEventListener("input", () => {
      if (netPortfolio.value.trim()) {
        netPortfolio.classList.remove("input-invalid");
        if (netError) netError.hidden = true;
      }
    });
  }

  function buildNetworkWhatsAppMessage() {
    const name = (netName?.value || "").trim();
    const portfolio = (netPortfolio?.value || "").trim();
    const gear = (netGear?.value || "").trim();

    if (currentLang === "ar") {
      const lines = [
        "مرحباً محمد — طلب انضمام لشبكة مصوّري MBA (MBA Network):",
        `التخصص: ${selectedNetRoleAr}`,
        `المدينة: ${selectedNetCityAr}`,
      ];
      if (name) lines.push(`الاسم: ${name}`);
      lines.push(`حساب الأعمال / البورتفوليو: ${portfolio}`);
      if (gear) lines.push(`المعدّات: ${gear}`);
      lines.push("جاهز للتعاون (Collab) وحجوزات المحافظة.");
      return lines.join("\n");
    } else {
      const lines = [
        "Hello Mohamed — MBA Shooter Network Application:",
        `Craft: ${selectedNetRoleEn}`,
        `City: ${selectedNetCityEn}`,
      ];
      if (name) lines.push(`Name: ${name}`);
      lines.push(`Portfolio / Instagram: ${portfolio}`);
      if (gear) lines.push(`Gear: ${gear}`);
      lines.push("Ready for Collabs & regional bookings.");
      return lines.join("\n");
    }
  }

  if (networkForm) {
    networkForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const portfolio = (netPortfolio?.value || "").trim();
      if (!portfolio) {
        if (netPortfolio) {
          netPortfolio.classList.add("input-invalid");
          netPortfolio.focus();
        }
        if (netError) netError.hidden = false;
        return;
      }
      const msg = encodeURIComponent(buildNetworkWhatsAppMessage());
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank", "noopener");
      closeNetworkModal();
    });
  }

  // Expose helper for QA verification
  window.__mbaNetworkBuildMsg = buildNetworkWhatsAppMessage;

  // =========================================================================
  // 8. BILINGUAL INSTANT SWITCHER (AR RTL <-> EN LTR)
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

    const activeRow = document.querySelector(".svc-row.active");
    if (activeRow && monitorTag) {
      monitorTag.textContent = lang === "ar" ? activeRow.dataset.tagAr : activeRow.dataset.tagEn;
    }
    updatePreview();
  }

  langBtn.addEventListener("click", () => applyLanguage(currentLang === "ar" ? "en" : "ar"));

  if (urlParams.get("lang") === "en") {
    applyLanguage("en");
  } else {
    updatePreview();
  }

  if (urlParams.get("join") === "1") {
    openNetworkModal();
  }
})();
