import type { BYOKConfig, Provider, SettingsUIOptions, ThemeMode } from "./types";
import { KeyManager } from "./KeyManager";

// ── Theme Detection ──────────────────────────────────────────────────────────

function detectDocumentTheme(): "dark" | "light" | null {
  if (typeof document === "undefined") return null;
  const docEl = document.documentElement;
  const body = document.body;
  if (
    docEl?.classList.contains("dark") ||
    body?.classList.contains("dark") ||
    docEl?.getAttribute("data-theme") === "dark" ||
    body?.getAttribute("data-theme") === "dark" ||
    docEl?.getAttribute("data-color-mode") === "dark" ||
    body?.getAttribute("data-color-mode") === "dark" ||
    docEl?.getAttribute("data-bs-theme") === "dark" ||
    body?.getAttribute("data-bs-theme") === "dark"
  ) {
    return "dark";
  }
  if (
    docEl?.classList.contains("light") ||
    body?.classList.contains("light") ||
    docEl?.getAttribute("data-theme") === "light" ||
    body?.getAttribute("data-theme") === "light" ||
    docEl?.getAttribute("data-color-mode") === "light" ||
    body?.getAttribute("data-color-mode") === "light" ||
    docEl?.getAttribute("data-bs-theme") === "light" ||
    body?.getAttribute("data-bs-theme") === "light"
  ) {
    return "light";
  }
  return null;
}

// ── Styles ───────────────────────────────────────────────────────────────────

