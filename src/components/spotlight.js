/**
 * Pointer-reactive specular spotlight & subtle 3D perspective tilt.
 * Automatically disabled for prefers-reduced-motion and touch/coarse pointer devices.
 */

const MAX_TILT_DEG = 2.5;

export function attachSpotlight(cardEl) {
  if (!cardEl || typeof window === "undefined") {
    return { destroy() {} };
  }

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  let rafId = null;
  let lastEvent = null;

  function isEnabled() {
    return !reducedMotionQuery.matches && finePointerQuery.matches;
  }

  function resetCard() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    cardEl.classList.remove("is-tilting");
    cardEl.style.setProperty("--tilt-x", "0deg");
    cardEl.style.setProperty("--tilt-y", "0deg");
    cardEl.style.setProperty("--spot-opacity", "0");
  }

  function applyPointerFrame() {
    rafId = null;
    if (!lastEvent || !isEnabled()) return;

    const rect = cardEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = lastEvent.clientX - rect.left;
    const y = lastEvent.clientY - rect.top;

    // Normalized [-0.5, 0.5]
    const normX = x / rect.width - 0.5;
    const normY = y / rect.height - 0.5;

    const tiltX = (-normY * MAX_TILT_DEG * 2).toFixed(2);
    const tiltY = (normX * MAX_TILT_DEG * 2).toFixed(2);

    cardEl.style.setProperty("--spot-x", `${x.toFixed(1)}px`);
    cardEl.style.setProperty("--spot-y", `${y.toFixed(1)}px`);
    cardEl.style.setProperty("--spot-opacity", "1");
    cardEl.style.setProperty("--tilt-x", `${tiltX}deg`);
    cardEl.style.setProperty("--tilt-y", `${tiltY}deg`);
  }

  function handlePointerEnter(event) {
    if (!isEnabled() || event.pointerType === "touch") return;
    cardEl.classList.add("is-tilting");
  }

  function handlePointerMove(event) {
    if (!isEnabled() || event.pointerType === "touch") return;
    lastEvent = event;
    if (rafId === null) {
      rafId = requestAnimationFrame(applyPointerFrame);
    }
  }

  function handlePointerLeave() {
    lastEvent = null;
    resetCard();
  }

  function handlePreferenceChange() {
    if (!isEnabled()) {
      resetCard();
    }
  }

  cardEl.addEventListener("pointerenter", handlePointerEnter);
  cardEl.addEventListener("pointermove", handlePointerMove);
  cardEl.addEventListener("pointerleave", handlePointerLeave);
  cardEl.addEventListener("pointercancel", handlePointerLeave);

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", handlePreferenceChange);
    finePointerQuery.addEventListener("change", handlePreferenceChange);
  }

  return {
    destroy() {
      resetCard();
      cardEl.removeEventListener("pointerenter", handlePointerEnter);
      cardEl.removeEventListener("pointermove", handlePointerMove);
      cardEl.removeEventListener("pointerleave", handlePointerLeave);
      cardEl.removeEventListener("pointercancel", handlePointerLeave);
      if (typeof reducedMotionQuery.removeEventListener === "function") {
        reducedMotionQuery.removeEventListener("change", handlePreferenceChange);
        finePointerQuery.removeEventListener("change", handlePreferenceChange);
      }
    },
  };
}
