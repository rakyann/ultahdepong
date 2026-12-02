const KARAKTER_IMG_SRC = "images/karakter-depong.png";
const AUTO_SPIN_DEG_PER_SEC = 30;
const EDGE_OFFSETS_PX = [1.5, 0, -1.5];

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

function createSlice(className, isDecorative) {
  const img = document.createElement("img");
  img.src = KARAKTER_IMG_SRC;
  img.alt = isDecorative ? "" : "Karakter 3D Depong";
  img.className = className;
  img.draggable = false;
  if (isDecorative) {
    img.setAttribute("aria-hidden", "true");
  }
  return img;
}

function initCharacter(containerEl) {
  if (!containerEl) {
    return null;
  }

  const spinner = document.createElement("div");
  spinner.className = "character-spinner";

  const frontImg = createSlice("character-slice character-front", false);
  frontImg.addEventListener("error", () => {
    renderFallback(containerEl);
  });
  spinner.appendChild(frontImg);

  EDGE_OFFSETS_PX.forEach((z) => {
    const edge = createSlice("character-slice character-edge", true);
    edge.style.transform = `translateZ(${z}px)`;
    spinner.appendChild(edge);
  });

  const backImg = createSlice("character-slice character-back", true);
  spinner.appendChild(backImg);

  const shadow = document.createElement("div");
  shadow.className = "character-ground-shadow";
  shadow.setAttribute("aria-hidden", "true");

  containerEl.innerHTML = "";
  containerEl.appendChild(spinner);
  containerEl.appendChild(shadow);

  const state = {
    containerEl,
    spinner,
    shadow,
    isVisible: true,
    rafId: null,
    startTime: performance.now(),
    lastTime: performance.now(),
    angleY: 0,
    lookOffsetDeg: 0,
    targetLookOffsetDeg: 0,
    jumpStart: null,
    isDragging: false,
    dragStartX: 0,
    dragLastX: 0,
    dragMoved: 0,
    suppressClickUntil: 0,
  };

  function renderFrame(now) {
    const reduced = prefersReducedMotion();
    const dtSec = Math.min(0.1, Math.max(0, (now - state.lastTime) / 1000));
    state.lastTime = now;
    const elapsedSec = (now - state.startTime) / 1000;

    if (!reduced && !state.isDragging) {
      state.angleY = (state.angleY + AUTO_SPIN_DEG_PER_SEC * dtSec) % 360;
    }

    state.lookOffsetDeg +=
      (state.targetLookOffsetDeg - state.lookOffsetDeg) * 0.12;

    // Animasi idle mengambang halus (periode 2 detik)
    const idleY = reduced ? 0 : Math.sin(elapsedSec * Math.PI) * 6;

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

    const totalAngle = state.angleY + state.lookOffsetDeg;
    spinner.style.transform =
      `translate3d(0, ${(idleY + jumpY).toFixed(2)}px, 0) ` +
      `rotateY(${totalAngle.toFixed(2)}deg) ` +
      `scale(${jumpScale.toFixed(3)})`;

    const shadowScale = Math.max(0.55, 1 + (idleY + jumpY) / 110);
    shadow.style.transform = `scale(${shadowScale.toFixed(3)})`;
    shadow.style.opacity = Math.max(0.2, 0.48 + (idleY + jumpY) / 160).toFixed(
      2
    );
  }

  function loop(now) {
    state.rafId = null;
    if (!state.isVisible) {
      return;
    }
    renderFrame(now);
    if (!prefersReducedMotion() || state.jumpStart !== null || state.isDragging) {
      state.rafId = requestAnimationFrame(loop);
    }
  }

  function startLoop() {
    if (state.rafId === null && state.isVisible) {
      state.lastTime = performance.now();
      state.rafId = requestAnimationFrame(loop);
    }
  }

  function stopLoop() {
    if (state.rafId !== null) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  // Geser horizontal untuk memutar 360 derajat secara manual
  containerEl.addEventListener("pointerdown", (event) => {
    state.isDragging = true;
    state.dragStartX = event.clientX;
    state.dragLastX = event.clientX;
    state.dragMoved = 0;
    startLoop();
  });

  window.addEventListener("pointermove", (event) => {
    if (!state.isDragging) {
      return;
    }
    const dx = event.clientX - state.dragLastX;
    state.dragLastX = event.clientX;
    state.dragMoved += Math.abs(dx);
    state.angleY = (state.angleY + dx * 0.85) % 360;
    renderFrame(performance.now());
  });

  const endDrag = () => {
    if (!state.isDragging) {
      return;
    }
    state.isDragging = false;
    if (state.dragMoved > 6) {
      state.suppressClickUntil = performance.now() + 160;
    }
    if (prefersReducedMotion()) {
      renderFrame(performance.now());
    }
  };

  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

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
  if (performance.now() < characterState.suppressClickUntil) {
    return;
  }
  characterState.jumpStart = performance.now();
  characterState.startLoop();
}

function setCharacterLook(normalizedX) {
  if (!characterState) {
    return;
  }
  const clamped = Math.max(-1, Math.min(1, normalizedX));
  characterState.targetLookOffsetDeg = clamped * 16;
}

window.initCharacter = initCharacter;
window.jumpCharacter = jumpCharacter;
window.setCharacterLook = setCharacterLook;