const buildStyles = (accent: string) => `
  :host {
    all: initial;
    --byok-bg-overlay: rgba(0, 0, 0, 0.55);
    --byok-bg-modal: #ffffff;
    --byok-border-modal: 1px solid rgba(0, 0, 0, 0.08);
    --byok-shadow-modal: 0 20px 60px rgba(0, 0, 0, 0.2);
    --byok-text-title: #0f172a;
    --byok-text-muted: #64748b;
    --byok-text-label: #374151;
    --byok-bg-input: #f8fafc;
    --byok-bg-input-focus: #ffffff;
    --byok-border-input: #e2e8f0;
    --byok-text-input: #0f172a;
    --byok-placeholder-input: #94a3b8;
    --byok-bg-instructions: #f8fafc;
    --byok-border-instructions: #e2e8f0;
    --byok-text-instructions: #475569;
    --byok-bg-first-run: linear-gradient(135deg, #eff6ff, #f0fdf4);
    --byok-border-first-run: #bfdbfe;
    --byok-text-first-run: #1e40af;
    --byok-bg-cancel: #f1f5f9;
    --byok-bg-cancel-hover: #e2e8f0;
    --byok-text-cancel: #475569;
    --byok-text-error: #dc2626;
    --byok-text-saved: #16a34a;
  }

  :host([data-theme="dark"]),
  :host(.dark) {
    --byok-bg-overlay: rgba(0, 0, 0, 0.7);
    --byok-bg-modal: #1e293b;
    --byok-border-modal: 1px solid #334155;
    --byok-shadow-modal: 0 20px 60px rgba(0, 0, 0, 0.6);
    --byok-text-title: #f8fafc;
    --byok-text-muted: #94a3b8;
    --byok-text-label: #cbd5e1;
    --byok-bg-input: #0f172a;
    --byok-bg-input-focus: #141e30;
    --byok-border-input: #334155;
    --byok-text-input: #f8fafc;
    --byok-placeholder-input: #64748b;
    --byok-bg-instructions: #0f172a;
    --byok-border-instructions: #334155;
    --byok-text-instructions: #94a3b8;
    --byok-bg-first-run: linear-gradient(135deg, rgba(30, 58, 138, 0.35), rgba(6, 78, 59, 0.35));
    --byok-border-first-run: #1e3a8a;
    --byok-text-first-run: #93c5fd;
    --byok-bg-cancel: #334155;
    --byok-bg-cancel-hover: #475569;
    --byok-text-cancel: #e2e8f0;
    --byok-text-error: #f87171;
    --byok-text-saved: #4ade80;
  }

  @media (prefers-color-scheme: dark) {
    :host(:not([data-theme="light"]):not(.light)) {
      --byok-bg-overlay: rgba(0, 0, 0, 0.7);
      --byok-bg-modal: #1e293b;
      --byok-border-modal: 1px solid #334155;
      --byok-shadow-modal: 0 20px 60px rgba(0, 0, 0, 0.6);
      --byok-text-title: #f8fafc;
      --byok-text-muted: #94a3b8;
      --byok-text-label: #cbd5e1;
      --byok-bg-input: #0f172a;
      --byok-bg-input-focus: #141e30;
      --byok-border-input: #334155;
      --byok-text-input: #f8fafc;
      --byok-placeholder-input: #64748b;
      --byok-bg-instructions: #0f172a;
      --byok-border-instructions: #334155;
      --byok-text-instructions: #94a3b8;
      --byok-bg-first-run: linear-gradient(135deg, rgba(30, 58, 138, 0.35), rgba(6, 78, 59, 0.35));
      --byok-border-first-run: #1e3a8a;
      --byok-text-first-run: #93c5fd;
      --byok-bg-cancel: #334155;
      --byok-bg-cancel-hover: #475569;
      --byok-text-cancel: #e2e8f0;
      --byok-text-error: #f87171;
      --byok-text-saved: #4ade80;
    }
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .overlay {
    position: fixed; inset: 0; z-index: 9999;
    background: var(--byok-bg-overlay);
    display: flex; align-items: center; justify-content: center;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    backdrop-filter: blur(2px);
  }

  .modal {
    background: var(--byok-bg-modal);
    border: var(--byok-border-modal);
    border-radius: 14px; width: 460px;
    max-width: 95vw; max-height: 90vh; overflow-y: auto;
    box-shadow: var(--byok-shadow-modal);
    animation: pop .2s cubic-bezier(.34,1.56,.64,1);
    color: var(--byok-text-title);
  }
  @keyframes pop {
    from { transform: scale(.9) translateY(10px); opacity: 0; }
    to   { transform: scale(1) translateY(0); opacity: 1; }
  }

  .header { padding: 22px 24px 0; }
  .header h2 { font-size: 1.1rem; font-weight: 700; color: var(--byok-text-title); }
  .header p  { margin-top: 4px; font-size: .8rem; color: var(--byok-text-muted); }

  .body { padding: 18px 24px 24px; }

  .first-run {
    background: var(--byok-bg-first-run);
    border: 1px solid var(--byok-border-first-run);
    border-radius: 10px;
    padding: 12px 14px; font-size: .8rem; color: var(--byok-text-first-run);
    margin-bottom: 18px; line-height: 1.5;
  }

  .field { margin-bottom: 16px; }
  .field label {
    display: block; font-size: .72rem; font-weight: 600;
    color: var(--byok-text-label);
    text-transform: uppercase; letter-spacing: .04em; margin-bottom: 6px;
  }

  select, input {
    width: 100%; padding: 9px 12px;
    border: 1.5px solid var(--byok-border-input);
    border-radius: 9px; font-size: .85rem;
    color: var(--byok-text-input);
    background: var(--byok-bg-input);
    outline: none;
    transition: border-color .15s, box-shadow .15s, background-color .15s, color .15s;
    color-scheme: light dark;
  }
  select option {
    background: var(--byok-bg-modal);
    color: var(--byok-text-input);
  }
  select:focus, input:focus {
    border-color: ${accent};
    box-shadow: 0 0 0 3px ${accent}33;
    background: var(--byok-bg-input-focus);
  }
  input { font-family: "SF Mono", "Fira Code", monospace; }
  input::placeholder { color: var(--byok-placeholder-input); }

  .instructions {
    margin-top: 10px; padding: 10px 14px;
    background: var(--byok-bg-instructions);
    border: 1px solid var(--byok-border-instructions);
    border-radius: 8px;
    font-size: .78rem; color: var(--byok-text-instructions); line-height: 1.5;
  }
  .instructions a { color: ${accent}; text-decoration: none; font-weight: 600; }
  .instructions a:hover { text-decoration: underline; }

  .error { color: var(--byok-text-error); font-size: .78rem; margin-top: 6px; }

  .actions { display: flex; gap: 10px; margin-top: 20px; }
  .actions button {
    flex: 1; padding: 10px; border-radius: 9px; font-size: .85rem;
    font-weight: 600; cursor: pointer; transition: all .15s; border: none;
  }
  .btn-cancel {
    background: var(--byok-bg-cancel);
    color: var(--byok-text-cancel);
  }
  .btn-cancel:hover {
    background: var(--byok-bg-cancel-hover);
  }
  .btn-save { background: ${accent}; color: #fff; }
  .btn-save:hover { filter: brightness(1.1); }

  .saved { text-align: center; color: var(--byok-text-saved); font-weight: 600; padding: 8px 0; }
`;

// ── Web Component ────────────────────────────────────────────────────────────

