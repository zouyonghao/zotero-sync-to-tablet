import { config } from "../package.json";
import { SyncToTablet } from "./modules/syncToTablet";
import { initLocale } from "./utils/locale";
import { createZToolkit } from "./utils/ztoolkit";

async function onStartup() {
  await Promise.all([
    Zotero.initializationPromise,
    Zotero.unlockPromise,
    Zotero.uiReadyPromise,
  ]);

  initLocale();

  SyncToTablet.registerPrefs();

  await Promise.all(
    Zotero.getMainWindows().map((win) => onMainWindowLoad(win)),
  );
}

async function onMainWindowLoad(win: Window): Promise<void> {
  // Create ztoolkit for every window
  addon.data.ztoolkit = createZToolkit();

  SyncToTablet.registerSendToTablet();
  SyncToTablet.registerRetrieveFromTablet();

  await Zotero.Promise.delay(1000);
}

async function onLibraryViewLoad({
  window,
  libraryView,
}: {
  window: Window;
  libraryView: any;
}): Promise<void> {
  if (!libraryView?.loaded) {
    return;
  }
  SyncToTablet.registerSendToTablet();
  SyncToTablet.registerRetrieveFromTablet();
}

function onLibraryViewUnload(): void {}

async function onMainWindowUnload(win: Window): Promise<void> {
  ztoolkit.unregisterAll();
  addon.data.dialog?.window?.close();
}

function onShutdown(): void {
  ztoolkit.unregisterAll();
  addon.data.dialog?.window?.close();
  // Remove addon object
  addon.data.alive = false;
  delete (Zotero as unknown as Record<string, unknown>)[config.addonInstance];
}

// Add your hooks here. For element click, etc.
// Keep in mind hooks only do dispatch. Don't add code that does real jobs in hooks.
// Otherwise the code would be hard to read and maintain.

export default {
  onStartup,
  onShutdown,
  onMainWindowLoad,
  onMainWindowUnload,
  onLibraryViewLoad,
  onLibraryViewUnload,
};
