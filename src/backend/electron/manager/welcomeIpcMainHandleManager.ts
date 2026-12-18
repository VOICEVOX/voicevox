import { app, BrowserWindow } from "electron";
import { getEngineAndVvppController } from "../engineAndVvppController";
import { getConfigManager } from "../electronConfig";
import { type IpcMainHandle, registerIpcMainHandle } from "../ipc";
import { getAppStateController } from "../appStateController";
import { getWelcomeWindowManager } from "./windowManager/welcome";
import type { WelcomeIpcIHData } from "@/welcome/backend/ipcType";
import { createLogger } from "@/helpers/log";
import { assertNonNullable } from "@/type/utility";
import { buildVvppEngineInstallConfirmation } from "@/domain/vvppEngineInstall";

const log = createLogger("WelcomeIpcMainHandle");

class WelcomeIpcMainHandleManager {
  private getHandle(): IpcMainHandle<WelcomeIpcIHData> {
    const appStateController = getAppStateController();
    const engineAndVvppController = getEngineAndVvppController();
    const configManager = getConfigManager();

    return {
      INSTALL_ENGINE_FROM_LOCAL_VVPP: async (_, { engineId }) => {
        const windowManager = getWelcomeWindowManager();
        const selection = await windowManager.showOpenDialog({
          title: "VVPPファイルを選択",
          filters: [{ name: "VVPP", extensions: ["vvpp", "vvppp"] }],
          properties: ["openFile"],
        });
        if (selection.canceled) return false;
        const [vvppPath] = selection.filePaths;

        // installVvppEngineWithWarningではメインウィンドウを前提としてインストールのダイアログを出すが、
        // ここでメインウィンドウは使えないので、警告ダイアログの処理をここで行う。
        // TODO: getWindowManagerを抽象化して、installVvppEngineWithWarningの中でwindowManager.showMessageBoxを呼べるようにする
        // ウェルカム画面自体をなくすことでも解決できる
        const installType =
          await engineAndVvppController.checkVvppEngineInstallType(vvppPath);
        const confirmationMessage =
          buildVvppEngineInstallConfirmation(installType);
        const confirmation = windowManager.showMessageBoxSync({
          type: "warning",
          title: confirmationMessage.title,
          message: confirmationMessage.message,
          buttons: [confirmationMessage.buttonLabel, "キャンセル"],
          noLink: true,
          cancelId: 1,
          defaultId: 1,
        });
        if (confirmation !== 0) return false;

        await engineAndVvppController.installVvppEngine({
          vvppPath,
          asDefaultVvppEngine: true,
          expectedEngineId: engineId,
          immediate: true,
          callbacks: {
            onProgress: ({ progress }) => {
              windowManager.ipc.UPDATE_ENGINE_INSTALL_PROGRESS({
                engineId,
                type: "install",
                progress,
              });
            },
          },
        });
        return true;
      },
      DOWNLOAD_AND_INSTALL_ENGINE: async (_, obj) => {
        const welcomeWindowManager = getWelcomeWindowManager();
        const status =
          await engineAndVvppController.fetchEnginePackageLatestInfo(
            obj.engineId,
          );

        // ダウンロードしてインストールする
        let lastUpdateTime = 0;
        let lastLogTime = 0;
        const targetPackageInfo = status.availableRuntimeTargets.find(
          (targetInfo) => targetInfo.target === obj.target,
        );
        assertNonNullable(
          targetPackageInfo,
          `Runtime target not found for engineId: ${obj.engineId}, target: ${obj.target}`,
        );

        await engineAndVvppController.downloadAndInstallVvppEngine(
          app.getPath("downloads"),
          targetPackageInfo.packageInfo,
          {
            onProgress: ({ type, progress }) => {
              if (Date.now() - lastUpdateTime > 100) {
                lastUpdateTime = Date.now();
                welcomeWindowManager.ipc.UPDATE_ENGINE_INSTALL_PROGRESS({
                  engineId: obj.engineId,
                  progress,
                  type,
                });
              } else if (Date.now() - lastLogTime > 1000) {
                lastLogTime = Date.now();
                log.info(
                  `Engine ${obj.engineId} ${type} progress: ${progress.toFixed(2)}%`,
                );
              }
            },
          },
        );
      },
      GET_DOWNLOADABLE_DEFAULT_ENGINE_PACKAGE_IDS: () => {
        return engineAndVvppController.getDownloadableDefaultEnginePackageIds();
      },
      GET_ENGINE_PACKAGE_EMBEDDED_INFO: (_, obj) => {
        return engineAndVvppController.getEnginePackageEmbeddedInfo(
          obj.engineId,
        );
      },
      GET_ENGINE_PACKAGE_CURRENT_INFO: (_, obj) => {
        return engineAndVvppController.getEnginePackageCurrentInfo(
          obj.engineId,
        );
      },
      GET_ENGINE_PACKAGE_LATEST_INFO: async (_, obj) => {
        return engineAndVvppController.fetchEnginePackageLatestInfo(
          obj.engineId,
        );
      },
      GET_CURRENT_THEME: async () => {
        return configManager.get("currentTheme");
      },
      ON_DISPLAY_READY: () => {
        getWelcomeWindowManager().show();
      },
      SWITCH_TO_MAIN_WINDOW: async () => {
        await appStateController.switchToMainWindow();
      },
      MINIMIZE_WINDOW: () => {
        const welcomeWindowManager = getWelcomeWindowManager();
        welcomeWindowManager.minimize();
      },
      TOGGLE_MAXIMIZE_WINDOW: () => {
        const welcomeWindowManager = getWelcomeWindowManager();
        welcomeWindowManager.toggleMaximizeWindow();
      },
      CLOSE_WINDOW: () => {
        appStateController.shutdown();
      },
      IS_MAXIMIZED_WINDOW: () => {
        const welcomeWindowManager = getWelcomeWindowManager();
        return welcomeWindowManager.isMaximized();
      },
    };
  }

  attachTo(win: BrowserWindow) {
    registerIpcMainHandle<WelcomeIpcIHData>(win, this.getHandle());
  }
}

let manager: WelcomeIpcMainHandleManager | undefined;

export function initializeWelcomeIpcMainHandleManager() {
  manager = new WelcomeIpcMainHandleManager();
}

export function getWelcomeIpcMainHandleManager(): WelcomeIpcMainHandleManager {
  if (manager == undefined) {
    throw new Error("WelcomeIpcMainHandleManager is not initialized");
  }
  return manager;
}
