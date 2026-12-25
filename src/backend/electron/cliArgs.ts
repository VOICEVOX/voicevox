import { parseArgs } from "node:util";
import { app } from "electron";
import { runtimeTargetSchema } from "@/domain/defaultEngine/latestDefaultEngine";

export function parseArgv(argv: string[], ignorePath: boolean) {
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
    return { type: "start" as const, path: ignorePath ? undefined : argv[0] };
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
  return { type: "install-engine" as const, target: target.data };
}
