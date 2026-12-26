import path from "node:path";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { app, dialog, Menu, net, protocol, session, shell } from "electron";
import electronLog from "electron-log/main";
import dayjs from "dayjs";
import { initializeEngineInfoManager } from "./manager/engineInfoManager";
import { initializeEngineProcessManager } from "./manager/engineProcessManager";
import { initializeVvppManager, isVvppFile } from "./manager/vvppManager";
import {
  getMainWindowManager,
  initializeMainWindowManager,
} from "./manager/windowManager/main";
import { installEngineFromCli } from "./cliInstaller";
import {
  createNsisProgressWriter,
  serializeEngineInfos,
  writeNsisIni,
} from "./nsisInstaller";
import { resolveLaunchMode, type LaunchMode } from "./cliArgs";
import configMigration014 from "./configMigration014";
import { initializeRuntimeInfoManager } from "./manager/RuntimeInfoManager";
import { getConfigManager } from "./electronConfig";
import { getEngineAndVvppController } from "./engineAndVvppController";
import {
  getAppStateController,
  initializeAppStateController,
} from "./appStateController";
import { initializeWelcomeWindowManager } from "./manager/windowManager/welcome";
import { initializeIpcMainHandleManager } from "./manager/ipcMainHandleManager";
import { initializeWelcomeIpcMainHandleManager } from "./manager/welcomeIpcMainHandleManager";
import { assertNonNullable, ExhaustiveError } from "@/type/utility";
import type { EngineInfo } from "@/type/preload";
import { isDevelopment, isMac, isTest } from "@/helpers/platform";
import { createLogger } from "@/helpers/log";

type SingleInstanceLockData = {
  filePath: string | undefined;
  engineInstall?: boolean;
};

const log = createLogger("main");
const mode = resolveLaunchMode();

switch (mode.type) {
  case "start":
    startEditor(mode);
    break;
  case "install-engine":
  case "nsis-install-engine":
  case "nsis-fetch-engine-infos":
    void runCli(mode).catch(exitWithError);
    break;
  default:
    throw new ExhaustiveError(mode);
}

function exitWithError(error: unknown) {
  log.error(error);
  app.exit(1);
}

async function runCli(mode: Exclude<LaunchMode, { type: "start" }>) {
  process.on("uncaughtException", exitWithError);
  process.on("unhandledRejection", exitWithError);
  app.on("before-quit", () => app.exit(1));

  initializeCommon();
  if (
    !requestSingleInstanceLock({ filePath: undefined, engineInstall: true })
  ) {
    app.exit(1);
    return;
  }
  // 最新情報の取得とダウンロードには Electron の準備が必要。
  await app.whenReady();
  await getConfigManager().initialize();
  const controller = getEngineAndVvppController();
  const engineIds = controller.getDownloadableDefaultEnginePackageIds();
  if (engineIds.length !== 1) {
    throw new Error("Expected exactly one engine to be available");
  }
  const [engineId] = engineIds;
  switch (mode.type) {
    case "install-engine": {
      await installEngineFromCli({ engineId, target: mode.target });
      break;
    }
    case "nsis-install-engine":
      await installEngineFromCli({
        engineId,
        target: mode.target,
        onProgress: createNsisProgressWriter(mode.nsisStatusPath),
      });
      break;
    case "nsis-fetch-engine-infos": {
      if (controller.needsDefaultEngineInstall()) {
        const { availableRuntimeTargets } =
          await controller.fetchEnginePackageLatestInfo(engineId);
        const ini = serializeEngineInfos({
          type: "available",
          availableRuntimeTargets,
        });
        writeNsisIni(mode.nsisListPath, ini);
      } else {
        const ini = serializeEngineInfos({ type: "installed" });
        writeNsisIni(mode.nsisListPath, ini);
      }
      break;
    }
    default:
      throw new ExhaustiveError(mode);
  }
  app.exit(0);
}

