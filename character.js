const KARAKTER_IMG_SRC = "images/karakter-depong.png";
const MAX_LOOK_DEG = 16;

let characterState = null;

function prefersReducedMotion() {
  return Boolean(
    window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function renderFallback(containerEl) {
  containerEl.innerHTML =
    '<div class="character-fallback">Karakter Depong siap menyapa.</div>';
}

function initCharacter(containerEl) {
  if (!containerEl) {
    return null;
  }

  const img = document.createElement("img");
  img.src = KARAKTER_IMG_SRC;
  img.alt = "Karakter 3D Depong";
  img.className = "character-cutout";
  img.draggable = false;

  img.addEventListener("error", () => {
    renderFallback(containerEl);
  });

  containerEl.innerHTML = "";
  containerEl.appendChild(img);

  const state = {
    containerEl,
    img,
    isVisible: true,
    rafId: null,
    startTime: performance.now(),
    jumpStart: null,
    targetLook: 0,
    currentLook: 0,
  };

  function renderFrame(now) {
    const reduced = prefersReducedMotion();
    const elapsedSec = (now - state.startTime) / 1000;

    // Animasi idle mengambang halus (periode 2 detik)
    const idleY = reduced ? 0 : Math.sin(elapsedSec * Math.PI) * 6;
    const idleTilt = reduced ? 0 : Math.sin(elapsedSec * Math.PI * 0.7) * 1.4;

    let jumpY = 0;
    let jumpScale = 1;
    if (state.jumpStart !== null) {
      const progress = (now - state.jumpStart) / 600;
      if (progress >= 1) {
        state.jumpStart = null;
      } else if (!reduced) {
        const arc = Math.sin(progress * Math.PI);
        jumpY = -arc * 48;
        jumpScale = 1 + arc * 0.06;
      }
    }

    state.currentLook += (state.targetLook - state.currentLook) * 0.12;
    const lookDegY = state.currentLook * MAX_LOOK_DEG;
    const lookTiltZ = state.currentLook * 2.5 + idleTilt;

    img.style.transform =
      `perspective(700px) translate3d(0, ${(idleY + jumpY).toFixed(2)}px, 0) ` +
      `rotateY(${lookDegY.toFixed(2)}deg) rotateZ(${lookTiltZ.toFixed(2)}deg) ` +
      `scale(${jumpScale.toFixed(3)})`;
  }

  function loop(now) {
    state.rafId = null;
    if (!state.isVisible) {
      return;
    }
    renderFrame(now);
    if (!prefersReducedMotion() || state.jumpStart !== null) {
      state.rafId = requestAnimationFrame(loop);
    }
  }

  function startLoop() {
    if (state.rafId === null && state.isVisible) {
      state.rafId = requestAnimationFrame(loop);
    }
  }

  function stopLoop() {
    if (state.rafId !== null) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  state.startLoop = startLoop;
  state.stopLoop = stopLoop;

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          state.isVisible = entry.isIntersecting;
          if (state.isVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        });
      },
      { threshold: 0.05 }
    );
    observer.observe(containerEl);
  }

  characterState = state;
  renderFrame(performance.now());
  if (!prefersReducedMotion()) {
    startLoop();
  }

  return state;
}

function jumpCharacter() {
  if (!characterState) {
    return;
  }
  characterState.jumpStart = performance.now();
  characterState.startLoop();
}

function setCharacterLook(normalizedX) {
  if (!characterState) {
    return;
  }
  characterState.targetLook = Math.max(-1, Math.min(1, normalizedX));
}

window.initCharacter = initCharacter;
window.jumpCharacter = jumpCharacter;
window.setCharacterLook = setCharacterLook;
