import { writeFileSync } from "node:fs";
import { getEngineAndVvppController } from "./engineAndVvppController";
import type { ProgressCallback } from "@/helpers/progressHelper";

export async function writeNsisEngineList(nsisListPath: string) {
  const lines = await getEngineListLines();
  // ReadINIStr 用に UTF-16LE (BOM付き) で書く。
  writeFileSync(nsisListPath, [`\uFEFF[engines]`, ...lines].join("\r\n"), {
    encoding: "utf16le",
    flag: "wx",
  });
}

async function getEngineListLines() {
  const controller = getEngineAndVvppController();
  if (!controller.needsDefaultEngineInstall()) {
    return ["showInstallPage=0"];
  }
  const engineId = controller.getSingleDownloadableDefaultEngineId();
  const { availableRuntimeTargets } =
    await controller.fetchEnginePackageLatestInfo(engineId);
  const selected = availableRuntimeTargets.findIndex(
    ({ packageInfo }) => packageInfo.displayInfo.default,
  );
  if (selected === -1) throw new Error("No default engine target");

  const sections = availableRuntimeTargets.map(({ target, packageInfo }, i) => {
    const { label, hint } = packageInfo.displayInfo;
    const downloadSize = packageInfo.files.reduce(
      (total, file) => total + file.size,
      0,
    );
    return [
      `[${i}]`,
      `target=${target}`,
      `label=${label.replace(/[\r\n\0]/g, " ")}（容量：${(downloadSize / 1_000_000).toFixed(1)} MB）`,
      `hint=${hint.replace(/[\r\n\0]/g, " ")}`,
    ].join("\r\n");
  });
  return ["showInstallPage=1", `default=${selected}`, ...sections];
}

export function createNsisProgressWriter(
  path: string,
): ProgressCallback<"download" | "install"> {
  let firstWrite = true;
  return ({ type, progress }) => {
    const phase = type === "download" ? "D" : "I";
    writeFileSync(path, `${phase}${Math.floor(progress)}`, {
      flag: firstWrite ? "wx" : "w",
    });
    firstWrite = false;
  };
}
