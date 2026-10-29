import { nextTick } from "vue";
import { beforeEach, describe, expect, test } from "vitest";
import { defaultEngine } from "@/backend/browser/contract";
import { store } from "@/store";
import {
  type CharacterInfo,
  EngineId,
  NoteId,
  SpeakerId,
  StyleId,
  type StyleType,
  TrackId,
} from "@/type/preload";
import { randomInt32, resetMockMode, uuid4 } from "@/helpers/random";
import { cloneWithUnwrapProxy } from "@/helpers/cloneWithUnwrapProxy";
import { createDefaultTrack } from "@/song/domain";
import { getOrThrow } from "@/helpers/mapHelper";
import { getEngineManifestMock } from "@/mock/engineMock/manifestMock";

const initialState = cloneWithUnwrapProxy(store.state);
beforeEach(() => {
  store.replaceState(cloneWithUnwrapProxy(initialState));

  resetMockMode();
});

const setupSingers = () => {
  const trackId = store.state.trackOrder[0];
  const engineId = EngineId(uuid4());
  const singer = { engineId, styleId: StyleId(1) };
  const songSinger = { engineId, styleId: StyleId(2) };
  const characterInfo: CharacterInfo = {
    portraitPath: "path/to/portrait",
    metas: {
      policy: "policy",
      speakerName: "speakerName",
      speakerUuid: SpeakerId(uuid4()),
      styles: [
        {
          styleType: "frame_decode",
          styleName: "singer",
          engineId,
          styleId: singer.styleId,
          iconPath: "path/to/icon",
          portraitPath: "path/to/portrait",
          voiceSamplePaths: [],
        },
        {
          styleType: "singing_teacher",
          styleName: "teacher",
          engineId,
          styleId: StyleId(6000),
          iconPath: "path/to/icon",
          portraitPath: "path/to/portrait",
          voiceSamplePaths: [],
        },
        {
          styleType: "sing",
          styleName: "song",
          engineId,
          styleId: songSinger.styleId,
          iconPath: "path/to/icon",
          portraitPath: "path/to/portrait",
          voiceSamplePaths: [],
        },
      ],
    },
  };
  store.mutations.SET_CHARACTER_INFOS({
    engineId,
    characterInfos: [characterInfo],
  });
  store.mutations.SET_ENGINE_MANIFESTS({
    engineManifests: { [engineId]: getEngineManifestMock() },
  });

  return { trackId, singer, songSinger };
};

test("SET_SINGERで未設定の歌い方を同じキャラクターから補完する", async () => {
  const { trackId, singer } = setupSingers();
  store.mutations.SET_SINGER({ trackId, singer });

  expect(getOrThrow(store.state.tracks, trackId).singingTeacher).toEqual({
    styleId: StyleId(6000),
  });

  await nextTick();
});

test("SET_SINGERで設定済みの歌い方を上書きしない", async () => {
  const trackId = store.state.trackOrder[0];
  const engineId = EngineId(uuid4());
  const singingTeacher = {
    styleId: StyleId(2),
  };
  store.mutations.SET_ENGINE_MANIFESTS({
    engineManifests: { [engineId]: getEngineManifestMock() },
  });
  store.mutations.SET_SINGING_TEACHER({ trackId, singingTeacher });

  store.mutations.SET_SINGER({
    trackId,
    singer: { engineId, styleId: StyleId(1) },
  });

  expect(getOrThrow(store.state.tracks, trackId).singingTeacher).toEqual(
    singingTeacher,
  );

  await nextTick();
});

