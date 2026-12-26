import { app } from "electron";
import { getEngineAndVvppController } from "./engineAndVvppController";
import type { RuntimeTarget } from "@/domain/defaultEngine/latestDefaultEngine";
import type { EngineId } from "@/type/preload";

type InstallProgress = {
  engineId: EngineId;
  type: "download" | "install";
  progress: number;
};

function writeCliProgress({ engineId, type, progress }: InstallProgress) {
  process.stdout.write(
    `Engine ${engineId} ${type} progress: ${progress.toFixed(2)}%\n`,
  );
}

/** ダウンロード可能なデフォルトエンジンが1つだけであることを確認してインストールする。 */
export async function installEngineFromCli({
  target,
}: {
  target: RuntimeTarget;
}) {
  const controller = getEngineAndVvppController();
  const engineIds = controller.getDownloadableDefaultEnginePackageIds();
  if (engineIds.length !== 1) {
    throw new Error("Expected exactly one engine to be available");
  }
  const [engineId] = engineIds;
  let lastProgress: InstallProgress | undefined;
  let lastLogTime = 0;
  // 最新情報の取得とダウンロードにElectronのnet.fetchを使う。
  await app.whenReady();
  await controller.downloadAndInstallVvppEngine(
    app.getPath("downloads"),
    engineId,
    target,
    {
      onProgress: ({ type, progress }) => {
        const now = Date.now();
        if (lastProgress?.type === type) {
          if (lastProgress.progress === 100) return;
          if (progress !== 100 && now - lastLogTime < 1000) return;
        }
        lastLogTime = now;
        lastProgress = { engineId, type, progress };
        writeCliProgress(lastProgress);
      },
    },
  );

  process.stdout.write(`Engine ${engineId} installed successfully\n`);
}
