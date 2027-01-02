import { describe, test, expect } from "vitest";
import {
  calculateAudioLength,
  generateLabFromAudioQuery,
} from "@/store/audioGenerate";
import type { EditorAudioQuery } from "@/store/type";

const baseEditorAudioQuery: EditorAudioQuery = {
  accentPhrases: [],
  speedScale: 1,
  pitchScale: 0,
  intonationScale: 1,
  volumeScale: 1,
  prePhonemeLength: 0.1,
  postPhonemeLength: 0.1,
  pauseLengthScale: 1,
  outputSamplingRate: 24000,
  outputStereo: false,
  kana: "",
};

describe("audioGenerate", () => {
  describe("calculateAudioLength", () => {
    test("アクセント句がない場合は0を返すこと", () => {
      const audioQuery: EditorAudioQuery = {
        ...baseEditorAudioQuery,
        accentPhrases: [],
      };

      expect(calculateAudioLength(audioQuery)).toBe(0);
    });

    test("アクセント句がある場合の計算が正しいこと", () => {
      const audioQuery: EditorAudioQuery = {
        ...baseEditorAudioQuery,
        accentPhrases: [
          {
            moras: [
              {
                text: "あ",
                vowel: "a",
                vowelLength: 0.2,
                pitch: 0,
                consonant: "a",
                consonantLength: 0.1,
              }, // 0.3
              {
                text: "い",
                vowel: "i",
                vowelLength: 0.2,
                pitch: 0,
                consonant: undefined,
                consonantLength: undefined,
              }, // 0.2
            ],
            accent: 1,
            pauseMora: undefined,
          },
        ],
      };

      // 0.1(pre) + 0.3 + 0.2 + 0.1(post) = 0.7
      expect(calculateAudioLength(audioQuery)).toBeCloseTo(0.7);
    });

    test("speedScaleが反映されること", () => {
      const audioQuery: EditorAudioQuery = {
        ...baseEditorAudioQuery,
        accentPhrases: [
          {
            moras: [
              {
                text: "あ",
                vowel: "a",
                vowelLength: 0.2,
                pitch: 0,
                consonant: "a",
                consonantLength: 0.1,
              },
            ],
            accent: 1,
            pauseMora: undefined,
          },
        ],
        speedScale: 2, // 2倍速
      };

      // (0.1(pre) + 0.3 + 0.1(post)) / 2 = 0.25
      expect(calculateAudioLength(audioQuery)).toBeCloseTo(0.25);
    });

    test("ポーズがある場合の計算が正しいこと", () => {
      const audioQuery: EditorAudioQuery = {
        ...baseEditorAudioQuery,
        accentPhrases: [
          {
            moras: [
              {
                text: "あ",
                vowel: "a",
                vowelLength: 0.2,
                pitch: 0,
                consonant: "a",
                consonantLength: 0.1,
              },
            ],
            accent: 1,
            pauseMora: {
              text: "、",
              vowel: "pau",
              vowelLength: 0.5,
              pitch: 0,
            }, // 0.5 * 1.5 = 0.75
          },
        ],
        pauseLengthScale: 1.5,
      };

      // 0.1 + 0.3 + 0.75 + 0.1 = 1.25
      expect(calculateAudioLength(audioQuery)).toBeCloseTo(1.25);
    });
    test("prePhonemeLengthが反映されること", () => {
      const audioQuery: EditorAudioQuery = {
        ...baseEditorAudioQuery,
        accentPhrases: [
          {
            moras: [
              {
                text: "あ",
                vowel: "a",
                vowelLength: 0.2,
                pitch: 0,
                consonant: "a",
                consonantLength: 0.1,
              },
            ],
            accent: 1,
            pauseMora: undefined,
          },
        ],
        prePhonemeLength: 0.5,
      };

      // 0.5(pre) + 0.3 + 0.1(post) = 0.9
      expect(calculateAudioLength(audioQuery)).toBeCloseTo(0.9);
    });

    test("postPhonemeLengthが反映されること", () => {
      const audioQuery: EditorAudioQuery = {
        ...baseEditorAudioQuery,
        accentPhrases: [
          {
            moras: [
              {
                text: "あ",
                vowel: "a",
                vowelLength: 0.2,
                pitch: 0,
                consonant: "a",
                consonantLength: 0.1,
              },
            ],
            accent: 1,
            pauseMora: undefined,
          },
        ],
        postPhonemeLength: 0.5,
      };

      // 0.1(pre) + 0.3 + 0.5(post) = 0.9
      expect(calculateAudioLength(audioQuery)).toBeCloseTo(0.9);
    });
  });

  describe("generateLabFromAudioQuery", () => {
    const audioQuery: EditorAudioQuery = {
      ...baseEditorAudioQuery,
      accentPhrases: [
        {
          moras: [
            {
              text: "カ",
              consonant: "k",
              consonantLength: 0.05,
              vowel: "a",
              vowelLength: 0.15,
              pitch: 5.5,
            },
            { text: "ン", vowel: "N", vowelLength: 0.1, pitch: 5.5 },
          ],
          accent: 1,
          pauseMora: { text: "、", vowel: "pau", vowelLength: 0.2, pitch: 0 },
        },
        {
          moras: [{ text: "イ", vowel: "I", vowelLength: 0.3, pitch: 0 }],
          accent: 1,
        },
      ],
    };

    test("音声の長さがAudioQueryから計算した長さと同じ場合、時刻がそのままになること", async () => {
      // 0.1 + 0.05 + 0.15 + 0.1 + 0.2 + 0.3 + 0.1 = 1.0
      expect(await generateLabFromAudioQuery(audioQuery, 1.0)).toBe(
        [
          "0 1000000 pau",
          "1000000 1500000 k",
          "1500000 3000000 a",
          "3000000 4000000 N",
          "4000000 6000000 pau",
          "6000000 9000000 i",
          "9000000 10000000 pau",
          "",
        ].join("\n"),
      );
    });

    test("音声の方が長い場合、最後の時刻だけが音声の終わりになること", async () => {
      expect(
        await generateLabFromAudioQuery({ ...audioQuery, speedScale: 2 }, 0.52),
      ).toBe(
        [
          "0 500000 pau",
          "500000 750000 k",
          "750000 1500000 a",
          "1500000 2000000 N",
          "2000000 3000000 pau",
          "3000000 4500000 i",
          "4500000 5200000 pau",
          "",
        ].join("\n"),
      );
    });

    test("音声の方が短い場合、どの時刻も音声の終わりを超えないこと", async () => {
      const lab = await generateLabFromAudioQuery(
        { ...audioQuery, postPhonemeLength: 0 },
        0.88,
      );
      const lines = lab.trimEnd().split("\n");
      expect(lines.slice(-2)).toEqual([
        "6000000 8800000 i",
        "8800000 8800000 pau",
      ]);
    });

    test("offsetを指定した場合、その時刻から始まること", async () => {
      const lab = await generateLabFromAudioQuery(audioQuery, 1.02, 5200000);
      const lines = lab.trimEnd().split("\n");
      expect(lines[0]).toBe("5200000 6200000 pau");
      expect(lines[lines.length - 1]).toBe("14200000 15400000 pau");
    });
  });
});
