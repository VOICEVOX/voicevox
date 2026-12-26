import { describe, expect, it } from "vitest";
import { isSingleMoraLyric } from "@/song/domain";

describe("isSingleMoraLyric", () => {
  it.each(["あ", "ア", "きゃ", "キャ", "ん", "っ", "を", "ゔぁ"])(
    "1モーラの歌詞「%s」はtrue",
    (lyric) => {
      expect(isSingleMoraLyric(lyric)).toBe(true);
    },
  );

  it.each(["", "あい", "あー", "ー", "漢字", "a", "あ ", " あ", "あ\u3000"])(
    "1モーラではない歌詞「%s」はfalse",
    (lyric) => {
      expect(isSingleMoraLyric(lyric)).toBe(false);
    },
  );
});
