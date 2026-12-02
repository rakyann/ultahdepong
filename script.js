/* global initCharacter, jumpCharacter, setCharacterLook */

const INTRO_TITLE = "HAPPY BIRTHDAY, DEPONG";

const ALASAN = [
  "Perhatian kecilmu selalu terasa.",
  "Senyummu bisa bikin hariku lebih ringan.",
  "Tawamu adalah suara yang paling aku suka.",
  "Caramu bekerja sebagai barista itu bikin aku kagum.",
  "Kamu selalu tahu cara bikin aku nyaman.",
  "Kamu yang pertama kali bertanya, dan dari situ semuanya dimulai.",
  "Aku suka jadi diri sendiri saat sama kamu.",
  "Kamu sabar, dan itu hal yang jarang aku temui.",
  "Aku ingin lebih banyak tawa bersamamu.",
  "Dari ribuan orang, cuma kamu yang aku mau.",
];

const PESAN_SELESAI_GAME =
  "Kamu sudah menangkap 10 senyum. Tapi senyum paling indah tetap yang kamu berikan ke aku.";

const PESAN_PENUTUP =
  "Selamat ulang tahun, Depong. Terima kasih sudah jadi orang yang bikin hari-hariku lebih berwarna. Semoga tahun ini penuh hal baik, kesehatan, dan tawa yang sama seperti yang selalu kamu bawa ke aku.";

const GALLERY_ITEMS = [
  {
    type: "image",
    src: "images/galeri-1.jpg",
    alt: "Foto kenangan pertama bersama Depong",
    label: "Kenangan 1/13",
  },
  {
    type: "image",
    src: "images/galeri-2.jpg",
    alt: "Foto kenangan kedua bersama Depong",
    label: "Kenangan 2/13",
  },
  {
    type: "image",
    src: "images/galeri-3.jpg",
    alt: "Foto kenangan ketiga bersama Depong",
    label: "Kenangan 3/13",
  },
  {
    type: "image",
    src: "images/galeri-4.jpg",
    alt: "Foto kenangan keempat bersama Depong",
    label: "Kenangan 4/13",
  },
  {
    type: "image",
    src: "images/galeri-5.jpg",
    alt: "Foto kenangan kelima bersama Depong",
    label: "Kenangan 5/13",
  },
  {
    type: "image",
    src: "images/galeri-6.jpg",
    alt: "Foto kenangan keenam bersama Depong",
    label: "Kenangan 6/13",
  },
  {
    type: "image",
    src: "images/galeri-7.jpg",
    alt: "Foto kenangan ketujuh bersama Depong",
    label: "Kenangan 7/13",
  },
  {
    type: "image",
    src: "images/galeri-8.jpg",
    alt: "Foto kenangan kedelapan bersama Depong",
    label: "Kenangan 8/13",
  },
  {
    type: "image",
    src: "images/galeri-9.jpg",
    alt: "Foto kenangan kesembilan bersama Depong",
    label: "Kenangan 9/13",
  },
  {
    type: "video",
    src: "images/kenangan-video-1.mp4",
    alt: "Video kenangan pertama Depong",
    label: "Kenangan 10/13",
  },
  {
    type: "video",
    src: "images/kenangan-video-2.mp4",
    alt: "Video kenangan kedua Depong",
    label: "Kenangan 11/13",
  },
  {
    type: "video",
    src: "images/kenangan-video-3.mp4",
    alt: "Video kenangan ketiga Depong",
    label: "Kenangan 12/13",
  },
  {
    type: "video",
    src: "images/kenangan-video-4.mp4",
    alt: "Video kenangan keempat Depong",
    label: "Kenangan 13/13",
  },
];