describe('SET_SINGERで歌手に"default"を指定した場合', () => {
  const engineId = EngineId("00000000-0000-0000-0000-000000000001");

  const createCharacterInfo = (
    speakerUuid: string,
    styles: { styleId: number; styleType: StyleType }[],
  ): CharacterInfo => ({
    portraitPath: "path/to/portrait",
    metas: {
      policy: "policy",
      speakerName: "speakerName",
      speakerUuid: SpeakerId(speakerUuid),
      styles: styles.map(({ styleId, styleType }) => ({
        styleType,
        styleName: "styleName",
        engineId,
        styleId: StyleId(styleId),
        iconPath: "path/to/icon",
        portraitPath: "path/to/portrait",
        voiceSamplePaths: [],
      })),
    },
  });

  beforeEach(() => {
    store.mutations.SET_ENGINE_INFOS({
      engineIds: [engineId],
      engineInfos: [
        {
          uuid: engineId,
          protocol: "mock:",
          hostname: "mock",
          defaultPort: "",
          pathname: "",
          name: "mock",
          version: "mock",
          executionEnabled: false,
          executionFilePath: "",
          executionArgs: [],
          type: "path",
          isDefault: true,
        },
      ],
    });
    store.mutations.SET_ENGINE_MANIFESTS({
      engineManifests: { [engineId]: getEngineManifestMock() },
    });
  });

  test("ハミングよりもソングのスタイルを優先してセットする", async () => {
    const trackId = store.state.trackOrder[0];
    store.mutations.SET_CHARACTER_INFOS({
      engineId,
      characterInfos: [
        createCharacterInfo(uuid4(), [
          { styleId: 1, styleType: "frame_decode" },
        ]),
        createCharacterInfo(uuid4(), [{ styleId: 2, styleType: "sing" }]),
      ],
    });

    await store.actions.SET_SINGER({
      trackId,
      singer: "default",
      withRelated: true,
    });

    const track = getOrThrow(store.state.tracks, trackId);
    expect(track.singer).toEqual({ engineId, styleId: StyleId(2) });
    expect(track.singingTeacher).toEqual({ styleId: StyleId(2) });
  });

  test("歌手が１人もいなければ、エラーにせず未設定にする", async () => {
    const trackId = store.state.trackOrder[0];
    store.mutations.SET_CHARACTER_INFOS({
      engineId,
      characterInfos: [
        createCharacterInfo(uuid4(), [{ styleId: 1, styleType: "talk" }]),
      ],
    });

    await store.actions.SET_SINGER({
      trackId,
      singer: "default",
      withRelated: true,
    });

    const track = getOrThrow(store.state.tracks, trackId);
    expect(track.singer).toBeUndefined();
    expect(track.singingTeacher).toBeUndefined();
  });

  test("キャラクター情報を読み込む前に呼ぶとエラーになる", async () => {
    const trackId = store.state.trackOrder[0];

    await expect(
      store.actions.SET_SINGER({
        trackId,
        singer: "default",
        withRelated: true,
      }),
    ).rejects.toThrow("userOrderedCharacterInfos == undefined");
  });
});

test("COMMAND_SET_SINGING_TEACHER", async () => {
  const trackId = store.state.trackOrder[0];
  const singingTeacher = {
    styleId: StyleId(1),
  };

  await store.actions.COMMAND_SET_SINGING_TEACHER({
    trackId,
    singingTeacher,
  });

  expect(getOrThrow(store.state.tracks, trackId).singingTeacher).toEqual(
    singingTeacher,
  );
});

test("同じシンガーの再選択で未設定の歌い方を補完する", async () => {
  const { trackId, songSinger } = setupSingers();
  store.mutations.SET_ENGINE_INFOS({
    engineIds: [songSinger.engineId],
    engineInfos: [{ ...defaultEngine, uuid: songSinger.engineId }],
  });
  store.mutations.SET_TRACK({
    trackId,
    track: { ...createDefaultTrack(), singer: songSinger },
  });

  await store.actions.COMMAND_SET_SINGER({
    trackId,
    singer: songSinger,
    withRelated: true,
  });

  expect(getOrThrow(store.state.tracks, trackId).singingTeacher).toEqual({
    styleId: songSinger.styleId,
  });
});

test("同じソングの再選択では手動で変更した歌い方と音域を維持する", async () => {
  const { trackId, songSinger } = setupSingers();
  store.mutations.SET_SINGER({ trackId, singer: songSinger });
  const singingTeacher = { styleId: StyleId(6000) };
  store.mutations.SET_SINGING_TEACHER({ trackId, singingTeacher });
  store.mutations.SET_KEY_RANGE_ADJUSTMENT({ trackId, keyRangeAdjustment: 3 });

  await store.actions.COMMAND_SET_SINGER({
    trackId,
    singer: songSinger,
    withRelated: true,
  });
  expect(getOrThrow(store.state.tracks, trackId)).toMatchObject({
    singingTeacher,
    keyRangeAdjustment: 3,
  });
  expect(store.getters.CAN_UNDO("song")).toBe(false);
});

