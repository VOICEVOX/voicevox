import { describe, expect, test } from "vitest";
import { buildVvppEngineInstallConfirmation } from "@/domain/vvppEngineInstall";

describe("buildVvppEngineInstallConfirmation", () => {
  test("新規インストールの場合は「追加」と案内する", () => {
    expect(buildVvppEngineInstallConfirmation("add")).toEqual({
      verb: "追加",
      title: "エンジン追加の確認",
      message:
        "この操作はコンピュータに損害を与える可能性があります。エンジンの配布元が信頼できない場合は追加しないでください。",
      buttonLabel: "追加",
    });
  });

  test("既存エンジンの場合は「置き換え」と案内する", () => {
    expect(buildVvppEngineInstallConfirmation("replace")).toEqual({
      verb: "置き換え",
      title: "エンジン置き換えの確認",
      message:
        "この操作はコンピュータに損害を与える可能性があります。エンジンの配布元が信頼できない場合は置き換えしないでください。",
      buttonLabel: "置き換え",
    });
  });
});
