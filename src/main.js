/**
 * Composition root.
 * Boots theme service, renders flippable ProfileCard, attaches Spotlight,
 * and binds keyboard shortcuts + screen-reader live announcements.
 */

import { PROFILE } from "./data/profile.js?v=3";
import { initTheme, toggleTheme, subscribeTheme } from "./services/theme.js?v=3";
import { copyText } from "./services/clipboard.js?v=3";
import { downloadVCard } from "./services/vcard.js?v=3";
import { mountProfileCard } from "./components/profileCard.js?v=3";
import { attachSpotlight } from "./components/spotlight.js?v=3";

function createAnnouncer(liveRegionEl) {
  let clearTimer = null;
  return function announce(message) {
    if (!liveRegionEl) return;
    if (clearTimer) clearTimeout(clearTimer);
    liveRegionEl.textContent = "";
    // Defer assignment by a frame so screen readers re-announce identical strings
    requestAnimationFrame(() => {
      liveRegionEl.textContent = message;
    });
    clearTimer = window.setTimeout(() => {
      liveRegionEl.textContent = "";
    }, 3000);
  };
}

function flashKbdItem(actionKey) {
  const el = document.querySelector(`.kbd-item[data-kbd="${actionKey}"]`);
  if (!el) return;
  el.classList.add("is-active");
  window.setTimeout(() => el.classList.remove("is-active"), 220);
}

function isEditableTarget(target) {
  if (!target) return false;
  const tagName = target.tagName;
  return (
    tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    tagName === "SELECT" ||
    target.isContentEditable
  );
}

function bootstrap() {
  const cardEl = document.getElementById("profile-card");
  const liveRegionEl = document.getElementById("live-announcer");
  if (!cardEl) return;

  const announce = createAnnouncer(liveRegionEl);
  const initialTheme = initTheme();

  const card = mountProfileCard(cardEl, {
    profile: PROFILE,
    initialTheme,
    onToggleTheme: () => {
      const next = toggleTheme();
      announce(`Switched to ${next} mode.`);
    },
    onCopyEmail: (email) => copyText(email, { mailtoFallback: true }),
    onCopyLink: (url) => copyText(url),
    onSaveVCard: (profile) => downloadVCard(profile),
    onAnnounce: announce,
  });

  subscribeTheme((theme) => {
    card.setThemeUI(theme);
  });

  attachSpotlight(cardEl);

  // Allow clicking the desktop shortcut legend items as quick controls too
  document.querySelectorAll(".kbd-item[data-kbd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-kbd");
      if (action === "theme") {
        flashKbdItem("theme");
        const next = toggleTheme();
        announce(`Switched to ${next} mode.`);
      } else if (action === "skills") {
        flashKbdItem("skills");
        if (card.isFlipped()) card.setFlipped(false, { announce: false });
        card.cycleSkill();
      } else if (action === "flip") {
        flashKbdItem("flip");
        card.toggleFlip({ announce: true, moveFocus: true });
      } else if (action === "copy") {
        flashKbdItem("copy");
        card.triggerEmailCopy();
      }
    });
  });

  // Global keyboard shortcuts: [T] Theme, [1-3] Inspect Skill, [F] Flip, [C] Copy Email, [Esc] Front
  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }
    if (isEditableTarget(event.target)) {
      return;
    }

    const key = event.key.toLowerCase();

    if (key === "t") {
      event.preventDefault();
      flashKbdItem("theme");
      const next = toggleTheme();
      announce(`Switched to ${next} mode.`);
    } else if (key === "c") {
      event.preventDefault();
      flashKbdItem("copy");
      card.triggerEmailCopy();
    } else if (key === "f") {
      event.preventDefault();
      flashKbdItem("flip");
      card.toggleFlip({ announce: true, moveFocus: true });
    } else if (key === "escape" && card.isFlipped()) {
      event.preventDefault();
      flashKbdItem("flip");
      card.setFlipped(false, { announce: true, moveFocus: true });
    } else if (key === "1" || key === "2" || key === "3") {
      event.preventDefault();
      flashKbdItem("skills");
      if (card.isFlipped()) card.setFlipped(false, { announce: false });
      card.toggleSkillByIndex(Number(key) - 1);
    }
  });
}

bootstrap();