test("別エンジンのハミングに変更した場合は同じIDの歌い方があっても引き継がない", () => {
  const { trackId, singer, songSinger } = setupSingers();
  const otherEngineId = EngineId(uuid4());
  store.mutations.SET_SINGER({
    trackId,
    singer: { engineId: otherEngineId, styleId: singer.styleId },
  });
  store.mutations.SET_SINGING_TEACHER({
    trackId,
    singingTeacher: { styleId: songSinger.styleId },
  });
  store.mutations.COMMAND_SET_SINGER({ trackId, singer, withRelated: true });
  expect(getOrThrow(store.state.tracks, trackId).singingTeacher).toEqual({
    styleId: StyleId(6000),
  });
});

describe("COMMAND_UPSERT_PHONEME_TIMING_EDIT", () => {
  test("editsが存在しないnoteIdへ新規追加できる", async () => {
    const trackId = store.state.trackOrder[0];
    const noteId = NoteId(uuid4());
    const edit = { phonemeIndexInNote: 0, offsetSeconds: 0.1 };

    await store.actions.COMMAND_UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: edit,
    });

    const track = getOrThrow(store.state.tracks, trackId);
    const actualEdits = getOrThrow(track.phonemeTimingEditData, noteId);
    expect(actualEdits).toEqual([edit]);
  });

  test("既存editsに新しいphonemeIndexInNoteを追加すると昇順にソートされる", async () => {
    const trackId = store.state.trackOrder[0];
    const noteId = NoteId(uuid4());
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 2, offsetSeconds: 0.2 },
    });

    await store.actions.COMMAND_UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.0 },
    });

    const track = getOrThrow(store.state.tracks, trackId);
    const actualEdits = getOrThrow(track.phonemeTimingEditData, noteId);
    expect(actualEdits).toEqual([
      { phonemeIndexInNote: 0, offsetSeconds: 0.0 },
      { phonemeIndexInNote: 2, offsetSeconds: 0.2 },
    ]);
  });

  test("同じphonemeIndexInNoteを指定すると上書き更新できる", async () => {
    const trackId = store.state.trackOrder[0];
    const noteId = NoteId(uuid4());
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.1 },
    });

    await store.actions.COMMAND_UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.9 },
    });

    const track = getOrThrow(store.state.tracks, trackId);
    const actualEdits = getOrThrow(track.phonemeTimingEditData, noteId);
    expect(actualEdits).toEqual([
      { phonemeIndexInNote: 0, offsetSeconds: 0.9 },
    ]);
  });
});

