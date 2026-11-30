import { computed, inject, provide, ref } from "vue";
import type { InjectionKey } from "vue";
import type {
  EnginePackageEmbeddedInfo,
  EnginePackageCurrentInfo,
  EnginePackageLatestInfo,
} from "@/domain/enginePackage";
import type { RuntimeTarget } from "@/domain/defaultEngine/latestDefaultEngine";
import { setThemeToCss } from "@/domain/dom";
import { themes } from "@/domain/theme";
import { isWindows } from "@/helpers/platform";
import type { EngineId } from "@/type/preload";
import { assertNonNullable, UnreachableError } from "@/type/utility";
import { showErrorDialog } from "@/components/Dialog/Dialog";

type LatestInfoState =
  | { type: "loading" }
  | {
      type: "fetched";
      info: EnginePackageLatestInfo;
      selectedRuntimeTarget: RuntimeTarget;
    }
  | { type: "fetchError"; error: unknown };

type AllEngineState =
  | {
      type: "uninitialized";
    }
  | { type: "loading" }
  | {
      type: "loaded";
      engineIds: EngineId[];
      engineStates: Record<EngineId, EngineState>;
    };

type EngineProgressInfo =
  | {
      type: "idle";
    }
  | {
      progress: number;
      type: "download" | "install";
    };

type EngineState = {
  progress: EngineProgressInfo;
  embeddedInfo: EnginePackageEmbeddedInfo;
  currentInfo: EnginePackageCurrentInfo;
  latestInfo: LatestInfoState;
};

export type LaunchEditorState =
  { enabled: true } | { enabled: false; reason: string };

