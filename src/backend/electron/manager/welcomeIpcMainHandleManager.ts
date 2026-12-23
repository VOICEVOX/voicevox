import { app, BrowserWindow } from "electron";
import { getEngineAndVvppController } from "../engineAndVvppController";
import { getConfigManager } from "../electronConfig";
import { type IpcMainHandle, registerIpcMainHandle } from "../ipc";
import { getAppStateController } from "../appStateController";
import { getWelcomeWindowManager } from "./windowManager/welcome";
import type {
  WelcomeIpcIHData,
  WelcomeIpcSOData,
} from "@/welcome/backend/ipcType";
import { createLogger } from "@/helpers/log";
import { assertNonNullable } from "@/type/utility";

const log = createLogger("WelcomeIpcMainHandle");

type InstallProgress =
  WelcomeIpcSOData["UPDATE_ENGINE_INSTALL_PROGRESS"]["args"][0];

function writeCliProgress({ engineId, type, progress }: InstallProgress) {
  process.stdout.write(
    `Engine ${engineId} ${type} progress: ${progress.toFixed(2)}%\n`,
  );
}

class WelcomeIpcMainHandleManager {
  constructor(private installTarget?: string) {}
  private getHandle(): IpcMainHandle<WelcomeIpcIHData> {
    const appStateController = getAppStateController();
    const engineAndVvppController = getEngineAndVvppController();
    const configManager = getConfigManager();

    return {
      GET_STARTUP_OPTIONS: () => ({ target: this.installTarget }),
      FINISH_AUTO_INSTALL: (_, result) => {
        appStateController.shutdown(result.ok ? 0 : 1);
      },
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
        const confirmation = windowManager.showMessageBoxSync({
          type: "warning",
          title: "エンジン追加の確認",
          message:
            "この操作はコンピュータに損害を与える可能性があります。エンジンの配布元が信頼できない場合は追加しないでください。",
          buttons: ["追加", "キャンセル"],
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
        let lastCliProgress: InstallProgress | undefined;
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
              const now = Date.now();
              if (
                this.installTarget != undefined &&
                (lastCliProgress?.type !== type ||
                  (lastCliProgress.progress !== 100 &&
                    (progress === 100 || now - lastLogTime >= 1000)))
              ) {
                lastLogTime = now;
                lastCliProgress = { engineId: obj.engineId, type, progress };
                writeCliProgress(lastCliProgress);
              }
              if (now - lastUpdateTime > 100) {
                lastUpdateTime = now;
                welcomeWindowManager.ipc.UPDATE_ENGINE_INSTALL_PROGRESS({
                  engineId: obj.engineId,
                  progress,
                  type,
                });
              } else if (
                this.installTarget == undefined &&
                now - lastLogTime > 1000
              ) {
                lastLogTime = now;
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
        const welcomeWindowManager = getWelcomeWindowManager();
        welcomeWindowManager.close();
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

export function initializeWelcomeIpcMainHandleManager(installTarget?: string) {
  manager = new WelcomeIpcMainHandleManager(installTarget);
}

export function getWelcomeIpcMainHandleManager(): WelcomeIpcMainHandleManager {
  if (manager == undefined) {
    throw new Error("WelcomeIpcMainHandleManager is not initialized");
  }
  return manager;
}
