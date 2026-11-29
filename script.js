document.addEventListener("DOMContentLoaded", () => {
  const WHATSAPP_NUMBER = "6288226621362";
  const EVENT_TIME = new Date("2026-12-20T08:00:00+07:00").getTime();

  const body = document.body;
  const gateOverlay = document.getElementById("gate-overlay");
  const gateVideo = document.getElementById("gate-video");
  const openGateBtn = document.getElementById("open-gate-btn");
  const bgMusic = document.getElementById("bg-music");

  const hamburgerBtn = document.getElementById("hamburger-btn");
  const navDrawer = document.getElementById("nav-drawer");
  const navBackdrop = document.getElementById("nav-backdrop");
  const closeDrawerBtn = document.getElementById("close-drawer-btn");
  const drawerLinks = document.querySelectorAll(".drawer-link");

  let musicStarted = false;
  let gateOpened = false;
  let touchStartY = 0;

  function playBacksound() {
    if (!bgMusic || musicStarted) return;
    bgMusic.volume = 0.3;
    const req = bgMusic.play();
    if (req !== undefined) {
      req
        .then(() => {
          musicStarted = true;
          let v = 0.3;
          const ramp = setInterval(() => {
            if (v < 0.85) {
              v = Math.min(0.85, v + 0.1);
              bgMusic.volume = v;
            } else {
              clearInterval(ramp);
            }
          }, 180);
          cleanupUnlockListeners();
        })
        .catch(() => {
          musicStarted = false;
        });
    }
  }

  const unlockGestures = ["click", "touchstart", "touchmove", "wheel", "scroll", "keydown"];
  unlockGestures.forEach((evt) => {
    window.addEventListener(evt, playBacksound, { passive: true });
  });

  function cleanupUnlockListeners() {
    unlockGestures.forEach((evt) => {
      window.removeEventListener(evt, playBacksound);
    });
  }

  function openGate() {
    playBacksound();
    if (!gateOverlay || gateOpened) return;
    gateOpened = true;
    gateOverlay.classList.add("is-opened");
    gateOverlay.setAttribute("aria-hidden", "true");
    body.classList.remove("gate-locked");

    setTimeout(() => {
      if (gateVideo && !gateVideo.paused) {
        gateVideo.pause();
      }
      gateOverlay.style.display = "none";
    }, 900);
  }

  if (openGateBtn) {
    openGateBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openGate();
    });
  }

  if (gateOverlay) {
    gateOverlay.addEventListener("click", () => openGate());
    gateOverlay.addEventListener(
      "wheel",
      (e) => {
        if (e.deltaY > 5) openGate();
      },
      { passive: true }
    );
    gateOverlay.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches && e.touches.length > 0) {
          touchStartY = e.touches[0].clientY;
        }
        playBacksound();
      },
      { passive: true }
    );
    gateOverlay.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches && e.touches.length > 0) {
          if (Math.abs(touchStartY - e.touches[0].clientY) > 22) {
            openGate();
          }
        }
      },
      { passive: true }
    );
  }

  // Hamburger Melayang Mengikuti Scroll
  window.addEventListener(
    "scroll",
    () => {
      if (!hamburgerBtn) return;
      hamburgerBtn.classList.toggle("is-scrolled", window.scrollY > 40);
    },
    { passive: true }
  );

  function setDrawer(open) {
    if (!navDrawer || !navBackdrop || !hamburgerBtn) return;
    navDrawer.classList.toggle("is-open", open);
    navDrawer.setAttribute("aria-hidden", String(!open));
    navBackdrop.hidden = !open;
    hamburgerBtn.setAttribute("aria-expanded", String(open));
    if (open && closeDrawerBtn) {
      closeDrawerBtn.focus();
    } else if (!open) {
      hamburgerBtn.focus();
    }
  }

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener("click", () => {
      const isOpen = hamburgerBtn.getAttribute("aria-expanded") === "true";
      setDrawer(!isOpen);
    });
  }
  if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", () => setDrawer(false));
  if (navBackdrop) navBackdrop.addEventListener("click", () => setDrawer(false));
  drawerLinks.forEach((a) => a.addEventListener("click", () => setDrawer(false)));

  // Lightbox 4 Foto
  const moments = [
    { src: "Assets/FOTO1.jpg", caption: "Potret I — Wewangunan Adat" },
    { src: "Assets/FOTO2.jpg", caption: "Potret II — Cahaya Kencana" },
    { src: "Assets/FOTO3.jpg", caption: "Potret III — Prasetya Lulut" },
    { src: "Assets/FOTO4.jpg", caption: "Potret IV — Pangestu Luhur" }
  ];

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCap = document.getElementById("lb-cap");
  const lbClose = document.getElementById("lb-close");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");
  const momentBtns = document.querySelectorAll(".moment-btn");
  let activeIdx = 0;

  function openLightbox(index) {
    activeIdx = (index + moments.length) % moments.length;
    lbImg.src = moments[activeIdx].src;
    lbImg.alt = moments[activeIdx].caption;
    lbCap.textContent = moments[activeIdx].caption;
    lightbox.hidden = false;
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
  }

  momentBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      openLightbox(Number(btn.getAttribute("data-index")) || 0);
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => openLightbox(activeIdx - 1));
  if (lbNext) lbNext.addEventListener("click", () => openLightbox(activeIdx + 1));
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (navDrawer && navDrawer.classList.contains("is-open")) setDrawer(false);
      if (lightbox && !lightbox.hidden) closeLightbox();
    }
    if (!gateOpened && (e.key === "Enter" || e.key === "ArrowDown")) {
      openGate();
    }
    if (lightbox && !lightbox.hidden) {
      if (e.key === "ArrowLeft") openLightbox(activeIdx - 1);
      if (e.key === "ArrowRight") openLightbox(activeIdx + 1);
    }
  });

  // Hitung Mundur
  const dEl = document.getElementById("cd-days");
  const hEl = document.getElementById("cd-hours");
  const mEl = document.getElementById("cd-minutes");
  const sEl = document.getElementById("cd-seconds");

  function tickCountdown() {
    const diff = Math.max(0, EVENT_TIME - Date.now());
    if (dEl) dEl.textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
    if (hEl) hEl.textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
    if (mEl) mEl.textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
    if (sEl) sEl.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
  }

  tickCountdown();
  setInterval(tickCountdown, 1000);

  // Scroll Reveal
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Buku Tamu & WhatsApp
  const rsvpForm = document.getElementById("rsvp-form");
  const wishesList = document.getElementById("wishes-list");
  const wishCount = document.getElementById("wish-count");
  const feedback = document.getElementById("form-feedback");
  const waBtn = document.getElementById("wa-rsvp-btn");
  const WISH_KEY = "kencana_jawa_wishes_v1";

  function escapeText(str) {
    const span = document.createElement("span");
    span.textContent = str;
    return span.innerHTML;
  }

  function addWishCard(entry) {
    if (!wishesList) return;
    const art = document.createElement("article");
    art.className = "wish-item";
    art.innerHTML = `
      <div class="wish-meta">
        <strong>${escapeText(entry.name)}</strong>
        <span>${escapeText(entry.status)} (${escapeText(entry.count)})</span>
      </div>
      <p>${escapeText(entry.wish)}</p>
    `;
    wishesList.prepend(art);
  }

  function refreshBadge() {
    if (!wishesList || !wishCount) return;
    wishCount.textContent = `${wishesList.querySelectorAll(".wish-item").length} Ucapan`;
  }

  try {
    const saved = JSON.parse(localStorage.getItem(WISH_KEY) || "[]");
    saved.forEach(addWishCard);
    refreshBadge();
  } catch (_) {
    refreshBadge();
  }

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameEl = document.getElementById("guest-name");
      const statusEl = document.getElementById("guest-status");
      const countEl = document.getElementById("guest-count");
      const wishEl = document.getElementById("guest-wish");

      const name = nameEl.value.trim();
      const status = statusEl.value;
      const count = countEl.value;
      const wish = wishEl.value.trim();

      if (!name || !wish) {
        if (feedback) feedback.textContent = "Mohon isi nama lengkap dan doa restu.";
        (!name ? nameEl : wishEl).focus();
        return;
      }

      const data = { name, status, count, wish };
      addWishCard(data);
      refreshBadge();

      try {
        const list = JSON.parse(localStorage.getItem(WISH_KEY) || "[]");
        list.push(data);
        localStorage.setItem(WISH_KEY, JSON.stringify(list));
      } catch (_) {}

      rsvpForm.reset();
      if (feedback) feedback.textContent = "Matur nuwun, ucapan panjenengan sampun tersimpan.";
    });
  }

  if (waBtn) {
    waBtn.addEventListener("click", () => {
      const name = document.getElementById("guest-name").value.trim() || "Tamu Undangan";
      const status = document.getElementById("guest-status").value;
      const count = document.getElementById("guest-count").value;
      const wish = document.getElementById("guest-wish").value.trim() || "Ndherek mangayubagya.";

      const text =
        `Assalamu'alaikum, kula *${name}* badhe konfirmasi pawiwahan Arya & Sekar.%0A` +
        `Kehadiran: *${status}* (${count})%0A` +
        `Doa Restu: "${wish}"`;

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank", "noopener,noreferrer");
    });
  }

  // Salin Rekening
  const copyMsg = document.getElementById("copy-msg");
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const el = document.getElementById(btn.getAttribute("data-target"));
      if (!el) return;
      const num = el.textContent.trim();
      try {
        await navigator.clipboard.writeText(num);
        if (copyMsg) copyMsg.textContent = `Nomor rekening ${num} berhasil disalin.`;
      } catch (_) {
        if (copyMsg) copyMsg.textContent = `Salin manual nomor rekening: ${num}`;
      }
    });
  });
});
