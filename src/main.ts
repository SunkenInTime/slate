import { getCurrentWindow } from "@tauri-apps/api/window";

const STORAGE_NOTE = "slate:note";
const STORAGE_PIN = "slate:always-on-top";

window.addEventListener("DOMContentLoaded", async () => {
  const textarea = document.querySelector<HTMLTextAreaElement>("#note");
  const pinButton = document.querySelector<HTMLButtonElement>("#always-on-top");
  const closeButton = document.querySelector<HTMLButtonElement>("#close-app");
  const appContainer = document.querySelector<HTMLElement>(".app");

  if (!textarea || !pinButton || !closeButton || !appContainer) {
    return;
  }

  const currentWindow = getCurrentWindow();
  const storedNote = localStorage.getItem(STORAGE_NOTE);
  const storedPin = localStorage.getItem(STORAGE_PIN);

  if (storedNote !== null) {
    textarea.value = storedNote;
  }

  const initialPinned = storedPin ? storedPin === "true" : true;
  await currentWindow.setAlwaysOnTop(initialPinned);
  pinButton.setAttribute("aria-pressed", String(initialPinned));

  let saveTimer: number | undefined;
  const scheduleSave = () => {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      localStorage.setItem(STORAGE_NOTE, textarea.value);
    }, 200);
  };

  textarea.addEventListener("input", () => {
    scheduleSave();
  });

  pinButton.addEventListener("click", async () => {
    const current = await currentWindow.isAlwaysOnTop();
    const next = !current;
    await currentWindow.setAlwaysOnTop(next);
    localStorage.setItem(STORAGE_PIN, String(next));
    pinButton.setAttribute("aria-pressed", String(next));
  });

  closeButton.addEventListener("click", async () => {
    await currentWindow.close();
  });

  appContainer.addEventListener("pointerdown", async (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) {
      return;
    }

    if (target.closest("#note")) {
      return;
    }

    if (target.closest("button")) {
      return;
    }

    if (event.button !== 0) {
      return;
    }

    await currentWindow.startDragging();
  });
});
