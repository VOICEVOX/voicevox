/**
 * ソングの編集ツールの表示名。
 *
 * ツールバー（ツールチップ）と右クリックメニューで語彙がずれないよう、
 * ここで一元管理する。名前は操作対象（ピッチ・ボリュームなど）ではなく
 * 手段で呼ぶ（例: 「ピッチ削除」ではなく「消しゴム」）。
 */

import type {
  NoteEditTool,
  PhonemeTimingEditTool,
  PitchEditTool,
  VolumeEditTool,
} from "@/store/type";

export const noteEditToolLabels: Record<NoteEditTool, string> = {
  SELECT_FIRST: "選択優先",
  EDIT_FIRST: "入力優先",
};

/** ピッチとボリュームで共通の描画・消去ツールの表示名。 */
export const drawEraseEditToolLabels: Record<
  PitchEditTool | VolumeEditTool,
  string
> = {
  DRAW: "ペン",
  ERASE: "消しゴム",
};

export const phonemeTimingEditToolLabels: Record<
  PhonemeTimingEditTool,
  string
> = {
  MOVE: "移動",
  ERASE: "消しゴム",
};

/**
 * 右クリックメニューでのツールの表示名。
 * メニューではツール選択であることが文脈から分からないため「ツール」を付ける。
 */
export const contextMenuToolLabel = (toolLabel: string): string =>
  `${toolLabel}ツール`;