describe("COMMAND_ERASE_PHONEME_TIMING_EDITS", () => {
  test("targetsが空配列のときエラーになる", () => {
    const trackId = store.state.trackOrder[0];
    expect(() =>
      store.actions.COMMAND_ERASE_PHONEME_TIMING_EDITS({
        trackId,
        targets: [],
      }),
    ).toThrow("The targets must not be empty.");
  });

  test("同じ(noteId, phonemeIndexInNote)ペアが重複するとエラーになる", () => {
    const trackId = store.state.trackOrder[0];
    const noteId = NoteId(uuid4());
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.1 },
    });

    expect(() =>
      store.actions.COMMAND_ERASE_PHONEME_TIMING_EDITS({
        trackId,
        targets: [
          { noteId, phonemeIndexInNote: 0 },
          { noteId, phonemeIndexInNote: 0 },
        ],
      }),
    ).toThrow(
      "The targets contain duplicate noteId and phonemeIndexInNote pairs.",
    );
  });

  test("異なるnoteIdで同じphonemeIndexInNoteは重複にならない", async () => {
    const trackId = store.state.trackOrder[0];
    const noteId1 = NoteId(uuid4());
    const noteId2 = NoteId(uuid4());
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId: noteId1,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.1 },
    });
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId: noteId2,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.2 },
    });

    await store.actions.COMMAND_ERASE_PHONEME_TIMING_EDITS({
      trackId,
      targets: [
        { noteId: noteId1, phonemeIndexInNote: 0 },
        { noteId: noteId2, phonemeIndexInNote: 0 },
      ],
    });

    const track = getOrThrow(store.state.tracks, trackId);
    expect(track.phonemeTimingEditData.has(noteId1)).toBe(false);
    expect(track.phonemeTimingEditData.has(noteId2)).toBe(false);
  });

  test("既存editsがないnoteIdを指定するとエラーになる", () => {
    const trackId = store.state.trackOrder[0];
    const noteId = NoteId(uuid4());

    expect(() =>
      store.actions.COMMAND_ERASE_PHONEME_TIMING_EDITS({
        trackId,
        targets: [{ noteId, phonemeIndexInNote: 0 }],
      }),
    ).toThrow(
      "The targets contain noteId that has no existing phoneme timing edits.",
    );
  });

  test("存在しないphonemeIndexInNoteを指定するとエラーになる", () => {
    const trackId = store.state.trackOrder[0];
    const noteId = NoteId(uuid4());
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.1 },
    });

    expect(() =>
      store.actions.COMMAND_ERASE_PHONEME_TIMING_EDITS({
        trackId,
        targets: [{ noteId, phonemeIndexInNote: 1 }],
      }),
    ).toThrow(
      "The targets contain phonemeIndexInNote that does not exist in current edits.",
    );
  });

  test("1件削除すると該当editが消え残りは保持される", async () => {
    const trackId = store.state.trackOrder[0];
    const noteId = NoteId(uuid4());
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.1 },
    });
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 1, offsetSeconds: 0.2 },
    });

    await store.actions.COMMAND_ERASE_PHONEME_TIMING_EDITS({
      trackId,
      targets: [{ noteId, phonemeIndexInNote: 0 }],
    });

    const track = getOrThrow(store.state.tracks, trackId);
    const actualEdits = getOrThrow(track.phonemeTimingEditData, noteId);
    expect(actualEdits).toEqual([
      { phonemeIndexInNote: 1, offsetSeconds: 0.2 },
    ]);
  });

  test("noteId内の全editsを削除するとMapのエントリ自体が消える", async () => {
    const trackId = store.state.trackOrder[0];
    const noteId = NoteId(uuid4());
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.1 },
    });

    await store.actions.COMMAND_ERASE_PHONEME_TIMING_EDITS({
      trackId,
      targets: [{ noteId, phonemeIndexInNote: 0 }],
    });

    const track = getOrThrow(store.state.tracks, trackId);
    expect(track.phonemeTimingEditData.has(noteId)).toBe(false);
  });

  test("複数ノートにまたがって削除できる", async () => {
    const trackId = store.state.trackOrder[0];
    const noteId1 = NoteId(uuid4());
    const noteId2 = NoteId(uuid4());
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId: noteId1,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.1 },
    });
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId: noteId2,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.2 },
    });

    await store.actions.COMMAND_ERASE_PHONEME_TIMING_EDITS({
      trackId,
      targets: [
        { noteId: noteId1, phonemeIndexInNote: 0 },
        { noteId: noteId2, phonemeIndexInNote: 0 },
      ],
    });

    const track = getOrThrow(store.state.tracks, trackId);
    expect(track.phonemeTimingEditData.has(noteId1)).toBe(false);
    expect(track.phonemeTimingEditData.has(noteId2)).toBe(false);
  });

  test("同一noteId内の複数phonemeをまとめて削除できる", async () => {
    const trackId = store.state.trackOrder[0];
    const noteId = NoteId(uuid4());
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 0, offsetSeconds: 0.1 },
    });
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 1, offsetSeconds: 0.2 },
    });
    store.mutations.UPSERT_PHONEME_TIMING_EDIT({
      trackId,
      noteId,
      phonemeTimingEdit: { phonemeIndexInNote: 2, offsetSeconds: 0.3 },
    });

    await store.actions.COMMAND_ERASE_PHONEME_TIMING_EDITS({
      trackId,
      targets: [
        { noteId, phonemeIndexInNote: 0 },
        { noteId, phonemeIndexInNote: 2 },
      ],
    });

    const track = getOrThrow(store.state.tracks, trackId);
    const actualEdits = getOrThrow(track.phonemeTimingEditData, noteId);
    expect(actualEdits).toEqual([
      { phonemeIndexInNote: 1, offsetSeconds: 0.2 },
    ]);
  });
});

describe("COMMAND_ERASE_VOLUME_EDIT_DATA", () => {
  test("複数範囲を1コマンドで削除し範囲外のデータを保持する", async () => {
    const trackId = store.state.trackOrder[0];
    const volumeEditData = [-6, -3, 0, 3, 6, 9, 12];
    store.mutations.UPDATE_VOLUME_EDIT_DATA_RANGE({
      volumeArray: volumeEditData,
      startFrame: 0,
      trackId,
    });
    await store.actions.COMMAND_ERASE_VOLUME_EDIT_DATA({
      ranges: [
        { startFrame: 1, endFrame: 3 },
        { startFrame: 5, endFrame: 6 },
      ],
      trackId,
    });

    const track = getOrThrow(store.state.tracks, trackId);
    expect(track.volumeEditData).toEqual([-6, null, null, 3, 6, null, 12]);
  });
});

