import { createPlatformClient } from "@desrius/platform-client";

const authUrl = location.hostname === "localhost" || location.hostname === "127.0.0.1"
  ? "http://localhost:8788"
  : "https://auth.imantas.de";

const platform = createPlatformClient(authUrl);

const grid = document.querySelector("#app-grid");
const accountName = document.querySelector("#account-name");
const accountButton = document.querySelector("#account-button");
const sessionStatus = document.querySelector("#session-status");

async function renderApps(session) {
  const visibleApps = (await platform.availableApps(session)).filter((app) => app.id !== "home");
  const marks = { vacation: "U", contracts: "V", news: "N", music: "K", profile: "I" };
  grid.replaceChildren(...visibleApps.map((app) => {
    const link = document.createElement("a");
    link.className = `app-card app-card-${app.id}`;
    link.href = app.url;
    link.innerHTML = `
      <span class="app-mark" aria-hidden="true">${marks[app.id] ?? app.name.charAt(0).toUpperCase()}</span>
      <span>
        <strong>${app.name}</strong>
        <small>${app.description}</small>
      </span>
      <span class="app-arrow" aria-hidden="true">↗</span>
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
  try {
    const session = await platform.session();
    await renderApps(session);
    if (session?.user) {
      accountName.textContent = session.user.name || session.user.email;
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
      accountButton.addEventListener("click", () => location.assign(platform.auth.loginUrl()));
      sessionStatus.textContent = "Öffentliche Apps verfügbar";
    }
  } catch (error) {
    console.error(error);
    void renderApps(null);
    accountButton.textContent = "Erneut anmelden";
    accountButton.addEventListener("click", () => location.assign(platform.auth.loginUrl()));
    sessionStatus.textContent = "Konto konnte nicht geprüft werden.";
  }
}

void initialize();
