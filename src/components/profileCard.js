/**
 * ProfileCard component.
 * Renders the front dossier + flippable back contact pass (scannable QR & vCard),
 * and owns UI state transitions — receiving data and service callbacks via parameters.
 */

import { renderQrSvg } from "../services/qrCode.js?v=3";

const ICONS = {
  sun: `<svg class="theme-toggle__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg class="theme-toggle__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  flip: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
  download: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  link: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  automation: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M9 6h4a2 2 0 0 1 2 2v7"/><path d="M15 18h-4a2 2 0 0 1-2-2V9"/></svg>`,
  cloud: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5 12 21l9-4.5"/></svg>`,
  diagnostics: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 12 7.5 12 10 5 14 19 16.5 12 21 12"/></svg>`,
  plus: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
  pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  github: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatCompactUrl(url) {
  return String(url || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function renderSkillItem(skill) {
  const panelId = `skill-panel-${skill.id}`;
  const triggerId = `skill-trigger-${skill.id}`;
  const iconSvg = ICONS[skill.icon] || ICONS.automation;
  const tagsHtml = skill.tags
    .map((tag) => `<li class="skill-tag">${escapeHtml(tag)}</li>`)
    .join("");

  return `
    <li class="skill-item" data-skill-id="${escapeHtml(skill.id)}">
      <button
        type="button"
        id="${escapeHtml(triggerId)}"
        class="skill-trigger"
        aria-expanded="false"
        aria-controls="${escapeHtml(panelId)}"
      >
        <span class="skill-index" aria-hidden="true">${escapeHtml(skill.index)}</span>
        <span class="skill-icon-box" aria-hidden="true">${iconSvg}</span>
        <span class="skill-summary">
          <span class="skill-name">${escapeHtml(skill.title)}</span>
          <span class="skill-subtitle">${escapeHtml(skill.subtitle)}</span>
        </span>
        <span class="skill-chevron" aria-hidden="true">${ICONS.plus}</span>
      </button>
      <div
        id="${escapeHtml(panelId)}"
        class="skill-panel"
        role="region"
        aria-labelledby="${escapeHtml(triggerId)}"
        aria-hidden="true"
      >
        <div class="skill-panel__inner">
          <div class="skill-panel__content">
            <p class="skill-detail">${escapeHtml(skill.detail)}</p>
            <ul class="skill-tags" aria-label="${escapeHtml(skill.title)} technologies">
              ${tagsHtml}
            </ul>
          </div>
        </div>
      </div>
    </li>
  `;
}

function renderTemplate(profile) {
  const skillsHtml = profile.skills.map(renderSkillItem).join("");
  const externalLinksHtml = profile.contact.links
    .map(
      (link) => `
      <a
        class="action-btn"
        href="${escapeHtml(link.href)}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="${escapeHtml(link.ariaLabel)}"
      >
        ${ICONS[link.id] || ""}
        <span>${escapeHtml(link.label)}</span>
      </a>
    `
    )
    .join("");

  const qrSvg = profile.siteUrl ? renderQrSvg(profile.siteUrl, { quietZone: 2 }) : "";
  const backLinkRows = profile.contact.links
    .map(
      (link) => `
      <div class="back-detail-row">
        <span class="back-detail-key">${escapeHtml(link.label)}</span>
        <a
          class="back-detail-val"
          href="${escapeHtml(link.href)}"
          target="_blank"
          rel="noopener noreferrer"
        >${escapeHtml(formatCompactUrl(link.href))}</a>
      </div>
    `
    )
    .join("");

  const stripHtml = `
    <div class="registration-strip" aria-hidden="true">
      <span class="registration-strip__seg--cobalt"></span>
      <span class="registration-strip__seg--coral"></span>
      <span class="registration-strip__seg--amber"></span>
      <span class="registration-strip__seg--teal"></span>
    </div>
  `;

  return `
    <div class="card-flipper">
      <div class="card-face card-face--front" data-face="front">
        ${stripHtml}

        <header class="card-utility">
          <div class="status-pill">
            <span class="status-dot" aria-hidden="true"></span>
            <span>${escapeHtml(profile.status)}</span>
          </div>

          <div class="utility-actions">
            <button
              type="button"
              class="flip-btn"
              data-action="flip-card"
              aria-label="Flip card to view QR code and contact details"
              aria-pressed="false"
              title="Flip card (F)"
            >
              ${ICONS.flip}
              <span class="flip-btn__label">Flip</span>
            </button>

            <button
              type="button"
              class="theme-toggle"
              data-action="toggle-theme"
              aria-label="Switch color theme"
              aria-pressed="false"
            >
              <span data-slot="theme-icon">${ICONS.moon}</span>
              <span data-slot="theme-label">Dark</span>
            </button>
          </div>
        </header>

        <section class="card-identity" aria-labelledby="profile-name">
          <div class="identity-top">
            <div class="monogram-seal" aria-hidden="true">
              <svg class="monogram-seal__reticle" viewBox="0 0 60 60" fill="none">
                <!-- Corner registration ticks -->
                <path d="M6 13V6H13M47 6H54V13M54 47V54H47M13 54H6V47" stroke="currentColor" stroke-width="1.25" stroke-linecap="square"/>
                <!-- Subtle concentric kinetic ring -->
                <rect class="monogram-seal__ring" x="15" y="15" width="30" height="30" rx="2" stroke="currentColor" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.65"/>
              </svg>
              <span class="monogram-seal__letters">${escapeHtml(profile.monogram)}</span>
            </div>

            <div class="identity-meta">
              <h1 id="profile-name" class="identity-name">${escapeHtml(profile.name)}</h1>
              <p class="identity-role">${escapeHtml(profile.role)}</p>
            </div>
          </div>

          <p class="identity-bio">${escapeHtml(profile.bio)}</p>
        </section>

        <section class="card-ledger" aria-labelledby="skills-heading">
          <div class="ledger-header">
            <h2 id="skills-heading" class="ledger-title">Core Capabilities</h2>
            <span class="ledger-hint" aria-hidden="true">01–03 · Click to inspect</span>
          </div>

          <ul class="skills-list">
            ${skillsHtml}
          </ul>
        </section>

        <footer class="card-footer">
          <div class="footer-location" aria-label="Location: ${escapeHtml(profile.location)}">
            ${ICONS.pin}
            <span>${escapeHtml(profile.location)}</span>
          </div>

          <div class="footer-actions">
            <button
              type="button"
              class="action-btn action-btn--primary"
              data-action="copy-email"
              aria-label="Copy email address ${escapeHtml(profile.contact.email)}"
              title="Copy ${escapeHtml(profile.contact.email)}"
            >
              <span data-slot="email-icon">${ICONS.mail}</span>
              <span data-slot="email-label">Email</span>
            </button>
            ${externalLinksHtml}
          </div>
        </footer>
      </div>

      <div class="card-face card-face--back" data-face="back" aria-hidden="true" inert>
        ${stripHtml}

        <header class="card-utility">
          <div class="back-pass-id">
            <span class="status-dot" aria-hidden="true"></span>
            <span>${escapeHtml(profile.passId || "CONTACT PASS")}</span>
          </div>

          <button
            type="button"
            class="flip-btn"
            data-action="flip-card"
            aria-label="Flip back to profile front"
            aria-pressed="true"
            title="Back to front (F)"
          >
            ${ICONS.flip}
            <span class="flip-btn__label">Front</span>
          </button>
        </header>

        <div class="back-body">
          <div class="back-foil" aria-hidden="true"></div>
          <span class="back-watermark" aria-hidden="true">${escapeHtml(profile.monogram)}</span>

          <div class="qr-block">
            <div class="qr-frame">
              <svg class="qr-frame__ticks" width="184" height="184" viewBox="0 0 184 184" fill="none" aria-hidden="true">
                <path d="M2 18V2H18M166 2H182V18M182 166V182H166M18 182H2V166" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/>
              </svg>
              ${qrSvg}
            </div>
            <span class="qr-caption">Scan to open live card</span>
          </div>

          <div class="back-details" aria-label="Direct contact details">
            <div class="back-detail-row">
              <span class="back-detail-key">Email</span>
              <a class="back-detail-val" href="mailto:${escapeHtml(profile.contact.email)}">${escapeHtml(profile.contact.email)}</a>
            </div>
            ${backLinkRows}
            <div class="back-detail-row">
              <span class="back-detail-key">Based</span>
              <span class="back-detail-val">${escapeHtml(profile.location)}</span>
            </div>
          </div>
        </div>

        <footer class="back-footer">
          <button
            type="button"
            class="action-btn action-btn--primary"
            data-action="save-vcard"
            aria-label="Download contact vCard for ${escapeHtml(profile.name)}"
          >
            <span data-slot="vcard-icon">${ICONS.download}</span>
            <span data-slot="vcard-label">Save vCard</span>
          </button>
          <button
            type="button"
            class="action-btn"
            data-action="copy-link"
            aria-label="Copy profile card link"
          >
            <span data-slot="link-icon">${ICONS.link}</span>
            <span data-slot="link-label">Copy Link</span>
          </button>
        </footer>
      </div>
    </div>
  `;
}

/**
 * Renders the profile card into `cardEl` and wires internal UI interactions.
 */
export function mountProfileCard(
  cardEl,
  { profile, initialTheme, onToggleTheme, onCopyEmail, onCopyLink, onSaveVCard, onAnnounce }
) {
  cardEl.innerHTML = renderTemplate(profile);

  const frontFace = cardEl.querySelector('[data-face="front"]');
  const backFace = cardEl.querySelector('[data-face="back"]');
  const flipBtns = Array.from(cardEl.querySelectorAll('[data-action="flip-card"]'));

  const themeBtn = cardEl.querySelector('[data-action="toggle-theme"]');
  const themeIconSlot = cardEl.querySelector('[data-slot="theme-icon"]');
  const themeLabelSlot = cardEl.querySelector('[data-slot="theme-label"]');

  const emailBtn = cardEl.querySelector('[data-action="copy-email"]');
  const emailIconSlot = cardEl.querySelector('[data-slot="email-icon"]');
  const emailLabelSlot = cardEl.querySelector('[data-slot="email-label"]');

  const vcardBtn = cardEl.querySelector('[data-action="save-vcard"]');
  const vcardIconSlot = cardEl.querySelector('[data-slot="vcard-icon"]');
  const vcardLabelSlot = cardEl.querySelector('[data-slot="vcard-label"]');

  const linkBtn = cardEl.querySelector('[data-action="copy-link"]');
  const linkIconSlot = cardEl.querySelector('[data-slot="link-icon"]');
  const linkLabelSlot = cardEl.querySelector('[data-slot="link-label"]');

  const skillItems = Array.from(cardEl.querySelectorAll(".skill-item"));
  let expandedSkillId = null;
  let isFlipped = false;
  let copyResetTimer = null;
  let linkResetTimer = null;
  let vcardResetTimer = null;

  function setThemeUI(theme) {
    const isDark = theme === "dark";
    themeBtn.setAttribute("aria-pressed", String(isDark));
    themeBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    themeIconSlot.innerHTML = isDark ? ICONS.sun : ICONS.moon;
    themeLabelSlot.textContent = isDark ? "Light" : "Dark";
  }

  function setFlipped(nextFlipped, { announce = true, moveFocus = false } = {}) {
    isFlipped = Boolean(nextFlipped);
    cardEl.classList.toggle("is-flipped", isFlipped);

    frontFace.setAttribute("aria-hidden", String(isFlipped));
    backFace.setAttribute("aria-hidden", String(!isFlipped));
    if (isFlipped) {
      frontFace.setAttribute("inert", "");
      backFace.removeAttribute("inert");
    } else {
      backFace.setAttribute("inert", "");
      frontFace.removeAttribute("inert");
    }

    if (moveFocus) {
      const targetBtn = (isFlipped ? backFace : frontFace).querySelector('[data-action="flip-card"]');
      if (targetBtn) {
        window.setTimeout(() => targetBtn.focus(), 60);
      }
    }

    if (announce && onAnnounce) {
      onAnnounce(isFlipped ? "Showing contact pass and QR code." : "Showing profile front.");
    }
    return isFlipped;
  }

  function toggleFlip(options) {
    return setFlipped(!isFlipped, options);
  }

  function setExpandedSkill(nextSkillId, { announce = true } = {}) {
    expandedSkillId = expandedSkillId === nextSkillId ? null : nextSkillId;

    skillItems.forEach((item) => {
      const id = item.getAttribute("data-skill-id");
      const isExpanded = id === expandedSkillId;
      const trigger = item.querySelector(".skill-trigger");
      const panel = item.querySelector(".skill-panel");

      item.classList.toggle("is-expanded", isExpanded);
      trigger.setAttribute("aria-expanded", String(isExpanded));
      panel.setAttribute("aria-hidden", String(!isExpanded));
    });

    if (announce && onAnnounce) {
      const skill = profile.skills.find((s) => s.id === nextSkillId);
      if (skill) {
        onAnnounce(
          expandedSkillId === nextSkillId
            ? `${skill.title} expanded.`
            : `${skill.title} collapsed.`
        );
      }
    }
  }

  async function triggerEmailCopy() {
    if (!onCopyEmail) return;
    const result = await onCopyEmail(profile.contact.email);

    if (copyResetTimer) {
      clearTimeout(copyResetTimer);
      copyResetTimer = null;
    }

    if (result && result.copied) {
      emailBtn.classList.add("is-copied");
      emailIconSlot.innerHTML = ICONS.check;
      emailLabelSlot.textContent = "Copied";
      if (onAnnounce) {
        onAnnounce(`Email address ${profile.contact.email} copied to clipboard.`);
      }

      copyResetTimer = window.setTimeout(() => {
        emailBtn.classList.remove("is-copied");
        emailIconSlot.innerHTML = ICONS.mail;
        emailLabelSlot.textContent = "Email";
        copyResetTimer = null;
      }, 2000);
    } else if (result && result.method === "mailto" && onAnnounce) {
      onAnnounce(`Opening mail client for ${profile.contact.email}.`);
    }
  }

  // Event listeners
  flipBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleFlip({ announce: true, moveFocus: true });
    });
  });

  if (vcardBtn) {
    vcardBtn.addEventListener("click", () => {
      if (!onSaveVCard) return;
      const filename = onSaveVCard(profile);
      if (vcardResetTimer) clearTimeout(vcardResetTimer);
      vcardBtn.classList.add("is-copied");
      vcardIconSlot.innerHTML = ICONS.check;
      vcardLabelSlot.textContent = "Saved";
      if (onAnnounce) {
        onAnnounce(`Downloaded contact card ${filename}.`);
      }
      vcardResetTimer = window.setTimeout(() => {
        vcardBtn.classList.remove("is-copied");
        vcardIconSlot.innerHTML = ICONS.download;
        vcardLabelSlot.textContent = "Save vCard";
        vcardResetTimer = null;
      }, 2000);
    });
  }

  if (linkBtn) {
    linkBtn.addEventListener("click", async () => {
      if (!onCopyLink || !profile.siteUrl) return;
      const result = await onCopyLink(profile.siteUrl);
      if (linkResetTimer) clearTimeout(linkResetTimer);
      if (result && result.copied) {
        linkBtn.classList.add("is-copied");
        linkIconSlot.innerHTML = ICONS.check;
        linkLabelSlot.textContent = "Copied";
        if (onAnnounce) {
          onAnnounce("Profile card link copied to clipboard.");
        }
        linkResetTimer = window.setTimeout(() => {
          linkBtn.classList.remove("is-copied");
          linkIconSlot.innerHTML = ICONS.link;
          linkLabelSlot.textContent = "Copy Link";
          linkResetTimer = null;
        }, 2000);
      }
    });
  }

  themeBtn.addEventListener("click", () => {
    if (onToggleTheme) onToggleTheme();
  });

  emailBtn.addEventListener("click", () => {
    triggerEmailCopy();
  });

  skillItems.forEach((item) => {
    const id = item.getAttribute("data-skill-id");
    const trigger = item.querySelector(".skill-trigger");
    trigger.addEventListener("click", () => {
      setExpandedSkill(id, { announce: true });
    });
  });

  // Sync initial theme button state
  setThemeUI(initialTheme);

  return {
    setThemeUI,
    triggerEmailCopy,
    setFlipped,
    toggleFlip,
    isFlipped() {
      return isFlipped;
    },
    toggleSkillByIndex(zeroBasedIndex) {
      const skill = profile.skills[zeroBasedIndex];
      if (!skill) return false;
      setExpandedSkill(skill.id, { announce: true });
      return true;
    },
    cycleSkill() {
      const currentIdx = profile.skills.findIndex((s) => s.id === expandedSkillId);
      if (currentIdx === -1) {
        setExpandedSkill(profile.skills[0].id, { announce: true });
      } else if (currentIdx < profile.skills.length - 1) {
        setExpandedSkill(profile.skills[currentIdx + 1].id, { announce: true });
      } else {
        setExpandedSkill(expandedSkillId, { announce: true });
      }
    },
  };
}
