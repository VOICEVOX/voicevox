import { describe, expect, it } from "vitest";
import {
  contextMenuToolLabel,
  drawEraseEditToolLabels,
  noteEditToolLabels,
  phonemeTimingEditToolLabels,
} from "@/song/editToolLabels";

describe("editToolLabels", () => {
  it("ノートのツールは選択優先・入力優先と呼ぶ", () => {
    expect(noteEditToolLabels).toEqual({
      SELECT_FIRST: "選択優先",
      EDIT_FIRST: "入力優先",
    });
  });

  it("ピッチ・ボリュームのツールは対象名を付けずペン・消しゴムと呼ぶ", () => {
    expect(drawEraseEditToolLabels).toEqual({
      DRAW: "ペン",
      ERASE: "消しゴム",
    });
  });

  it("音素タイミングの消去ツールも消しゴムと呼ぶ", () => {
    expect(phonemeTimingEditToolLabels).toEqual({
      MOVE: "移動",
      ERASE: "消しゴム",
    });
    expect(phonemeTimingEditToolLabels.ERASE).toBe(
      drawEraseEditToolLabels.ERASE,
    );
  });

  it("右クリックメニューではツール名に「ツール」を付ける", () => {
    expect(contextMenuToolLabel(noteEditToolLabels.SELECT_FIRST)).toBe(
      "選択優先ツール",
    );
    expect(contextMenuToolLabel(drawEraseEditToolLabels.DRAW)).toBe(
      "ペンツール",
    );
    expect(contextMenuToolLabel(drawEraseEditToolLabels.ERASE)).toBe(
      "消しゴムツール",
    );
  });
});
