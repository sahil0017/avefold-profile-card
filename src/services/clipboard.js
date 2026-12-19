/**
 * Clipboard copy service with modern Clipboard API, execCommand fallback,
 * and optional mailto fallback when programmatic copy is unavailable.
 */

function fallbackExecCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";

  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let succeeded = false;
  try {
    succeeded = document.execCommand("copy");
  } catch {
    succeeded = false;
  } finally {
    document.body.removeChild(textarea);
  }

  return succeeded;
}

/**
 * Copies text to clipboard.
 * @param {string} text
 * @param {{ mailtoFallback?: boolean }} [options]
 * @returns {Promise<{ copied: boolean, method: 'clipboard' | 'execCommand' | 'mailto' | 'none' }>}
 */
export async function copyText(text, { mailtoFallback = false } = {}) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return { copied: true, method: "clipboard" };
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (fallbackExecCopy(text)) {
    return { copied: true, method: "execCommand" };
  }

  if (mailtoFallback) {
    window.location.href = `mailto:${encodeURIComponent(text)}`;
    return { copied: false, method: "mailto" };
  }

  return { copied: false, method: "none" };
}
