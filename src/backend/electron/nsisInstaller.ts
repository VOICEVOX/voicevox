import { writeFileSync } from "node:fs";
import { getEngineAndVvppController } from "./engineAndVvppController";
import type { ProgressCallback } from "@/helpers/progressHelper";
import type { EngineId } from "@/type/preload";

export async function writeNsisEngineList({
  engineId,
  nsisListPath,
}: {
  engineId: EngineId;
  nsisListPath: string;
}) {
  const controller = getEngineAndVvppController();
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
  // ReadINIStr 用に UTF-16LE (BOM付き) で書く。
  writeFileSync(
    nsisListPath,
    [`\uFEFF[engines]`, `default=${selected}`, ...sections].join("\r\n"),
    { encoding: "utf16le", flag: "wx" },
  );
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
