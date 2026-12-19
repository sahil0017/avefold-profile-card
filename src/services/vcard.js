/**
 * Client-side vCard 3.0 (.vcf) generator & download helper.
 */

function escapeVCard(value) {
  return String(value || "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

export function buildVCard(profile) {
  const parts = profile.name.trim().split(/\s+/);
  const firstName = parts[0] || "";
  const lastName = parts.slice(1).join(" ");

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCard(lastName)};${escapeVCard(firstName)};;;`,
    `FN:${escapeVCard(profile.name)}`,
    `TITLE:${escapeVCard(profile.role)}`,
    `EMAIL;TYPE=INTERNET:${escapeVCard(profile.contact.email)}`,
    `ADR;TYPE=HOME:;;${escapeVCard(profile.location)};;;;`,
  ];

  if (profile.siteUrl) {
    lines.push(`URL:${escapeVCard(profile.siteUrl)}`);
  }
  for (const link of profile.contact.links || []) {
    lines.push(`X-SOCIALPROFILE;TYPE=${escapeVCard(link.id)}:${escapeVCard(link.href)}`);
  }

  lines.push("END:VCARD");
  return lines.join("\r\n");
}

export function downloadVCard(profile) {
  const content = buildVCard(profile);
  const blob = new Blob([content], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const filename = `${profile.name.replace(/\s+/g, "_")}.vcf`;

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
