import type { VvppEngineInstallType } from "@/type/preload";

/**
 * VVPPエンジンのインストール確認ダイアログの文面を作る。
 * 既に同じエンジンがインストールされている場合は「追加」ではなく
 * 「置き換え」として案内する。
 */
export function buildVvppEngineInstallConfirmation(
  installType: VvppEngineInstallType,
): {
  /** 「追加」または「置き換え」 */
  verb: string;
  title: string;
  message: string;
  buttonLabel: string;
} {
  const verb = installType === "replace" ? "置き換え" : "追加";
  return {
    verb,
    title: `エンジン${verb}の確認`,
    message: `この操作はコンピュータに損害を与える可能性があります。エンジンの配布元が信頼できない場合は${verb}しないでください。`,
    buttonLabel: verb,
  };
}
