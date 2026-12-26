import { parseArgs } from "node:util";
import { app } from "electron";
import { isMac, isProduction } from "@/helpers/platform";
import {
  runtimeTargetSchema,
  type RuntimeTarget,
} from "@/domain/defaultEngine/latestDefaultEngine";

export type LaunchMode =
  // GUIでエディタを起動する、あるいは指定されたVVPPをインストールする。
  // TODO: GUIでのVVPPインストールに関してLaunchModeを新設してもいいかも？
  | { type: "start"; path: string | undefined }
  // CLIでデフォルトエンジンをインストールして終了する。
  | { type: "install-engine"; target: RuntimeTarget }
  // nsis用：エンジン一覧をファイルに書き出す。
  | {
      type: "nsis-fetch-engine-infos";
      ifMissing: boolean;
      nsisListPath: string;
    }
  // nsis用：エンジンをインストールする。ファイルに進捗を書き出す。
  | {
      type: "nsis-install-engine";
      target: RuntimeTarget;
      ifMissing: boolean;
      nsisStatusPath: string;
    };

export function parseArgv(argv: string[], ignorePath: boolean): LaunchMode {
  const { values } = parseArgs({
    args: argv,
    // Electronのスイッチや未パッケージ版のエントリーパスも渡されるため、strictモードを無効化する
    strict: false,
    options: {
      "install-engine": { type: "boolean" },
      "nsis-fetch-engine-infos": { type: "boolean" },
      "nsis-install-engine": { type: "boolean" },
      "if-missing": { type: "boolean", default: false },
      "nsis-list-path": { type: "string" },
      "nsis-status-path": { type: "string" },
      target: { type: "string" },
      help: { type: "boolean" },
    },
  });
  if (values["nsis-fetch-engine-infos"] != undefined) {
    const usage = `${app.getName()} --nsis-fetch-engine-infos --nsis-list-path <path> [--if-missing]`;
    if (
      values["nsis-fetch-engine-infos"] !== true ||
      typeof values["nsis-list-path"] !== "string" ||
      !values["nsis-list-path"]
    ) {
      console.error(usage);
      process.exit(1);
    }
    return {
      type: "nsis-fetch-engine-infos",
      ifMissing: values["if-missing"] === true,
      nsisListPath: values["nsis-list-path"],
    };
  }
  if (values["nsis-install-engine"] != undefined) {
    const usage = `${app.getName()} --nsis-install-engine --target <os-arch-runtime|default> --nsis-status-path <path> [--if-missing]`;
    const target =
      values.target === "default"
        ? { success: true, data: "default" as const }
        : runtimeTargetSchema.safeParse(values.target);
    if (
      values["nsis-install-engine"] !== true ||
      typeof values["nsis-status-path"] !== "string" ||
      !values["nsis-status-path"] ||
      !target.success
    ) {
      console.error(usage);
      process.exit(1);
    }
    return {
      type: "nsis-install-engine",
      target: target.data,
      ifMissing: values["if-missing"] === true,
      nsisStatusPath: values["nsis-status-path"],
    };
  }
  if (values["install-engine"] == undefined) {
    return { type: "start", path: ignorePath ? undefined : argv[0] };
  }

  const usage = `${app.getName()} --install-engine --target <os-arch-runtime>`;
  if (values["install-engine"] !== true) {
    console.error(usage);
    process.exit(1);
  }
  if (values.help) {
    console.log(usage);
    process.exit(0);
  }
  const target = runtimeTargetSchema.safeParse(values.target);
  if (!target.success) {
    console.error(usage);
    process.exit(1);
  }
  return { type: "install-engine", target: target.data };
}

export function resolveLaunchMode(): LaunchMode {
  const index = process.argv.indexOf("--");
  const argv = isProduction
    ? process.argv.slice(1)
    : index === -1
      ? []
      : process.argv.slice(index + 1);
  return parseArgv(argv, isProduction && isMac);
}
