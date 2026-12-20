import type {
  EnginePackageEmbeddedInfo,
  EnginePackageCurrentInfo,
  EnginePackageLatestInfo,
} from "@/domain/enginePackage";
import type { EngineId } from "@/type/preload";
import type { RuntimeTarget } from "@/domain/defaultEngine/latestDefaultEngine";
import type { Result } from "@/type/result";

export interface WelcomeSandbox {
  getStartupOptions(): Promise<{ target: RuntimeTarget | undefined }>;
  finishAutoInstall(result: Result<void>): Promise<void>;
  installEngineFromLocalVvpp(engineId: EngineId): Promise<boolean>;
  downloadAndInstallEngine(obj: {
    engineId: EngineId;
    target: RuntimeTarget;
  }): Promise<void>;
  getDownloadableDefaultEnginePackageIds(): Promise<EngineId[]>;
  getEnginePackageEmbeddedInfo(
    engineId: EngineId,
  ): Promise<EnginePackageEmbeddedInfo>;
  getEnginePackageCurrentInfo(
    engineId: EngineId,
  ): Promise<EnginePackageCurrentInfo>;
  getEnginePackageLatestInfo(
    engineId: EngineId,
  ): Promise<EnginePackageLatestInfo>;
  launchMainWindow(): Promise<void>;
  getCurrentTheme(): Promise<string>;
  displayReady(): Promise<void>;
  registerIpcHandler(listeners: {
    updateEngineInstallProgress?: (obj: {
      engineId: EngineId;
      progress: number;
      type: "download" | "install";
    }) => void;
    detectMaximized?: () => void;
    detectUnmaximized?: () => void;
    detectEnterFullscreen?: () => void;
    detectLeaveFullscreen?: () => void;
  }): void;
  isMaximizedWindow(): Promise<boolean>;
  minimizeWindow(): Promise<void>;
  toggleMaximizeWindow(): Promise<void>;
  closeWindow(): Promise<void>;
  logError(...params: unknown[]): void;
  logWarn(...params: unknown[]): void;
  logInfo(...params: unknown[]): void;
}

export const welcomeSandboxKey = "welcomeBackend";
