import { writeFileSync } from "node:fs";
import { app } from "electron";
import { z } from "zod";
import { getEngineAndVvppController } from "./engineAndVvppController";
import type { RuntimeTarget } from "@/domain/defaultEngine/latestDefaultEngine";
import type { EngineId } from "@/type/preload";
import { assertNonNullable } from "@/type/utility";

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
  nsisListPath,
}: {
  target?: RuntimeTarget;
  nsisListPath?: string;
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
  if (nsisListPath != undefined) {
    const { availableRuntimeTargets } =
      await controller.fetchEnginePackageLatestInfo(engineId);
    const selected = availableRuntimeTargets.findIndex(
      ({ packageInfo }) => packageInfo.displayInfo.default,
    );
    if (selected === -1) throw new Error("No default engine target");

    // ReadINIStr 用に UTF-16LE (BOM付き) で書く。target はコマンドラインにも渡す。
    const sections = availableRuntimeTargets.map(
      ({ target, packageInfo }, i) => {
        const { label, hint } = packageInfo.displayInfo;
        const downloadSize = packageInfo.files.reduce(
          (total, file) => total + file.size,
          0,
        );
        return [
          `[${i}]`,
          `target=${z
            .string()
            .regex(/^[a-zA-Z0-9_-]+$/)
            .parse(target)}`,
          `label=${label.replace(/[\r\n\0]/g, " ")}（容量：${(downloadSize / 1_000_000).toFixed(1)} MB）`,
          `hint=${hint.replace(/[\r\n\0]/g, " ")}`,
        ].join("\r\n");
      },
    );
    writeFileSync(
      nsisListPath,
      [`\uFEFF[engines]`, `default=${selected}`, ...sections].join("\r\n"),
      { encoding: "utf16le", flag: "wx" },
    );
    return;
  }
  assertNonNullable(target);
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
