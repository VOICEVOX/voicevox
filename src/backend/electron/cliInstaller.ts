import { writeFileSync } from "node:fs";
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

export async function installEngineFromCli({
  target,
  ifMissing,
  nsisStatusPath,
}: {
  target: RuntimeTarget;
  ifMissing: boolean;
  nsisStatusPath?: string;
}) {
  const controller = getEngineAndVvppController();
  if (ifMissing && controller.hasInstalledDefaultEngine()) return;
  const engineIds = controller.getDownloadableDefaultEnginePackageIds();
  if (engineIds.length !== 1) {
    throw new Error("Expected exactly one engine to be available");
  }
  const [engineId] = engineIds;
  let lastProgress: InstallProgress | undefined;
  let lastLogTime = 0;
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
        if (nsisStatusPath != undefined) {
          // NSISのFileReadで読めるように、工程と整数の進捗率をASCIIで書く。
          const phase = type === "download" ? "D" : "I";
          writeFileSync(nsisStatusPath, `${phase}${Math.floor(progress)}`, {
            flag: lastProgress == undefined ? "wx" : "w",
          });
        }
        lastLogTime = now;
        lastProgress = { engineId, type, progress };
        writeCliProgress(lastProgress);
      },
    },
  );

  process.stdout.write(`Engine ${engineId} installed successfully\n`);
}