function requestSingleInstanceLock(data: SingleInstanceLockData) {
  if (isDevelopment || isTest || app.requestSingleInstanceLock(data))
    return true;
  log.info("VOICEVOX already running. Cancelling launch.");
  return false;
}

function initializeCommon() {
  if (isMac) {
    // NOTE: macOSではコマンドラインスイッチで無効化しないと実際に使用していなくても位置情報サービスに表示される
    app.commandLine.appendSwitch("disable-geolocation");
  }

  let suffix = "";
  if (isTest) {
    suffix = "-test";
  } else if (isDevelopment) {
    suffix = "-dev";
  }
  const appName = import.meta.env.VITE_APP_NAME + suffix;
  console.log(`Environment: ${import.meta.env.MODE}, appData: ${appName}`);

  // バージョン0.14より前の設定ファイルの保存場所
  const beforeUserDataDir = app.getPath("userData"); // マイグレーション用

  // app.getPath("userData")を呼ぶとディレクトリが作成されてしまうため空なら削除する。
  let errorForRemoveBeforeUserDataDir: Error | undefined;
  try {
    fs.rmdirSync(beforeUserDataDir, { recursive: false });
  } catch (e) {
    const err = e as NodeJS.ErrnoException;
    if (err?.code !== "ENOTEMPTY") {
      // electron-logを初期化してからエラーを出力する
      errorForRemoveBeforeUserDataDir = err;
    }
  }

  // appnameをvoicevoxとしてsetする
  app.setName(appName);

  // Electronの設定ファイルの保存場所を変更
  const fixedUserDataDir = path.join(app.getPath("appData"), appName);
  if (!fs.existsSync(fixedUserDataDir)) {
    fs.mkdirSync(fixedUserDataDir);
  }
  app.setPath("userData", fixedUserDataDir);

  electronLog.initialize({ preload: false });
  // silly以上のログをコンソールに出力
  electronLog.transports.console.format = "[{h}:{i}:{s}.{ms}] [{level}] {text}";
  electronLog.transports.console.level = "silly";

  // warn以上のログをファイルに出力
  const prefix = dayjs().format("YYYYMMDD_HHmmss");
  electronLog.transports.file.format = "[{h}:{i}:{s}.{ms}] [{level}] {text}";
  electronLog.transports.file.level = "warn";
  electronLog.transports.file.fileName = `${prefix}_error.log`;

  if (errorForRemoveBeforeUserDataDir != undefined) {
    log.error(errorForRemoveBeforeUserDataDir);
  }

  // 開発版のimport.meta.dirnameはdist_electronを指す。
  const appDirPath = isDevelopment
    ? path.join(import.meta.dirname, "..")
    : path.dirname(app.getPath("exe"));
  const staticDir = isDevelopment
    ? path.join(appDirPath, "public")
    : import.meta.dirname;
  // 製品版はカレントディレクトリを.exeのパスにする
  // TODO: ディレクトリを移動しないようにしたい
  if (!isDevelopment) process.chdir(appDirPath);

  const vvppEngineDir = path.join(fixedUserDataDir, "vvpp-engines");
  if (!fs.existsSync(vvppEngineDir)) fs.mkdirSync(vvppEngineDir);
  initializeEngineInfoManager({ defaultEngineDir: appDirPath, vvppEngineDir });
  initializeVvppManager({ vvppEngineDir, tmpDir: app.getPath("temp") });
  if (!isDevelopment) {
    configMigration014({ fixedUserDataDir, beforeUserDataDir });
  }
  return { appDirPath, staticDir };
}

