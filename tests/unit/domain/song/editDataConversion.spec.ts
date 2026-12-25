import { describe, expect, it } from "vitest";
import { VALUE_INDICATING_NO_DATA } from "@/song/domain";
import {
  convertPitchEditDataForTempoChange,
  convertVolumeEditDataForTempoChange,
  type TempoMap,
} from "@/song/editDataConversion";
import { createArray } from "@/song/utility";

const TPQN = 480;
const FRAME_RATE = 100;

const createTempoMap = (
  ...tempos: { position: number; bpm: number }[]
): TempoMap => ({ tempos, tpqn: TPQN });

/** 指定された範囲（終端は含まない）にだけ値がある編集データを作る */
const createEditData = <T>(
  startFrame: number,
  endFrame: number,
  noData: T,
  getValue: (frame: number) => T,
) =>
  createArray(endFrame, (frame) =>
    frame < startFrame ? noData : getValue(frame),
  );

describe("convertPitchEditDataForTempoChange", () => {
  it("テンポを半分にすると、編集データの位置と長さが2倍になる", () => {
    const converted = convertPitchEditDataForTempoChange(
      createEditData<number>(200, 211, VALUE_INDICATING_NO_DATA, () => 440),
      {
        oldTempoMap: createTempoMap({ position: 0, bpm: 120 }),
        newTempoMap: createTempoMap({ position: 0, bpm: 60 }),
        frameRate: FRAME_RATE,
      },
    );

    expect(
      converted
        .slice(0, 399)
        .every((value) => value === VALUE_INDICATING_NO_DATA),
    ).toBe(true);
    for (let frame = 400; frame <= 420; frame++) {
      expect(converted[frame]).toBeCloseTo(440);
    }
  });

  it("対数スケールで補間する", () => {
    const converted = convertPitchEditDataForTempoChange([100, 200, 400, 800], {
      oldTempoMap: createTempoMap({ position: 0, bpm: 120 }),
      newTempoMap: createTempoMap({ position: 0, bpm: 60 }),
      frameRate: FRAME_RATE,
    });

    expect(converted[3]).toBeCloseTo(200 * Math.SQRT2);
  });

  it("テンポが変わらなければ、値も変わらない", () => {
    const pitchEditData = createEditData<number>(
      50,
      1000,
      VALUE_INDICATING_NO_DATA,
      (frame) => 440 + Math.sin(frame),
    );
    const tempoMap = createTempoMap(
      { position: 0, bpm: 123.45 },
      { position: 1920, bpm: 98.76 },
    );

    expect(
      convertPitchEditDataForTempoChange(pitchEditData, {
        oldTempoMap: tempoMap,
        newTempoMap: tempoMap,
        frameRate: FRAME_RATE,
      }),
    ).toEqual(pitchEditData);
  });

  it("曲の途中のテンポを変更すると、その位置より後ろの編集データだけが移動する", () => {
    // 120BPMでは、1920tickは2秒（200フレーム）の位置
    const pitchEditData = createEditData<number>(
      100,
      311,
      VALUE_INDICATING_NO_DATA,
      (frame) => {
        if (frame < 111) {
          return 220 + frame;
        }
        return frame < 300 ? VALUE_INDICATING_NO_DATA : 440;
      },
    );
    const converted = convertPitchEditDataForTempoChange(pitchEditData, {
      oldTempoMap: createTempoMap({ position: 0, bpm: 120 }),
      newTempoMap: createTempoMap(
        { position: 0, bpm: 120 },
        { position: 1920, bpm: 60 },
      ),
      frameRate: FRAME_RATE,
    });

    expect(converted.slice(0, 200)).toEqual(pitchEditData.slice(0, 200));
    expect(
      converted
        .slice(200, 399)
        .every((value) => value === VALUE_INDICATING_NO_DATA),
    ).toBe(true);
    expect(converted[400]).toBeCloseTo(440);
    expect(converted[420]).toBeCloseTo(440);
  });

  it("空の編集データは空のままになる", () => {
    expect(
      convertPitchEditDataForTempoChange([], {
        oldTempoMap: createTempoMap({ position: 0, bpm: 120 }),
        newTempoMap: createTempoMap({ position: 0, bpm: 60 }),
        frameRate: FRAME_RATE,
      }),
    ).toEqual([]);
  });
});

describe("convertVolumeEditDataForTempoChange", () => {
  it("データが無いところはnullのまま、編集データの位置が変わる", () => {
    const converted = convertVolumeEditDataForTempoChange(
      createEditData<number | null>(200, 221, null, () => -6),
      {
        oldTempoMap: createTempoMap({ position: 0, bpm: 60 }),
        newTempoMap: createTempoMap({ position: 0, bpm: 120 }),
        frameRate: FRAME_RATE,
      },
    );

    expect(converted.slice(0, 99).every((value) => value == null)).toBe(true);
    for (const value of converted.slice(100, 111)) {
      expect(value).toBeCloseTo(-6);
    }
  });

  it("テンポを1ずつ変えて元に戻しても、ビブラートの深さがほとんど変わらない", () => {
    const vibratoHz = 6;
    let volumeEditData = createEditData<number | null>(
      200,
      400,
      null,
      (frame) => Math.sin((2 * Math.PI * vibratoHz * frame) / FRAME_RATE),
    );

    const bpms = [
      ...createArray(61, (i) => 120 + i),
      ...createArray(60, (i) => 179 - i),
    ];
    for (let i = 1; i < bpms.length; i++) {
      volumeEditData = convertVolumeEditDataForTempoChange(volumeEditData, {
        oldTempoMap: createTempoMap({ position: 0, bpm: bpms[i - 1] }),
        newTempoMap: createTempoMap({ position: 0, bpm: bpms[i] }),
        frameRate: FRAME_RATE,
      });
    }

    const depth = Math.max(
      ...volumeEditData.slice(230, 370).map((value) => value ?? 0),
    );
    expect(depth).toBeGreaterThan(0.9);
    expect(depth).toBeLessThan(1.1);
  });
});