describe("テンポを変更したときの編集データの変換", () => {
  const pitchArray = [440, 441, 442];
  const volumeArray = [-6, -5, -4];
  const startFrame = 200;

  const setUpEditData = () => {
    const trackId = store.state.trackOrder[0];
    store.mutations.SET_TEMPOS({ tempos: [{ position: 0, bpm: 120 }] });
    store.mutations.UPDATE_PITCH_EDIT_DATA_RANGE({
      pitchArray,
      startFrame,
      trackId,
    });
    store.mutations.UPDATE_VOLUME_EDIT_DATA_RANGE({
      volumeArray,
      startFrame,
      trackId,
    });
    return trackId;
  };

  // テンポが半分になると、同じtickのフレームの位置は2倍になる
  const expectMovedToDoubledFrame = (trackId: TrackId) => {
    const track = getOrThrow(store.state.tracks, trackId);
    for (const [i, pitch] of pitchArray.entries()) {
      expect(track.pitchEditData[(startFrame + i) * 2]).toBeCloseTo(pitch);
    }
    for (const [i, volume] of volumeArray.entries()) {
      expect(track.volumeEditData[(startFrame + i) * 2]).toBeCloseTo(volume);
    }
    expect(track.pitchEditData[startFrame]).toBe(-1);
    expect(track.volumeEditData[startFrame]).toBe(null);
  };

  test("COMMAND_SET_TEMPOで変換し、元に戻すと変換前のデータに戻る", async () => {
    const trackId = setUpEditData();
    const trackBefore = cloneWithUnwrapProxy(
      getOrThrow(store.state.tracks, trackId),
    );

    store.mutations.COMMAND_SET_TEMPO({ tempo: { position: 0, bpm: 60 } });
    expectMovedToDoubledFrame(trackId);

    await store.actions.UNDO({ editor: "song" });
    const trackAfterUndo = getOrThrow(store.state.tracks, trackId);
    expect(trackAfterUndo.pitchEditData).toEqual(trackBefore.pitchEditData);
    expect(trackAfterUndo.volumeEditData).toEqual(trackBefore.volumeEditData);
  });

  test("COMMAND_REMOVE_TEMPOで変換する", () => {
    const trackId = setUpEditData();
    // 先頭のテンポを削除するとデフォルトの120BPMになるので、240BPMにしておく
    store.mutations.SET_TEMPOS({ tempos: [{ position: 0, bpm: 240 }] });

    store.mutations.COMMAND_REMOVE_TEMPO({ position: 0 });
    expectMovedToDoubledFrame(trackId);
  });

  test("COMMAND_IMPORT_TRACKSで、既にあるトラックだけを変換する", () => {
    const trackId = setUpEditData();
    const importedTrackId = TrackId(uuid4());
    const importedTrack = createDefaultTrack();
    importedTrack.pitchEditData = [...pitchArray];
    importedTrack.volumeEditData = [...volumeArray];

    store.mutations.COMMAND_IMPORT_TRACKS({
      tpqn: store.state.tpqn,
      tempos: [{ position: 0, bpm: 60 }],
      timeSignatures: cloneWithUnwrapProxy(store.state.timeSignatures),
      tracks: [
        {
          track: importedTrack,
          trackId: importedTrackId,
          prevTrackId: trackId,
        },
      ],
    });

    expectMovedToDoubledFrame(trackId);
    const track = getOrThrow(store.state.tracks, importedTrackId);
    expect(track.pitchEditData).toEqual(pitchArray);
    expect(track.volumeEditData).toEqual(volumeArray);
  });
});

test("トラックを挿入する", () => {
  const dummyTrack = createDefaultTrack();

  // 最後尾に追加
  // NOTE: 最初から１つトラックが登録されている
  const trackId1 = TrackId(uuid4());
  store.mutations.INSERT_TRACK({
    trackId: trackId1,
    track: dummyTrack,
    prevTrackId: undefined,
  });
  expect(store.state.trackOrder.slice(1)).toEqual([trackId1]);

  // 途中に追加
  const trackId2 = TrackId(uuid4());
  store.mutations.INSERT_TRACK({
    trackId: trackId2,
    track: dummyTrack,
    prevTrackId: store.state.trackOrder[0],
  });
  expect(store.state.trackOrder.slice(1)).toEqual([trackId2, trackId1]);
});

