import { writeFileSync } from "node:fs";
import type { EnginePackageLatestInfo } from "@/domain/enginePackage";
import type { ProgressCallback } from "@/helpers/progressHelper";

function serializeIniSection(
  name: string,
  values: Record<string, string | number>,
) {
  return [
    `[${name}]`,
    ...Object.entries(values).map(
      ([key, value]) => `${key}=${String(value).replace(/[\r\n\0]/g, " ")}`,
    ),
  ].join("\r\n");
}

export function writeNsisIni(nsisListPath: string, ini: string) {
  // ReadINIStr 用に UTF-16LE (BOM付き) で書く。
  writeFileSync(nsisListPath, `\uFEFF${ini}`, {
    encoding: "utf16le",
    flag: "wx",
  });
}

/** NSIS のインストーラで使用するエンジン情報を INI 形式に変換する。 */
export function serializeEngineInfos(
  data:
    { type: "installed" } | ({ type: "available" } & EnginePackageLatestInfo),
) {
  if (data.type === "installed") {
    return serializeIniSection("engines", { showInstallPage: 0 });
  }

  const { availableRuntimeTargets } = data;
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
    return serializeIniSection(String(i), {
      target,
      label: `${label}（容量：${(downloadSize / 1_000_000).toFixed(1)} MB）`,
      hint,
    });
  });
  return [
    serializeIniSection("engines", { showInstallPage: 1, default: selected }),
    ...sections,
  ].join("\r\n");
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