export class SettingsUI extends HTMLElement {
  private root!: ShadowRoot;
  private config!: BYOKConfig;
  private keyManager!: KeyManager;
  private onSave?: (provider: string, key: string, model: string) => void;
  private onCancel?: () => void;

  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
  }

  setTheme(theme: ThemeMode) {
    if (theme === "dark") {
      this.setAttribute("data-theme", "dark");
    } else if (theme === "light") {
      this.setAttribute("data-theme", "light");
    } else {
      const detected = detectDocumentTheme();
      if (detected) {
        this.setAttribute("data-theme", detected);
      } else {
        this.removeAttribute("data-theme");
      }
    }
  }

  init(
    config: BYOKConfig,
    keyManager: KeyManager,
    options: SettingsUIOptions = {}
  ) {
    this.config = config;
    this.keyManager = keyManager;
    this.onSave = options.onSave;
    this.onCancel = options.onCancel;

    const theme = options.theme ?? config.theme ?? "auto";
    this.setTheme(theme);

    const accent = config.accentColor ?? "#6366f1";
    const providers = config.providers;
    const savedProvider = keyManager.getActiveProvider() ?? providers[0]?.id ?? "";
    const savedModel = keyManager.getActiveModel() ?? "";

    this.root.innerHTML = `
      <style>${buildStyles(accent)}</style>
      <div class="overlay">
        <div class="modal">
          <div class="header">
            <h2>⚙️ API Settings</h2>
            <p>Enter your API key to use AI features. Your key stays in this browser.</p>
          </div>
          <div class="body">
            ${options.isFirstRun ? `<div class="first-run">👋 <strong>Welcome!</strong> You need an API key to get started. Pick a provider and paste your key below.</div>` : ""}

            <div class="field">
              <label>Provider</label>
              <select id="provider-select">
                ${providers.map((p) => `<option value="${p.id}" ${p.id === savedProvider ? "selected" : ""}>${p.label}</option>`).join("")}
              </select>
            </div>

            <div class="field">
              <label>Model</label>
              <select id="model-select"></select>
            </div>

            <div class="field">
              <label>API Key</label>
              <input id="key-input" type="password" />
              <div class="instructions" id="instructions"></div>
            </div>

            <div class="error" id="error" style="display:none"></div>
            <div class="saved" id="saved" style="display:none">✓ Saved!</div>

            <div class="actions">
              <button class="btn-cancel" id="btn-cancel">Cancel</button>
              <button class="btn-save" id="btn-save">Save</button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Wire up events
    const providerSelect = this.root.getElementById("provider-select") as HTMLSelectElement;
    const modelSelect = this.root.getElementById("model-select") as HTMLSelectElement;
    const keyInput = this.root.getElementById("key-input") as HTMLInputElement;
    const instructions = this.root.getElementById("instructions") as HTMLDivElement;
    const errorEl = this.root.getElementById("error") as HTMLDivElement;
    const savedEl = this.root.getElementById("saved") as HTMLDivElement;

    const updateForProvider = (providerId: string) => {
      const p = providers.find((x) => x.id === providerId);
      if (!p) return;
      modelSelect.innerHTML = p.models
        .map((m) => `<option value="${m.value}" ${m.value === (savedModel || p.defaultModel) ? "selected" : ""}>${m.label}</option>`)
        .join("");
      keyInput.placeholder = p.keyPlaceholder;
      keyInput.value = keyManager.getKey(providerId) ?? "";
      instructions.innerHTML = `<a href="${p.docsUrl}" target="_blank" rel="noopener">Get a key →</a><br>${p.docsInstructions}`;
      errorEl.style.display = "none";
    };

    updateForProvider(providerSelect.value);

    providerSelect.addEventListener("change", () => updateForProvider(providerSelect.value));

    this.root.getElementById("btn-cancel")!.addEventListener("click", () => {
      this.remove();
      this.onCancel?.();
    });

    this.root.querySelector(".overlay")!.addEventListener("click", (e) => {
      if (e.target === e.currentTarget) {
        this.remove();
        this.onCancel?.();
      }
    });

    this.root.getElementById("btn-save")!.addEventListener("click", () => {
      const providerId = providerSelect.value;
      const p = providers.find((x) => x.id === providerId)!;
      const key = keyInput.value.trim();
      const model = modelSelect.value;

      if (!key) {
        errorEl.textContent = "Please enter an API key.";
        errorEl.style.display = "block";
        return;
      }
      if (!p.validateKey(key)) {
        errorEl.textContent = `That doesn't look like a valid ${p.label} key. Please check and try again.`;
        errorEl.style.display = "block";
        return;
      }

      errorEl.style.display = "none";
      keyManager.setKey(providerId, key);
      keyManager.setActiveProvider(providerId);
      keyManager.setActiveModel(model);

      savedEl.style.display = "block";
      setTimeout(() => {
        savedEl.style.display = "none";
        this.remove();
        this.onSave?.(providerId, key, model);
      }, 800);
    });
  }
}

// Register the custom element
if (typeof customElements !== "undefined" && !customElements.get("byok-settings")) {
  customElements.define("byok-settings", SettingsUI);
}