function isReducedMotion() {
  return Boolean(
    window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function setupImagePlaceholders() {
  const slots = document.querySelectorAll(".photo-slot");
  slots.forEach((slot) => {
    if (slot.querySelector("video")) {
      return;
    }
    const img = slot.querySelector("img");
    if (!img) {
      slot.classList.add("is-placeholder");
      return;
    }

    const markMissing = () => slot.classList.add("is-placeholder");
    const markLoaded = () => slot.classList.remove("is-placeholder");

    img.addEventListener("error", markMissing);
    img.addEventListener("load", () => {
      if (img.naturalWidth === 0) {
        markMissing();
      } else {
        markLoaded();
      }
    });

    if (img.complete && img.naturalWidth === 0) {
      markMissing();
    }
  });
}

const musicController = {
  audio: null,
  btn: null,
  label: null,
  userMuted: false,
  pausedByVideo: false,

  init() {
    this.audio = document.getElementById("bg-music");
    this.btn = document.getElementById("btn-music");
    this.label = this.btn?.querySelector(".music-label") || null;

    if (!this.audio) {
      return;
    }

    this.audio.volume = 0.65;
    this.audio.addEventListener("play", () => this.updateUI(true));
    this.audio.addEventListener("pause", () => this.updateUI(false));

    if (this.btn) {
      this.btn.addEventListener("click", () => {
        if (this.audio.paused) {
          this.userMuted = false;
          this.pausedByVideo = false;
          this.play();
        } else {
          this.userMuted = true;
          this.pausedByVideo = false;
          this.audio.pause();
        }
      });
    }
  },

  updateUI(playing) {
    if (!this.btn) {
      return;
    }
    this.btn.classList.toggle("is-playing", playing);
    this.btn.setAttribute("aria-pressed", playing ? "true" : "false");
    this.btn.setAttribute(
      "aria-label",
      playing ? "Jeda lagu latar" : "Putar lagu latar"
    );
    if (this.label) {
      this.label.textContent = playing ? "Jeda" : "Lagu";
    }
  },

  play() {
    if (!this.audio || this.userMuted) {
      return;
    }
    this.audio.play().catch(() => {});
  },

  pauseForVideo() {
    if (!this.audio || this.audio.paused) {
      return;
    }
    this.pausedByVideo = true;
    this.audio.pause();
  },

  resumeAfterVideo() {
    if (!this.audio || !this.pausedByVideo || this.userMuted) {
      return;
    }
    this.pausedByVideo = false;
    this.play();
  },
};

function setupIntro() {
  const intro = document.getElementById("intro");
  const titleEl = document.getElementById("intro-title");
  const startBtn = document.getElementById("btn-mulai");
  if (!intro || !titleEl || !startBtn) {
    return;
  }

  document.body.classList.add("no-scroll");

  let typingTimer = null;
  if (isReducedMotion()) {
    titleEl.textContent = INTRO_TITLE;
  } else {
    let idx = 0;
    typingTimer = window.setInterval(() => {
      idx += 1;
      titleEl.textContent = INTRO_TITLE.slice(0, idx);
      if (idx >= INTRO_TITLE.length) {
        window.clearInterval(typingTimer);
        typingTimer = null;
      }
    }, 80);
  }

  startBtn.addEventListener("click", () => {
    if (typingTimer !== null) {
      window.clearInterval(typingTimer);
      typingTimer = null;
    }
    titleEl.textContent = INTRO_TITLE;
    musicController.play();
    intro.classList.add("is-fading");

    const finishIntro = () => {
      intro.hidden = true;
      document.body.classList.remove("no-scroll");
      window.dispatchEvent(new Event("scroll"));
    };

    if (isReducedMotion()) {
      finishIntro();
    } else {
      window.setTimeout(finishIntro, 600);
    }
  });
}

function setupRevealObserver() {
  const items = Array.from(document.querySelectorAll(".reveal"));
  if (!items.length) {
    return;
  }

  if (isReducedMotion() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  // Beri jeda bertahap untuk paragraf di #alasan agar muncul satu per satu
  const essayParagraphs = Array.from(
    document.querySelectorAll("#alasan .essay-paragraph")
  );
  essayParagraphs.forEach((p, idx) => {
    p.style.transitionDelay = `${idx * 180}ms`;
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01 }
  );

  items.forEach((el) => observer.observe(el));

  // Fallback untuk HP/tablet: pastikan elemen yang sudah masuk/dilewati viewport selalu tampil
  const revealInView = () => {
    const viewH = window.innerHeight || document.documentElement.clientHeight;
    items.forEach((el) => {
      if (el.classList.contains("is-visible")) {
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.top <= viewH * 0.98) {
        el.classList.add("is-visible");
        observer.unobserve(el);
      }
    });
  };

  window.addEventListener("scroll", revealInView, { passive: true });
  window.addEventListener("resize", revealInView, { passive: true });
  revealInView();
}

function setupCharacter() {
  const container = document.getElementById("character-container");
  if (!container || typeof initCharacter !== "function") {
    return;
  }

  initCharacter(container);

  const triggerJump = () => {
    if (typeof jumpCharacter === "function") {
      jumpCharacter();
    }
  };

  container.addEventListener("click", triggerJump);
  container.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      triggerJump();
    }
  });
}

function setupLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxVideo = document.getElementById("lightbox-video");
  const lightboxPlaceholder = document.getElementById("lightbox-placeholder");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");
  const cards = Array.from(document.querySelectorAll(".gallery-card"));

  if (!lightbox || !lightboxImg || !lightboxPlaceholder || !cards.length) {
    return;
  }

  let currentIndex = 0;
  let lastTrigger = null;

  function resetLightboxVideo() {
    if (!lightboxVideo) {
      return;
    }
    lightboxVideo.pause();
    lightboxVideo.hidden = true;
    lightboxVideo.removeAttribute("src");
    lightboxVideo.load();
  }

  function showSlide(index) {
    const total = GALLERY_ITEMS.length;
    currentIndex = ((index % total) + total) % total;
    const item = GALLERY_ITEMS[currentIndex];
    const cardSlot = cards[currentIndex]?.querySelector(".photo-slot");
    const isCardMissing = cardSlot?.classList.contains("is-placeholder");

    lightboxCaption.textContent = item.label;
    lightboxImg.hidden = true;
    lightboxPlaceholder.hidden = true;
    resetLightboxVideo();

    if (item.type === "video" && lightboxVideo) {
      musicController.pauseForVideo();
      lightboxVideo.src = item.src;
      lightboxVideo.hidden = false;
      lightboxVideo.play().catch(() => {});
      return;
    }

    musicController.resumeAfterVideo();
    lightboxPlaceholder.hidden = false;
    if (isCardMissing) {
      lightboxImg.removeAttribute("src");
      return;
    }

    lightboxImg.alt = item.alt;
    lightboxImg.src = item.src;
  }

  lightboxImg.addEventListener("load", () => {
    if (lightboxImg.naturalWidth > 0) {
      lightboxPlaceholder.hidden = true;
      lightboxImg.hidden = false;
    }
  });

  lightboxImg.addEventListener("error", () => {
    lightboxImg.hidden = true;
    lightboxPlaceholder.hidden = false;
    const cardSlot = cards[currentIndex]?.querySelector(".photo-slot");
    cardSlot?.classList.add("is-placeholder");
  });

  lightboxVideo?.addEventListener("error", () => {
    resetLightboxVideo();
    lightboxPlaceholder.hidden = false;
  });

  function openLightbox(index, triggerEl) {
    lastTrigger = triggerEl || null;
    showSlide(index);
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
    closeBtn?.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) {
      return;
    }
    resetLightboxVideo();
    musicController.resumeAfterVideo();
    lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const idx = Number(card.dataset.galleryIndex || 0);
      openLightbox(idx, card);
    });
  });

  closeBtn?.addEventListener("click", closeLightbox);
  prevBtn?.addEventListener("click", () => showSlide(currentIndex - 1));
  nextBtn?.addEventListener("click", () => showSlide(currentIndex + 1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) {
      return;
    }
    if (event.key === "Escape") {
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      showSlide(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      showSlide(currentIndex + 1);
    }
  });
}

