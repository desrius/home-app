import { apps, createPlatformClient } from "@desrius/platform-client";

const savingsApp = {
  id: "savings",
  name: "Savings",
  url: "https://savings.imantas.de",
  description: "Ersparnisse und Vermögensverlauf privat verfolgen",
  requiresAuth: true
};
const availableApps = apps.some((app) => app.id === savingsApp.id) ? apps : [...apps, savingsApp];

const authUrl = location.hostname === "localhost" || location.hostname === "127.0.0.1"
  ? "http://localhost:8788"
  : "https://auth.imantas.de";

const platform = createPlatformClient(authUrl);

const grid = document.querySelector("#app-grid");
const accountName = document.querySelector("#account-name");
const accountButton = document.querySelector("#account-button");
const settingsAccount = document.querySelector("#settings-account");
const appSwitcher = document.querySelector("#app-switcher");
const themeButton = document.querySelector("#theme-button");
const sessionStatus = document.querySelector("#session-status");
const settings = document.querySelector(".settings");
const themeStorageKey = "imantas-theme";

function closeSettings() {
  if (settings.open) settings.open = false;
}

document.addEventListener("pointerdown", (event) => {
  if (!settings.contains(event.target)) closeSettings();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !settings.open) return;
  closeSettings();
  settings.querySelector("summary").focus();
});

function setTheme(theme) {
  document.documentElement.dataset.imantasTheme = theme;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", theme);
  localStorage.setItem(themeStorageKey, theme);
  const sharedDomain = location.hostname.endsWith(".imantas.de") ? "; Domain=.imantas.de; Secure" : "";
  document.cookie = `${themeStorageKey}=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${sharedDomain}`;
  themeButton.querySelector("strong").textContent = theme === "dark" ? "Hellmodus aktivieren" : "Dunkelmodus aktivieren";
  return theme;
}

function initializeTheme() {
  const cookie = document.cookie.split("; ")
    .find((item) => item.startsWith(`${themeStorageKey}=`))
    ?.split("=")[1];
  const preference = cookie || localStorage.getItem(themeStorageKey);
  const theme = preference === "dark" || preference === "light"
    ? preference
    : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  setTheme(theme);
}

themeButton.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.imantasTheme === "dark" ? "light" : "dark");
});

initializeTheme();

appSwitcher.replaceChildren(...availableApps.map((app) => {
  const option = document.createElement("option");
  option.value = app.id;
  option.textContent = app.name;
  option.selected = app.id === "home";
  return option;
}));
appSwitcher.addEventListener("change", () => {
  const target = availableApps.find((app) => app.id === appSwitcher.value);
  if (target) location.assign(target.url);
});

async function renderApps(session) {
  const visibleApps = availableApps.filter((app) => app.id !== "home");
  const marks = { vacation: "U", contracts: "V", property: "H", savings: "S", news: "N", music: "K", together: "T", bible: "B", prayer: "G", profile: "I" };
  grid.replaceChildren(...visibleApps.map((app) => {
    const link = document.createElement("a");
    link.className = `app-card app-card-${app.id}`;
    link.href = !session && app.requiresAuth ? platform.auth.loginUrl(app.url) : app.url;
    if (!session && app.requiresAuth) link.classList.add("app-card-locked");
    link.innerHTML = `
      <span class="app-mark" aria-hidden="true">${marks[app.id] ?? app.name.charAt(0).toUpperCase()}</span>
      <span>
        <strong>${app.name}</strong>
        <small>${app.description}</small>
      </span>
      <span class="app-arrow" aria-hidden="true">${!session && app.requiresAuth ? "⌁" : "↗"}</span>
    `;
    return link;
  }));

  if (!session && visibleApps.length) {
    const loginCard = document.createElement("a");
    loginCard.className = "app-card login-card";
    loginCard.href = platform.auth.loginUrl();
    loginCard.innerHTML = `
      <span class="app-mark" aria-hidden="true">+</span>
      <span>
        <strong>Alle Apps freischalten</strong>
        <small>Melde dich einmal zentral an, um private Anwendungen zu öffnen.</small>
      </span>
      <span class="app-arrow" aria-hidden="true">→</span>
    `;
    grid.prepend(loginCard);
  }
}

async function signOut() {
  accountButton.disabled = true;
  await platform.auth.signOut();
  location.reload();
}

async function initialize() {
  await renderApps(null);
  try {
    const session = await platform.session();
    await renderApps(session);
    if (session?.user) {
      accountName.textContent = session.user.name || session.user.email;
      settingsAccount.textContent = session.user.email;
      accountButton.textContent = "Abmelden";
      accountButton.addEventListener("click", () => {
        void signOut().catch(() => {
          sessionStatus.textContent = "Abmeldung fehlgeschlagen.";
          accountButton.disabled = false;
        });
      });
      sessionStatus.textContent = "Alle Apps verfügbar";
    } else {
      accountButton.textContent = "Anmelden";
      settingsAccount.textContent = "Öffentliche Ansicht";
      accountButton.addEventListener("click", () => location.assign(platform.auth.loginUrl()));
      sessionStatus.textContent = "Öffentliche Apps verfügbar";
    }
  } catch (error) {
    console.error(error);
    void renderApps(null);
    accountButton.textContent = "Erneut anmelden";
    settingsAccount.textContent = "Konto nicht erreichbar";
    accountButton.addEventListener("click", () => location.assign(platform.auth.loginUrl()));
    sessionStatus.textContent = "Konto konnte nicht geprüft werden.";
  }
}

void initialize();
