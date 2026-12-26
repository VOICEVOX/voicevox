import { describe, expect, it } from "vitest";
import type { FramePhoneme } from "@/openapi";
import { getTensionEditableFrameRanges } from "@/song/domain";
import { deriveTensionEditableFrameRanges } from "@/song/tensionEditRanges";
import { EditorFrameAudioQueryKey, type Phrase } from "@/store/type";
import { NoteId, TrackId } from "@/type/preload";

describe("getTensionEditableFrameRanges", () => {
  it("pauではないフレームが続く区間を、絶対時間軸のフレームで返す", () => {
    const actual = getTensionEditableFrameRanges(
      ["pau", "pau", "k", "a", "pau", "a", "pau"],
      10,
    );

    expect(actual).toEqual([
      { startFrame: 12, endFrame: 14 },
      { startFrame: 15, endFrame: 16 },
    ]);
  });

  it("末尾がpauではない場合は、フレーズの終わりで区間を閉じる", () => {
    const actual = getTensionEditableFrameRanges(["pau", "a", "a"], 0);

    expect(actual).toEqual([{ startFrame: 1, endFrame: 3 }]);
  });

  it("0より前のフレームは区間に含めない", () => {
    const actual = getTensionEditableFrameRanges(["a", "a", "a", "a"], -2);

    expect(actual).toEqual([{ startFrame: 0, endFrame: 2 }]);
  });

  it("pauだけのフレーズでは空を返す", () => {
    const actual = getTensionEditableFrameRanges(["pau", "pau"], 0);

    expect(actual).toEqual([]);
  });
});

describe("deriveTensionEditableFrameRanges", () => {
  const frameRate = 10;
  const trackId = TrackId("track-1");
  const noteId = NoteId("note-1");

  // 先頭のpauが3フレーム、子音と母音が合わせて6フレーム、末尾のpauが3フレーム
  const phonemes: FramePhoneme[] = [
    { phoneme: "pau", frameLength: 3 },
    { phoneme: "k", frameLength: 2, noteId },
    { phoneme: "a", frameLength: 4, noteId },
    { phoneme: "pau", frameLength: 3 },
  ];

  const phrase = (
    options: Partial<
      Pick<
        Phrase,
        | "trackId"
        | "queryKey"
        | "startTime"
        | "minNonPauseStartFrame"
        | "maxNonPauseEndFrame"
      >
    >,
  ) => ({
    trackId,
    queryKey: EditorFrameAudioQueryKey("query-1"),
    startTime: 0,
    minNonPauseStartFrame: undefined,
    maxNonPauseEndFrame: undefined,
    ...options,
  });

  it("指定したトラックの、クエリのあるフレーズから区間を求める", () => {
    const actual = deriveTensionEditableFrameRanges({
      phrases: [
        phrase({ startTime: 1 }),
        phrase({ trackId: TrackId("track-2"), startTime: 3 }),
        phrase({ queryKey: undefined, startTime: 5 }),
      ],
      phraseQueries: new Map([
        [EditorFrameAudioQueryKey("query-1"), { frameRate, phonemes }],
      ]),
      phonemeTimingEditData: new Map(),
      trackId,
      frameRate,
    });

    expect(actual).toEqual([{ startFrame: 13, endFrame: 19 }]);
  });

  it("音素タイミングの編集を適用した音素列から求める", () => {
    const actual = deriveTensionEditableFrameRanges({
      phrases: [phrase({})],
      phraseQueries: new Map([
        [EditorFrameAudioQueryKey("query-1"), { frameRate, phonemes }],
      ]),
      phonemeTimingEditData: new Map([
        [noteId, [{ phonemeIndexInNote: 0, offsetSeconds: -0.1 }]],
      ]),
      trackId,
      frameRate,
    });

    expect(actual).toEqual([{ startFrame: 2, endFrame: 9 }]);
  });

  it("前後のフレーズとの境目の制限を適用した音素列から求める", () => {
    const actual = deriveTensionEditableFrameRanges({
      phrases: [phrase({ minNonPauseStartFrame: 4, maxNonPauseEndFrame: 8 })],
      phraseQueries: new Map([
        [EditorFrameAudioQueryKey("query-1"), { frameRate, phonemes }],
      ]),
      phonemeTimingEditData: new Map(),
      trackId,
      frameRate,
    });

    expect(actual).toEqual([{ startFrame: 4, endFrame: 8 }]);
  });

  it("隣接する区間をまとめる", () => {
    const nextPhonemes: FramePhoneme[] = [
      { phoneme: "pau", frameLength: 3 },
      { phoneme: "a", frameLength: 3, noteId: NoteId("note-2") },
      { phoneme: "pau", frameLength: 3 },
    ];

    const actual = deriveTensionEditableFrameRanges({
      phrases: [
        phrase({ startTime: 0 }),
        phrase({
          queryKey: EditorFrameAudioQueryKey("query-2"),
          startTime: 0.6,
        }),
      ],
      phraseQueries: new Map([
        [EditorFrameAudioQueryKey("query-1"), { frameRate, phonemes }],
        [
          EditorFrameAudioQueryKey("query-2"),
          { frameRate, phonemes: nextPhonemes },
        ],
      ]),
      phonemeTimingEditData: new Map(),
      trackId,
      frameRate,
    });

    expect(actual).toEqual([{ startFrame: 3, endFrame: 12 }]);
  });

  it("クエリとエディターのフレームレートが一致しない場合はエラーにする", () => {
    expect(() =>
      deriveTensionEditableFrameRanges({
        phrases: [phrase({})],
        phraseQueries: new Map([
          [EditorFrameAudioQueryKey("query-1"), { frameRate: 20, phonemes }],
        ]),
        phonemeTimingEditData: new Map(),
        trackId,
        frameRate,
      }),
    ).toThrow(
      "The frame rate between the phrase query and the editor does not match.",
    );
  });
});