test("COMMAND_DUPLICATE_TRACK", async () => {
  const sourceTrackId = store.state.trackOrder[0];
  const sourceTrack = store.state.tracks.get(sourceTrackId);
  if (!sourceTrack) {
    throw new Error("sourceTrack not found");
  }

  // 直接代入ではなくミューテーション経由でセットアップ
  store.mutations.SET_TRACK_NAME({
    trackId: sourceTrackId,
    name: "Original Track",
  });
  store.mutations.COMMAND_SET_TRACK_MUTE({
    trackId: sourceTrackId,
    mute: true,
  });
  store.mutations.COMMAND_SET_TRACK_SOLO({
    trackId: sourceTrackId,
    solo: true,
  });
  const notes = [
    {
      id: NoteId(uuid4()),
      position: 0,
      duration: 480,
      noteNumber: 60,
      lyric: "test",
      phonemeSeedSource: randomInt32(),
    },
  ];
  store.mutations.SET_NOTES({ trackId: sourceTrackId, notes });

  // ピッチ・音量編集データ
  const sourceTrackClone = cloneWithUnwrapProxy(sourceTrack);
  sourceTrackClone.pitchEditData = [440, 442, 440];
  sourceTrackClone.volumeEditData = [0, 1.2, 0];
  // 音素タイミング編集データ
  const noteId = notes[0].id;
  sourceTrackClone.phonemeTimingEditData.set(noteId, [
    { phonemeIndexInNote: 0, offsetSeconds: 0.1 },
  ]);
  store.mutations.SET_TRACK({
    trackId: sourceTrackId,
    track: sourceTrackClone,
  });
  const initialTrackIds = new Set(store.state.trackOrder);
  const sourceTrackIndex = store.state.trackOrder.indexOf(sourceTrackId);
  await store.actions.COMMAND_DUPLICATE_TRACK({ trackId: sourceTrackId });

  expect(store.state.trackOrder.length).toBe(initialTrackIds.size + 1);
  const newTrackId = store.state.trackOrder[sourceTrackIndex + 1];
  expect(initialTrackIds.has(newTrackId)).toBe(false);
  const newTrack = store.state.tracks.get(newTrackId);
  if (!newTrack) {
    throw new Error("newTrack not found");
  }

  expect(newTrack.name).toBe("Original Track - コピー");
  expect(newTrack.mute).toBe(true);
  expect(newTrack.solo).toBe(true);
  expect(newTrack.notes.length).toBe(1);
  expect(newTrack.notes[0].id).not.toBe(noteId);
  expect(newTrack.notes[0].phonemeSeedSource).not.toBe(
    notes[0].phonemeSeedSource,
  );
  expect(newTrack.notes[0].lyric).toBe("test");
  expect(newTrack.pitchEditData).toEqual([440, 442, 440]);
  expect(newTrack.volumeEditData).toEqual([0, 1.2, 0]);

  // 音素タイミング編集データが新しいノートIDで引き継がれているか
  const newNoteId = newTrack.notes[0].id;
  expect(newTrack.phonemeTimingEditData.has(newNoteId)).toBe(true);
  expect(newTrack.phonemeTimingEditData.get(newNoteId)).toEqual([
    { phonemeIndexInNote: 0, offsetSeconds: 0.1 },
  ]);

  // 新しいトラックが選択されているか
  expect(store.getters.SELECTED_TRACK_ID).toBe(newTrackId);
});

test("RENDER is no-op when AudioContext is undefined", async () => {
  expect(window.AudioContext).toBeUndefined();
  // テスト環境では通常 AudioContext が undefined なので、呼び出してエラーが発生しないことを確認
  await store.actions.RENDER();
  await store.actions.STOP_RENDERING();
  expect(store.state.nowRendering).toBe(false);
});

test("SYNC_TRACKS_AND_TRACK_CHANNEL_STRIPS is no-op when AudioContext is undefined", async () => {
  expect(window.AudioContext).toBeUndefined();
  // AudioContext が無い環境でも呼び出して例外が出ないことを確認
  await expect(
    store.actions.SYNC_TRACKS_AND_TRACK_CHANNEL_STRIPS(),
  ).resolves.toBeUndefined();
});
