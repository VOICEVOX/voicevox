import { describe, it, expect } from "vitest";
import { uuid4 } from "@/helpers/random";
import type { FramePhoneme } from "@/openapi";
import { NoteId } from "@/type/preload";
import type { PhonemeTimingEdit } from "@/domain/project/type";
import {
  adjustPhonemeTimings,
  applyPhonemeTimingEdit,
  assignSeedingOffsets,
  toPhonemeTimings,
} from "@/song/domain";

const frameRate = 93.75;

const noteIds = [NoteId(uuid4()), NoteId(uuid4())];

// 各音素の開始フレームは、先頭から順に0、40、47、87、94、134
const phonemes: FramePhoneme[] = [
  {
    noteId: undefined,
    frameLength: 40,
    phoneme: "pau",
    seeding: { seed: 1, offset: 0 },
  },
  {
    noteId: noteIds[0],
    frameLength: 7,
    phoneme: "d",
    seeding: { seed: 2, offset: 0 },
  },
  {
    noteId: noteIds[0],
    frameLength: 40,
    phoneme: "o",
    seeding: { seed: 3, offset: 0 },
  },
  {
    noteId: noteIds[1],
    frameLength: 7,
    phoneme: "r",
    seeding: { seed: 4, offset: 0 },
  },
  {
    noteId: noteIds[1],
    frameLength: 40,
    phoneme: "e",
    seeding: { seed: 5, offset: 0 },
  },
  {
    noteId: undefined,
    frameLength: 47,
    phoneme: "pau",
    seeding: { seed: 6, offset: 0 },
  },
];

const applyEditAndAssignOffsets = (
  phonemeTimingEditData: Map<NoteId, PhonemeTimingEdit[]>,
) => {
  const phonemeTimingsBeforeEdit = toPhonemeTimings(phonemes);
  const phonemeTimings = toPhonemeTimings(phonemes);
  applyPhonemeTimingEdit(phonemeTimings, phonemeTimingEditData, frameRate);
  adjustPhonemeTimings(phonemeTimings, undefined, undefined);
  assignSeedingOffsets(phonemeTimings, phonemeTimingsBeforeEdit);
  return phonemeTimings.map((phonemeTiming) => phonemeTiming.seeding);
};

describe("assignSeedingOffsets", () => {
  it("音素タイミングを編集していないときは、全ての音素のオフセットが0になる", () => {
    const seedings = applyEditAndAssignOffsets(new Map());

    expect(seedings).toEqual([
      { seed: 1, offset: 0 },
      { seed: 2, offset: 0 },
      { seed: 3, offset: 0 },
      { seed: 4, offset: 0 },
      { seed: 5, offset: 0 },
      { seed: 6, offset: 0 },
    ]);
  });

  it("音素タイミングの編集で開始フレームが動いた音素のオフセットは、開始フレームが動いたフレーム数になる", () => {
    // 「r」の開始を3フレーム早め、末尾のpauの開始を5フレーム遅らせる
    const seedings = applyEditAndAssignOffsets(
      new Map([
        [
          noteIds[1],
          [
            { phonemeIndexInNote: 0, offsetSeconds: -3 / frameRate },
            { phonemeIndexInNote: 2, offsetSeconds: 5 / frameRate },
          ],
        ],
      ]),
    );

    expect(seedings).toEqual([
      { seed: 1, offset: 0 },
      { seed: 2, offset: 0 },
      { seed: 3, offset: 0 },
      { seed: 4, offset: -3 },
      { seed: 5, offset: 0 },
      { seed: 6, offset: 5 },
    ]);
  });

  it("音素タイミングの調整で開始フレームが動いた分も、オフセットに含まれる", () => {
    // 「o」の開始を10フレーム早めると「d」の長さが1フレーム未満になるので、
    // 音素タイミングの調整で「d」の開始が4フレーム早まる
    const seedings = applyEditAndAssignOffsets(
      new Map([
        [
          noteIds[0],
          [{ phonemeIndexInNote: 1, offsetSeconds: -10 / frameRate }],
        ],
      ]),
    );

    expect(seedings).toEqual([
      { seed: 1, offset: 0 },
      { seed: 2, offset: -4 },
      { seed: 3, offset: -10 },
      { seed: 4, offset: 0 },
      { seed: 5, offset: 0 },
      { seed: 6, offset: 0 },
    ]);
  });
});
