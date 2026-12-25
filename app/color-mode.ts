export type ColorPreference = "system" | "light" | "dark";

const storageKey = "sites-color-preference";
const changeEvent = "sites:color-preference";

// Runs in the document head before paint, independently of the catalog and React.
export const colorModeScript = `
(() => {
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const key = "${storageKey}";
  function readPreference() {
    try {
      const saved = localStorage.getItem(key);
      if (saved === "light" || saved === "dark") return saved;
    } catch {}
    return "system";
  }
  let preference = readPreference();
  function apply() {
    const systemMode = system.matches ? "dark" : "light";
    root.dataset.theme = preference === "system" ? systemMode : preference;
    root.dataset.colorPreference = preference;
  }
  apply();
  system.addEventListener("change", apply);
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      preference = readPreference();
      apply();
    }
  });
  window.addEventListener("${changeEvent}", (event) => {
    const next = event.detail;
    if (next !== "system" && next !== "light" && next !== "dark") return;
    preference = next;
    try {
      if (preference === "system") localStorage.removeItem(key);
      else localStorage.setItem(key, preference);
    } catch {}
    apply();
  });
})();
`;

export function setColorPreference(preference: ColorPreference) {
  window.dispatchEvent(new CustomEvent(changeEvent, { detail: preference }));
}

export function getColorPreference(): ColorPreference {
  const value = document.documentElement.dataset.colorPreference;
  return value === "light" || value === "dark" ? value : "system";
}

export function observeColorPreference(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-color-preference"] });
  return () => observer.disconnect();
}