function setupGame() {
  const playBtn = document.getElementById("btn-main");
  const nextBtn = document.getElementById("btn-lanjut");
  const gameArea = document.getElementById("game-area");
  const itemsLayer = document.getElementById("game-items");
  const basketEl = document.getElementById("game-basket");
  const scoreEl = document.getElementById("game-score");
  const reasonCard = document.getElementById("game-reason-card");
  const reasonText = document.getElementById("game-reason-text");

  if (!playBtn || !gameArea || !itemsLayer || !basketEl || !scoreEl) {
    return;
  }

  const TARGET_SCORE = 10;
  const BASKET_WIDTH = 80;
  const ITEM_SIZE = 36;
  const EMOJIS = ["😊", "💕"];

  let score = 0;
  let isPlaying = false;
  let rafId = null;
  let lastFrameTime = 0;
  let lastSpawnTime = 0;
  let basketX = 0;
  let items = [];
  let reasonTimer = null;
  const keys = { left: false, right: false };

  function updateScoreUI() {
    scoreEl.textContent = `Senyum: ${score}/${TARGET_SCORE}`;
  }

  function centerBasket() {
    const areaWidth = gameArea.clientWidth || 300;
    setBasketX((areaWidth - BASKET_WIDTH) / 2);
  }

  function setBasketX(x) {
    const areaWidth = gameArea.clientWidth || 300;
    const maxX = Math.max(0, areaWidth - BASKET_WIDTH);
    basketX = Math.max(0, Math.min(maxX, x));
    basketEl.style.transform = `translateX(${basketX}px)`;

    if (typeof setCharacterLook === "function") {
      const centerRatio = maxX > 0 ? (basketX / maxX) * 2 - 1 : 0;
      setCharacterLook(centerRatio);
    }
  }

  function showReason(text, autoHide) {
    if (!reasonCard || !reasonText) {
      return;
    }
    if (reasonTimer !== null) {
      window.clearTimeout(reasonTimer);
      reasonTimer = null;
    }
    reasonText.textContent = text;
    reasonCard.hidden = false;

    if (autoHide) {
      reasonTimer = window.setTimeout(() => {
        reasonCard.hidden = true;
        reasonTimer = null;
      }, 3000);
    }
  }

  function clearFallingItems() {
    items.forEach((item) => item.el.remove());
    items = [];
  }

  function spawnItem() {
    const areaWidth = gameArea.clientWidth || 300;
    const maxItemX = Math.max(12, areaWidth - ITEM_SIZE - 12);
    const x = 12 + Math.random() * (maxItemX - 12);
    const el = document.createElement("span");
    el.className = "falling-smile";
    el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    el.style.transform = `translate3d(${x}px, -40px, 0)`;
    itemsLayer.appendChild(el);
    items.push({ el, x, y: -40 });
  }

  function setPlayLabel(label) {
    const textSpan = playBtn.querySelector("span");
    if (textSpan) {
      textSpan.textContent = label;
    } else {
      playBtn.textContent = label;
    }
  }

  function finishGame() {
    isPlaying = false;
    gameArea.classList.remove("is-playing");
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    clearFallingItems();
    showReason(PESAN_SELESAI_GAME, false);
    if (nextBtn) {
      nextBtn.hidden = false;
    }
    setPlayLabel("Main Lagi");
  }

  function step(now) {
    if (!isPlaying) {
      return;
    }

    const rawDt = lastFrameTime ? now - lastFrameTime : 16.67;
    lastFrameTime = now;
    // Normalisasi ke 60fps agar kecepatan 2 px/frame konsisten di layar 120Hz+
    const frameFactor = Math.min(2.5, rawDt / 16.667);

    if (keys.left && !keys.right) {
      setBasketX(basketX - 7 * frameFactor);
    } else if (keys.right && !keys.left) {
      setBasketX(basketX + 7 * frameFactor);
    }

    if (now - lastSpawnTime >= 900) {
      spawnItem();
      lastSpawnTime = now;
    }

    const areaHeight = gameArea.clientHeight || 420;
    const basketTop = areaHeight - 58;
    const basketBottom = areaHeight - 14;
    const speedPerFrame = 2 + Math.floor(score / 5) * 0.5;

    for (let i = items.length - 1; i >= 0; i -= 1) {
      const item = items[i];
      item.y += speedPerFrame * frameFactor;
      item.el.style.transform = `translate3d(${item.x}px, ${item.y}px, 0)`;

      const itemCenterX = item.x + ITEM_SIZE / 2;
      const itemBottom = item.y + ITEM_SIZE;
      const caughtX =
        itemCenterX >= basketX - 8 && itemCenterX <= basketX + BASKET_WIDTH + 8;
      const caughtY = itemBottom >= basketTop && item.y <= basketBottom;

      if (caughtX && caughtY) {
        item.el.remove();
        items.splice(i, 1);

        if (score < TARGET_SCORE) {
          score += 1;
          updateScoreUI();

          if (score >= TARGET_SCORE) {
            finishGame();
            return;
          }

          const reason = ALASAN[score - 1] || ALASAN[ALASAN.length - 1];
          showReason(reason, true);
        }
      } else if (item.y > areaHeight + 20) {
        item.el.remove();
        items.splice(i, 1);
      }
    }

    rafId = requestAnimationFrame(step);
  }

  function startGame() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    clearFallingItems();
    score = 0;
    updateScoreUI();
    if (reasonCard) {
      reasonCard.hidden = true;
    }
    if (nextBtn) {
      nextBtn.hidden = true;
    }

    isPlaying = true;
    gameArea.classList.add("is-playing");
    setPlayLabel("Ulangi");
    centerBasket();
    lastFrameTime = performance.now();
    lastSpawnTime = lastFrameTime - 600;
    rafId = requestAnimationFrame(step);
  }

  playBtn.addEventListener("click", startGame);

  gameArea.addEventListener("mousemove", (event) => {
    if (!isPlaying) {
      return;
    }
    const rect = gameArea.getBoundingClientRect();
    setBasketX(event.clientX - rect.left - BASKET_WIDTH / 2);
  });

  const handleTouch = (event) => {
    if (!isPlaying || !event.touches.length) {
      return;
    }
    const rect = gameArea.getBoundingClientRect();
    setBasketX(event.touches[0].clientX - rect.left - BASKET_WIDTH / 2);
  };

  gameArea.addEventListener("touchstart", handleTouch, { passive: true });
  gameArea.addEventListener(
    "touchmove",
    (event) => {
      if (isPlaying) {
        event.preventDefault();
        handleTouch(event);
      }
    },
    { passive: false }
  );

  document.addEventListener("keydown", (event) => {
    if (!isPlaying) {
      return;
    }
    if (event.key === "ArrowLeft") {
      keys.left = true;
    } else if (event.key === "ArrowRight") {
      keys.right = true;
    }
  });

  document.addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft") {
      keys.left = false;
    } else if (event.key === "ArrowRight") {
      keys.right = false;
    }
  });

  window.addEventListener("resize", () => {
    setBasketX(basketX);
  });

  updateScoreUI();
  centerBasket();
}