function createWelcomeStore() {
  const isInstallingLocalEngine = ref(false);
  const hasInstalledLocalEngine = ref(false);
  const allEngineState = ref<AllEngineState>({
    type: "uninitialized",
  });

  const isDownloadingEngine = computed(() => {
    const state = allEngineState.value;
    return (
      state.type === "loaded" &&
      state.engineIds.some(
        (engineId) => state.engineStates[engineId].progress.type !== "idle",
      )
    );
  });

  const launchEditorState = computed<LaunchEditorState>(() => {
    if (isInstallingLocalEngine.value || isDownloadingEngine.value) {
      return { enabled: false, reason: "エンジンをインストール中です。" };
    }
    if (hasInstalledLocalEngine.value) return { enabled: true };
    if (
      allEngineState.value.type === "uninitialized" ||
      allEngineState.value.type === "loading"
    ) {
      return { enabled: false, reason: "エンジンの情報を読み込み中です。" };
    }
    const allEngineStateLoaded = allEngineState.value;
    if (
      allEngineStateLoaded.engineIds.every((engineId) => {
        const currentInfo =
          allEngineStateLoaded.engineStates[engineId].currentInfo;
        return currentInfo.status === "notInstalled";
      })
    ) {
      return {
        enabled: false,
        reason: "エンジンがインストールされていません。",
      };
    }
    return { enabled: true };
  });

  const getDefaultRuntimeTarget = (
    engineId: EngineId,
    latestInfo: EnginePackageLatestInfo,
  ): RuntimeTarget => {
    const defaultRuntimeTargetInfo = latestInfo.availableRuntimeTargets.find(
      (targetInfo) => targetInfo.packageInfo.displayInfo.default,
    );
    assertNonNullable(
      defaultRuntimeTargetInfo,
      `Default runtime target not found: engineId=${engineId}`,
    );
    return defaultRuntimeTargetInfo.target;
  };

  const getSelectedRuntimeTarget = (engineId: EngineId): RuntimeTarget => {
    if (allEngineState.value.type !== "loaded") {
      throw new UnreachableError();
    }
    const engineState = allEngineState.value.engineStates[engineId];
    if (engineState.latestInfo.type !== "fetched") {
      throw new UnreachableError();
    }
    return engineState.latestInfo.selectedRuntimeTarget;
  };

  const setSelectedRuntimeTarget = (
    engineId: EngineId,
    target: RuntimeTarget,
  ) => {
    if (allEngineState.value.type !== "loaded") {
      throw new UnreachableError();
    }
    const engineState = allEngineState.value.engineStates[engineId];
    if (engineState.latestInfo.type !== "fetched") {
      throw new UnreachableError();
    }
    engineState.latestInfo.selectedRuntimeTarget = target;
  };

  const getEngineState = (engineId: EngineId) => {
    if (allEngineState.value.type !== "loaded") {
      throw new UnreachableError();
    }
    return allEngineState.value.engineStates[engineId];
  };

  const setEngineProgress = (
    engineId: EngineId,
    progressInfo: EngineProgressInfo,
  ) => {
    if (allEngineState.value.type !== "loaded") {
      throw new UnreachableError();
    }
    const engineState = allEngineState.value.engineStates[engineId];
    engineState.progress = progressInfo;
  };

  const fetchEngineInfos = async () => {
    allEngineState.value = { type: "loading" };

    const engineIds =
      await window.welcomeBackend.getDownloadableDefaultEnginePackageIds();
    const engineStates: Record<EngineId, EngineState> = {};
    await Promise.all(
      engineIds.map(async (engineId) => {
        const info =
          await window.welcomeBackend.getEnginePackageEmbeddedInfo(engineId);
        engineStates[engineId] = {
          progress: { type: "idle" },
          embeddedInfo: info,
          currentInfo: { status: "notInstalled" },
          latestInfo: { type: "loading" },
        };
      }),
    );
    allEngineState.value = {
      type: "loaded",
      engineIds,
      engineStates,
    };

    await Promise.all(
      engineIds.map(async (engineId) => {
        await fetchCurrentEngineInfo(engineId);
        await fetchEngineLatestInfo(engineId);
      }),
    );
  };

  const fetchCurrentEngineInfo = async (engineId: EngineId) => {
    if (allEngineState.value.type !== "loaded") {
      throw new UnreachableError();
    }
    const currentInfo =
      await window.welcomeBackend.getEnginePackageCurrentInfo(engineId);
    const engineState = allEngineState.value.engineStates[engineId];
    engineState.currentInfo = currentInfo;
  };

  const fetchEngineLatestInfo = async (engineId: EngineId) => {
    if (allEngineState.value.type !== "loaded") {
      throw new UnreachableError();
    }
    const engineState = allEngineState.value.engineStates[engineId];
    engineState.latestInfo = { type: "loading" };
    try {
      const info =
        await window.welcomeBackend.getEnginePackageLatestInfo(engineId);
      engineState.latestInfo = {
        type: "fetched",
        info,
        selectedRuntimeTarget: getDefaultRuntimeTarget(engineId, info),
      };
    } catch (error) {
      window.welcomeBackend.logWarn(
        `Engine package ${engineId} remote info fetch failed`,
        error,
      );
      engineState.latestInfo = {
        type: "fetchError",
        error,
      };
    }
  };

  const applyThemeFromConfig = async () => {
    const currentTheme = await window.welcomeBackend.getCurrentTheme();
    const theme = themes.find((value) => value.name === currentTheme);
    assertNonNullable(theme, `Theme not found: ${currentTheme}`);
    setThemeToCss(theme);
  };

  const downloadAndInstallEngine = async (
    engineId: EngineId,
  ): Promise<"succeeded" | "failed"> => {
    if (isInstallingLocalEngine.value) return "failed";
    const target = getSelectedRuntimeTarget(engineId);
    setEngineProgress(engineId, { type: "download", progress: 0 });
    try {
      window.welcomeBackend.logInfo(
        `Engine package ${engineId} installation started.`,
      );
      await window.welcomeBackend.downloadAndInstallEngine({
        engineId,
        target,
      });
      window.welcomeBackend.logInfo(
        `Engine package ${engineId} installation completed.`,
      );
    } catch (error) {
      window.welcomeBackend.logError(
        `Engine package ${engineId} installation failed`,
        error,
      );
      await showErrorDialog("エンジンのインストールに失敗しました", error);
      return "failed";
    } finally {
      setEngineProgress(engineId, { type: "idle" });
      void fetchCurrentEngineInfo(engineId);
    }

    return "succeeded";
  };

  const installEngineFromLocalVvpp = async (engineId: EngineId) => {
    if (isInstallingLocalEngine.value || isDownloadingEngine.value) return;
    isInstallingLocalEngine.value = true;
    try {
      if (await window.welcomeBackend.installEngineFromLocalVvpp(engineId)) {
        hasInstalledLocalEngine.value = true;
        if (allEngineState.value.type === "loaded") {
          await fetchCurrentEngineInfo(engineId);
        }
      }
    } catch (error) {
      window.welcomeBackend.logError("Local engine installation failed", error);
      await showErrorDialog("エンジンのインストールに失敗しました", error);
    } finally {
      setEngineProgress(engineId, { type: "idle" });
      isInstallingLocalEngine.value = false;
    }
  };

  const switchToMainWindow = () => {
    if (!launchEditorState.value.enabled) {
      throw new UnreachableError();
    }
    void window.welcomeBackend.launchMainWindow();
  };

  /**
   * 条件に合う場合にエンジンを自動インストールしてメインウィンドウを起動する。
   * 条件は、エンジン未インストールで、候補が１つで、最新情報が取得できていること。
   */
  const autoInstallEngineAndLaunchMainWindow = async () => {
    if (isInstallingLocalEngine.value || hasInstalledLocalEngine.value) return;
    if (allEngineState.value.type !== "loaded") {
      throw new UnreachableError();
    }

    // 既にエンジン導入済みな場合は何もしない
    const allEngineStateLoaded = allEngineState.value;
    if (
      allEngineStateLoaded.engineIds.some(
        (engineId) =>
          allEngineStateLoaded.engineStates[engineId].currentInfo.status ===
          "installed",
      )
    ) {
      return;
    }

    // 自動インストール候補が２つ以上ある場合は何もしない
    if (allEngineStateLoaded.engineIds.length > 1) {
      window.welcomeBackend.logWarn(
        "Multiple default engines found. Skipping automatic installation.",
      );
      return;
    }

    // 最新情報を取得できていない場合は何もしない
    if (allEngineStateLoaded.engineIds.length === 0) {
      throw new UnreachableError();
    }
    const [engineId] = allEngineStateLoaded.engineIds;
    const engineState = allEngineStateLoaded.engineStates[engineId];
    if (engineState.latestInfo.type !== "fetched") {
      window.welcomeBackend.logWarn(
        `Engine package ${engineId} latest info is unavailable. Skipping automatic installation.`,
      );
      return;
    }

    const result = await downloadAndInstallEngine(engineId);
    if (result === "succeeded") {
      await window.welcomeBackend.launchMainWindow();
    }
  };

  const startup = async () => {
    window.welcomeBackend.registerIpcHandler({
      updateEngineDownloadProgress: ({ engineId, progress, type }) => {
        setEngineProgress(engineId, { progress, type });
      },
    });
    void applyThemeFromConfig().then(() => {
      void window.welcomeBackend.displayReady();
    });

    await fetchEngineInfos();

    // Windows版インストーラーでインストール開始したあと、追加操作無しでエディターを起動するためのワークアラウンド
    if (isWindows) {
      await autoInstallEngineAndLaunchMainWindow();
    }
  };

  return {
    isInstallingLocalEngine,
    isDownloadingEngine,
    installEngineFromLocalVvpp,
    allEngineState,
    launchEditorState,
    setSelectedRuntimeTarget,
    getEngineState,
    fetchEngineLatestInfo,
    downloadAndInstallEngine,
    switchToMainWindow,
    startup,
  };
}

type WelcomeStore = ReturnType<typeof createWelcomeStore>;

const welcomeStoreKey: InjectionKey<WelcomeStore> = Symbol("welcomeStore");

export function provideWelcomeStore() {
  const store = createWelcomeStore();
  provide(welcomeStoreKey, store);
  return store;
}

export function useStore(): WelcomeStore {
  const store = inject(welcomeStoreKey);
  assertNonNullable(store, "WelcomeStore is not provided");
  return store;
}
