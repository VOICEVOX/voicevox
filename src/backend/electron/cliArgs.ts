import { parseArgs } from "node:util";
import { app } from "electron";
import yargs from "yargs";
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
  if (argv[0] === "nsis-fetch-engine-infos") {
    const { ifMissing, nsisListPath } = yargs(argv.slice(1))
      .exitProcess(false)
      .strict()
      .option("if-missing", { type: "boolean", default: false })
      .option("nsis-list-path", {
        type: "string",
        demandOption: true,
        requiresArg: true,
      })
      .parseSync();
    return {
      type: "nsis-fetch-engine-infos",
      ifMissing,
      nsisListPath,
    };
  }
  if (argv[0] === "nsis-install-engine") {
    const { target, ifMissing, nsisStatusPath } = yargs(argv.slice(1))
      .exitProcess(false)
      .strict()
      .option("target", {
        type: "string",
        demandOption: true,
        requiresArg: true,
        coerce: (arg: string) => (arg === "default" ? arg : runtimeTargetSchema.parse(arg)),
      })
      .option("if-missing", { type: "boolean", default: false })
      .option("nsis-status-path", {
        type: "string",
        demandOption: true,
        requiresArg: true,
      })
      .parseSync();
    return {
      type: "nsis-install-engine",
      target,
      ifMissing,
      nsisStatusPath,
    };
  }
  const { values } = parseArgs({
    args: argv,
    // Electronのスイッチや未パッケージ版のエントリーパスも渡されるため、strictモードを無効化する
    strict: false,
    options: {
      "install-engine": { type: "boolean" },
      target: { type: "string" },
      help: { type: "boolean" },
    },
  });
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