function setupClosing() {
  const section = document.getElementById("penutup");
  const messageEl = document.getElementById("penutup-teks");
  const surpriseBtn = document.getElementById("btn-kejutan");
  const surpriseReveal = document.getElementById("kejutan-reveal");
  const topBtn = document.getElementById("btn-top");

  if (section && messageEl) {
    let hasStarted = false;

    const startTypewriter = () => {
      if (hasStarted) {
        return;
      }
      hasStarted = true;

      if (isReducedMotion()) {
        messageEl.textContent = PESAN_PENUTUP;
        return;
      }

      let idx = 0;
      const timer = window.setInterval(() => {
        idx += 1;
        messageEl.textContent = PESAN_PENUTUP.slice(0, idx);
        if (idx >= PESAN_PENUTUP.length) {
          window.clearInterval(timer);
        }
      }, 40);
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              startTypewriter();
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      observer.observe(section);
    } else {
      startTypewriter();
    }
  }

  if (surpriseBtn && surpriseReveal) {
    const surpriseVideo = document.getElementById("kejutan-video");
    surpriseBtn.setAttribute("aria-expanded", "false");
    if (surpriseVideo) {
      surpriseVideo.addEventListener("play", () => musicController.pauseForVideo());
      surpriseVideo.addEventListener("pause", () => musicController.resumeAfterVideo());
      surpriseVideo.addEventListener("ended", () => musicController.resumeAfterVideo());
    }
    surpriseBtn.addEventListener("click", () => {
      surpriseReveal.hidden = false;
      surpriseBtn.setAttribute("aria-expanded", "true");
      surpriseBtn.hidden = true;
      if (surpriseVideo) {
        surpriseVideo.play().catch(() => {});
      }
    });
  }

  if (topBtn) {
    topBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: isReducedMotion() ? "auto" : "smooth",
      });
    });
  }
}

function setupNavbar() {
  const links = Array.from(document.querySelectorAll(".nav-link"));
  if (!links.length || !("IntersectionObserver" in window)) {
    return;
  }

  const linkById = new Map();
  links.forEach((link) => {
    const hash = link.getAttribute("href");
    if (hash && hash.startsWith("#")) {
      linkById.set(hash.slice(1), link);
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        const activeLink = linkById.get(entry.target.id);
        if (!activeLink) {
          return;
        }
        links.forEach((l) => l.classList.remove("is-active"));
        activeLink.classList.add("is-active");
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
  );

  linkById.forEach((_link, id) => {
    const sec = document.getElementById(id);
    if (sec) {
      observer.observe(sec);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  musicController.init();
  setupImagePlaceholders();
  setupIntro();
  setupNavbar();
  setupRevealObserver();
  setupCharacter();
  setupLightbox();
  setupGame();
  setupClosing();
});