function startEditor(argv: Extract<LaunchMode, { type: "start" }>) {
  process.on("uncaughtException", (error) => {
    log.error(error);

    if (isDevelopment) {
      app.exit(1);
    } else {
      const { message, name } = error;
      let detailedMessage = "";
      detailedMessage += `メインプロセスで原因不明のエラーが発生しました。\n`;
      detailedMessage += `エラー名: ${name}\n`;
      detailedMessage += `メッセージ: ${message}\n`;
      if (error.stack) {
        detailedMessage += `スタックトレース: \n${error.stack}`;
      }

      dialog.showErrorBox("エラー", detailedMessage);
    }
  });
  process.on("unhandledRejection", (reason) => {
    log.error(reason);
  });

  if (isDevelopment && !isTest) {
    app.commandLine.appendSwitch("remote-debugging-port", "9222");
  }
  const { appDirPath, staticDir } = initializeCommon();

  protocol.registerSchemesAsPrivileged([
    {
      scheme: "app",
      privileges: { secure: true, standard: true, stream: true },
    },
  ]);

  // ソフトウェア起動時はプロトコルを app にする
  void app.whenReady().then(() => {
    protocol.handle("app", (request) => {
      // 読み取り先のファイルがインストールディレクトリ内であることを確認する
      // ref: https://www.electronjs.org/ja/docs/latest/api/protocol#protocolhandlescheme-handler
      const { pathname } = new URL(request.url);
      const pathToServe = path.join(import.meta.dirname, pathname);
      const relativePath = path.relative(import.meta.dirname, pathToServe);
      const isUnsafe =
        path.isAbsolute(relativePath) ||
        relativePath.startsWith("..") ||
        relativePath === "";
      if (isUnsafe) {
        log.error(`Bad Request URL: ${request.url}`);
        return new Response("bad", {
          status: 400,
          headers: { "content-type": "text/html" },
        });
      }
      return net.fetch(pathToFileURL(pathToServe).toString());
    });
  });

  // 信頼できるオリジン（開発サーバーまたは app プロトコル）からのセッション権限リクエストのみ許可し、それ以外は拒否
  void app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler(
      (webContents, permission, callback, { requestingUrl }) => {
        const parsedUrl = new URL(webContents.getURL());
        const parsedRequestingUrl = new URL(requestingUrl);
        let isAllowedResource: boolean;
        if (isDevelopment) {
          assertNonNullable(import.meta.env.VITE_DEV_SERVER_URL);
          const { origin } = new URL(import.meta.env.VITE_DEV_SERVER_URL);
          isAllowedResource =
            parsedUrl.origin === origin &&
            parsedRequestingUrl.origin === origin;
        } else {
          isAllowedResource =
            parsedUrl.protocol === "app:" &&
            parsedRequestingUrl.protocol === "app:";
        }
        if (!isAllowedResource) {
          return callback(false);
        }
        let isAllowedPermission = true;
        switch (permission) {
          case "geolocation":
          case "geolocation-approximate":
            // NOTE: macOSは`disable-geolocation`コマンドラインスイッチでも無効化している
            log.error("Geolocation APIは無効です。");
            isAllowedPermission = false;
            break;
        }
        return callback(isAllowedPermission);
      },
    );
  });

  // CSPヘッダの設定
  void app.whenReady().then(() => {
    let urls: string[];
    if (isDevelopment) {
      assertNonNullable(import.meta.env.VITE_DEV_SERVER_URL);
      const { protocol, hostname } = new URL(
        import.meta.env.VITE_DEV_SERVER_URL,
      );
      urls = [`${protocol}//${hostname}/*`];
    } else {
      urls = ["app://./*"];
    }
    const cspHeaderValue =
      "script-src 'self' 'wasm-unsafe-eval' https://*.googletagmanager.com";
    session.defaultSession.webRequest.onHeadersReceived(
      { urls },
      (details, callback) => {
        callback({
          responseHeaders: {
            ...details.responseHeaders,
            "Content-Security-Policy": [cspHeaderValue],
          },
        });
      },
    );
  });

  const onEngineProcessError = (engineInfo: EngineInfo, error: Error) => {
    const engineId = engineInfo.uuid;
    log.error(`ENGINE ${engineId} ERROR:`, error);

    // winが作られる前にエラーが発生した場合はwinへの通知を諦める
    // FIXME: winが作られた後にエンジンを起動させる
    const mainWindowManager = getMainWindowManager();
    const win = mainWindowManager.win;
    if (win != undefined) {
      mainWindowManager.ipc.DETECTED_ENGINE_ERROR({ engineId });
    } else {
      log.error(`onEngineProcessError: win is undefined`);
    }

    dialog.showErrorBox("音声合成エンジンエラー", error.message);
  };

  initializeRuntimeInfoManager({
    runtimeInfoPath: path.join(app.getPath("userData"), "runtime-info.json"),
    appVersion: app.getVersion(),
  });
  initializeEngineProcessManager({ onEngineProcessError });
  initializeAppStateController();

  initializeIpcMainHandleManager({
    staticDirPath: staticDir,
    appDirPath,
    initialFilePathGetter: () => argv.path,
  });
  initializeWelcomeIpcMainHandleManager();

  initializeMainWindowManager({
    isDevelopment,
    isTest,
    staticDir: staticDir,
  });
  initializeWelcomeWindowManager({
    isDevelopment,
    isTest,
    staticDir: staticDir,
  });

  const configManager = getConfigManager();
  const engineAndVvppController = getEngineAndVvppController();

  /**
   * マルチエンジン機能が有効だった場合はtrueを返す。
   * 無効だった場合はダイアログを表示してfalseを返す。
   */
  function checkMultiEngineEnabled(): boolean {
    const enabled = configManager.get("enableMultiEngine");
    if (!enabled) {
      getMainWindowManager().showMessageBoxSync({
        type: "info",
        title: "マルチエンジン機能が無効です",
        message: `マルチエンジン機能が無効です。vvppファイルを使用するには設定からマルチエンジン機能を有効にしてください。`,
        buttons: ["OK"],
        noLink: true,
      });
    }
    return enabled;
  }

  const menuTemplateForMac: Electron.MenuItemConstructorOptions[] = [
    {
      label: "VOICEVOX",
      submenu: [{ role: "quit" }],
    },
    {
      label: "Edit",
      submenu: [
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" },
      ],
    },
  ];

  // For macOS, set the native menu to enable shortcut keys such as 'Cmd + V'.
  if (isMac) {
    Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplateForMac));
  } else {
    if (!isDevelopment) {
      Menu.setApplicationMenu(null);
    }
  }

  // app callback
  app.on("web-contents-created", (_e, contents) => {
    // リンククリック時はブラウザを開く
    contents.setWindowOpenHandler(({ url }) => {
      const { protocol } = new URL(url);
      if (protocol.match(/^https?:/)) {
        void shell.openExternal(url);
      } else {
        log.error(`許可されないリンクです。url: ${url}`);
      }
      return { action: "deny" };
    });

    // ナビゲーションを無効化
    contents.on("will-navigate", (event) => {
      // preloadスクリプト変更時のホットリロードを許容する
      if (contents.getURL() !== event.url) {
        log.error(`ナビゲーションは無効化されています。url: ${event.url}`);
        event.preventDefault();
      }
    });
  });

  // Called before window closing
  app.on("before-quit", (event) => {
    getAppStateController().onQuitRequest({
      preventQuit: () => event.preventDefault(),
    });
  });

  app.once("will-finish-launching", () => {
    // macOS only
    app.once("open-file", (event, filePath) => {
      event.preventDefault();
      argv.path = filePath;
    });
  });

  void app.whenReady().then(async () => {
    await configManager.initialize().catch(async (e) => {
      log.error(e);

      const appExit = async () => {
        await configManager?.ensureSaved();
        app.exit(1);
      };
      const openConfigFolderAndExit = async () => {
        await shell.openPath(app.getPath("userData"));
        // 直後にexitするとフォルダが開かないため
        await new Promise((resolve) => {
          setTimeout(resolve, 500);
        });
        await appExit();
      };
      const resetConfig = async () => {
        configManager.reset();
        await configManager.ensureSaved();
      };

      // 実利用時はconfigファイル削除で解決する可能性があることを案内して終了
      if (!isDevelopment) {
        await dialog
          .showMessageBox({
            type: "error",
            title: "設定ファイルの読み込みエラー",
            message: `設定ファイルの読み込みに失敗しました。${app.getPath(
              "userData",
            )} にある config.json の名前を変えることで解決することがあります（ただし設定がすべてリセットされます）。設定ファイルがあるフォルダを開きますか？`,
            buttons: ["いいえ", "はい"],
            noLink: true,
            cancelId: 0,
          })
          .then(async ({ response }) => {
            switch (response) {
              case 0:
                await appExit();
                break;
              case 1:
                await openConfigFolderAndExit();
                break;
              default:
                throw new Error(`Unknown response: ${response}`);
            }
          });
      }

      // 開発時はconfigをリセットして起動を続行するかも問う
      else {
        await dialog
          .showMessageBox({
            type: "error",
            title: "設定ファイルの読み込みエラー（開発者向け案内）",
            message: `設定ファイルの読み込みに失敗しました。設定ファイルの名前を変更するか、設定をリセットしてください。`,
            buttons: [
              "何もせず終了",
              "設定ファイルのフォルダを開いて終了",
              "設定をリセットして続行",
            ],
            noLink: true,
            cancelId: 0,
          })
          .then(async ({ response }) => {
            switch (response) {
              case 0:
                await appExit();
                break;
              case 1:
                await openConfigFolderAndExit();
                break;
              case 2:
                await resetConfig();
                break;
              default:
                throw new Error(`Unknown response: ${response}`);
            }
          });
      }
    });

    // 多重起動防止
    // TODO: readyを待たずにもっと早く実行すべき
    if (!requestSingleInstanceLock({ filePath: argv.path })) {
      log.info(`File path sent: ${argv.path}`);
      getAppStateController().shutdown();
      return;
    }

    if (argv.path) {
      log.info(`Initial file path provided: ${argv.path}`);
      if (isVvppFile(argv.path)) {
        log.info(`vvpp file install: ${argv.path}`);
        // FIXME: GUI側に合流させる
        if (checkMultiEngineEnabled()) {
          await engineAndVvppController.installVvppEngineWithWarning({
            vvppPath: argv.path,
            asDefaultVvppEngine: false,
            reloadNeeded: false,
          });
        }
      }
    }

    await getAppStateController().startup();
  });

  // 他のプロセスが起動したとき、`requestSingleInstanceLock`経由で`rawData`が送信される。
  app.on("second-instance", async (_event, _argv, _workDir, rawData) => {
    const data = rawData as SingleInstanceLockData;
    if (data.engineInstall) return;
    const mainWindowManager = getMainWindowManager();
    const win = mainWindowManager.win;
    if (win == undefined) {
      // TODO: 起動シーケンス中の場合はWindowが作られるまで待つ
      log.warn("A 'second-instance' event was emitted but there is no window.");
      return;
    }
    if (!data.filePath) {
      log.info("No file path sent");
    } else if (isVvppFile(data.filePath)) {
      log.info("Second instance launched with vvpp file");
      // FIXME: GUI側に合流させる
      if (checkMultiEngineEnabled()) {
        await engineAndVvppController.installVvppEngineWithWarning({
          vvppPath: data.filePath,
          asDefaultVvppEngine: false,
          reloadNeeded: true,
          reloadCallback: () => {
            mainWindowManager.ipc.CHECK_EDITED_AND_NOT_SAVE({
              nextAction: "reload",
            });
          },
        });
      }
    } else if (data.filePath.endsWith(".vvproj")) {
      log.info("Second instance launched with vvproj file");
      mainWindowManager.ipc.LOAD_PROJECT_FILE({
        filePath: data.filePath,
      });
    }
    mainWindowManager.restoreAndFocus();
  });
}

if (isDevelopment) {
  if (process.platform === "win32") {
    process.on("message", (data) => {
      if (data === "graceful-exit") {
        log.info("Received graceful-exit");
        app.quit();
      }
    });
  } else {
    process.on("SIGTERM", () => {
      app.quit();
    });
  }
}
