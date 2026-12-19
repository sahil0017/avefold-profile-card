/**
 * Composition root.
 * Boots theme service, renders ProfileCard, attaches Spotlight,
 * and binds keyboard shortcuts + screen-reader live announcements.
 */

import { PROFILE } from "./data/profile.js";
import { initTheme, toggleTheme, subscribeTheme } from "./services/theme.js";
import { copyText } from "./services/clipboard.js";
import { mountProfileCard } from "./components/profileCard.js";
import { attachSpotlight } from "./components/spotlight.js";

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
        card.cycleSkill();
      } else if (action === "copy") {
        flashKbdItem("copy");
        card.triggerEmailCopy();
      }
    });
  });

  // Global keyboard shortcuts: [T] Theme, [1-3] Inspect Skill, [C] Copy Email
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
    } else if (key === "1" || key === "2" || key === "3") {
      event.preventDefault();
      flashKbdItem("skills");
      card.toggleSkillByIndex(Number(key) - 1);
    }
  });
}

bootstrap();
