import { describe, expect, it } from "vitest";
import type { FramePhoneme } from "@/openapi";
import { applyTensionEdit, MAX_TENSION, MIN_TENSION } from "@/song/domain";
import type { EditorFrameAudioQuery } from "@/store/type";

// 境目をつなぐ長さ（60ms）が1フレームに満たないので、境目を滑らかにしないフレームレート
const frameRateWithoutTransition = 10;
// 境目をつなぐ長さ（60ms）が6フレームになり、境目の左右3フレームずつを滑らかにするフレームレート
const frameRateWithTransition = 100;

const smoothStep = (x: number) => {
  const clampedX = Math.min(1.0, Math.max(0.0, x));
  return clampedX * clampedX * (3.0 - 2.0 * clampedX);
};

const phoneme = (phoneme: string, frameLength: number): FramePhoneme => ({
  phoneme,
  frameLength,
});

/** テンションが全フレーム0.0のクエリを作る */
const createQuery = (
  phonemes: FramePhoneme[],
  frameRate: number,
): EditorFrameAudioQuery => {
  const frameLength = phonemes.reduce(
    (sum, value) => sum + value.frameLength,
    0,
  );
  return {
    f0: new Array<number>(frameLength).fill(0),
    volume: new Array<number>(frameLength).fill(0),
    tension: new Array<number>(frameLength).fill(0),
    phonemes,
    volumeScale: 1,
    outputSamplingRate: 24000,
    outputStereo: false,
    frameRate,
  };
};

describe("applyTensionEdit", () => {
  it("pauではないフレームのうち、編集データがあるフレームのテンションを編集値に置き換える", () => {
    const query = createQuery(
      [phoneme("pau", 2), phoneme("k", 1), phoneme("a", 2), phoneme("pau", 2)],
      frameRateWithoutTransition,
    );

    applyTensionEdit(
      query,
      0,
      [1, 1, 1, 2, null, 1, 1],
      frameRateWithoutTransition,
    );

    expect(query.tension).toEqual([0, 0, 1, 2, 0, 0, 0]);
  });

  it("編集値をクエリのテンションに足さず、置き換える", () => {
    const query = createQuery([phoneme("a", 3)], frameRateWithoutTransition);
    query.tension = [0.5, 0.5, 0.5];

    applyTensionEdit(query, 0, [1, null, -1], frameRateWithoutTransition);

    expect(query.tension).toEqual([1, 0.5, -1]);
  });

  it("フレーズの開始時刻に対応するフレームから適用する", () => {
    const query = createQuery([phoneme("a", 3)], frameRateWithoutTransition);

    applyTensionEdit(
      query,
      0.2,
      [2, 2, 1, -1, null],
      frameRateWithoutTransition,
    );

    expect(query.tension).toEqual([1, -1, 0]);
  });

  it("編集したフレームと未編集のフレームの境目を滑らかにつなぐ", () => {
    const query = createQuery([phoneme("a", 12)], frameRateWithTransition);

    applyTensionEdit(
      query,
      0,
      [null, null, null, null, null, null, 1, 1, 1, 1, 1, 1],
      frameRateWithTransition,
    );

    // 境目（フレーム6の手前）の左右3フレームずつ、フレーム3から8までをつなぐ
    const expected = [
      0,
      0,
      0,
      ...Array.from({ length: 6 }, (_, i) => smoothStep((i + 0.5) / 6)),
      1,
      1,
      1,
    ];
    expect(query.tension).toHaveLength(expected.length);
    for (let i = 0; i < expected.length; i++) {
      expect(query.tension?.[i]).toBeCloseTo(expected[i], 6);
    }
  });

  it("pauとの境目は滑らかにせずに切る", () => {
    const query = createQuery(
      [phoneme("pau", 6), phoneme("a", 6), phoneme("pau", 6)],
      frameRateWithTransition,
    );

    applyTensionEdit(
      query,
      0,
      new Array<number>(18).fill(1),
      frameRateWithTransition,
    );

    expect(query.tension).toEqual([
      ...new Array<number>(6).fill(0),
      ...new Array<number>(6).fill(1),
      ...new Array<number>(6).fill(0),
    ]);
  });

  it("編集を適用した後のテンションを、テンションの範囲に収める", () => {
    const query = createQuery([phoneme("a", 8)], frameRateWithTransition);

    // 境目の直後で編集値が最小値から最大値へ変わるので、境目をつないだフレーム5の値は最大値を超える
    applyTensionEdit(
      query,
      0,
      [
        null,
        null,
        null,
        null,
        MIN_TENSION,
        MAX_TENSION,
        MAX_TENSION,
        MAX_TENSION,
      ],
      frameRateWithTransition,
    );

    expect(query.tension?.[5]).toBe(MAX_TENSION);
    expect(
      query.tension?.every(
        (value) => value >= MIN_TENSION && value <= MAX_TENSION,
      ),
    ).toBe(true);
  });

  it("クエリにテンションが無い場合はエラーにする", () => {
    const query: EditorFrameAudioQuery = {
      ...createQuery([phoneme("a", 3)], frameRateWithoutTransition),
      tension: undefined,
    };

    expect(() =>
      applyTensionEdit(query, 0, [1, 1, 1], frameRateWithoutTransition),
    ).toThrow("phraseQuery.tension is undefined.");
  });
});
