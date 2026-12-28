// Contextual interaction prompt pill (bottom-center) & transient system confirmation toast (top-center).
export function createPromptController() {
  const el = document.getElementById("interactPrompt");
  const keyEl = document.getElementById("interactKey");
  const textEl = document.getElementById("interactText");
  const toastEl = document.getElementById("systemToast");
  let lastKey = "";
  let lastText = "";
  let lastVisible = false;
  let toastTimer = null;

  function show(key, text) {
    if (!el) return;
    if (!lastVisible) {
      el.classList.add("visible");
      lastVisible = true;
    }
    if (keyEl && lastKey !== key) {
      keyEl.textContent = key;
      lastKey = key;
    }
    if (textEl && lastText !== text) {
      textEl.textContent = text;
      lastText = text;
    }
  }

  function hide() {
    if (!el || !lastVisible) return;
    el.classList.remove("visible");
    lastVisible = false;
  }

  function toast(message, kind = "ok", durationMs = 4000) {
    if (!toastEl || !message) return;
    toastEl.textContent = message;
    toastEl.className = `system-toast visible ${kind}`;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("visible");
      toastTimer = null;
    }, durationMs);
  }

  return { show, hide, toast };
}
