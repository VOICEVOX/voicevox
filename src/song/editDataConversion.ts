/**
 * テンポを変更したときに、フレームごとの値の配列で持っている編集データを、
 * 変更後のテンポに合わせて変換する処理。
 */

import { VALUE_INDICATING_NO_DATA } from "./domain";
import { secondToTick, tickToSecond } from "./music";
import { catmullRomInterpolation, createArray } from "./utility";
import type { Tempo, VolumeEditValue } from "@/domain/project/type";

/** tickと秒を相互に変換するための情報 */
export type TempoMap = {
  readonly tempos: readonly Tempo[];
  readonly tpqn: number;
};

type ConversionArgs = {
  oldTempoMap: TempoMap;
  newTempoMap: TempoMap;
  frameRate: number;
};

/** 補間を行うスケールと、元のスケールとの変換 */
type InterpolationScale = {
  fromValue: (value: number) => number;
  toValue: (scaledValue: number) => number;
};

const logScale: InterpolationScale = { fromValue: Math.log, toValue: Math.exp };

const linearScale: InterpolationScale = {
  fromValue: (value) => value,
  toValue: (scaledValue) => scaledValue,
};

/**
 * フレームの位置を、tickでの位置が同じになるように、別のテンポでのフレームの位置に変換する。
 */
const convertFramePosition = (
  framePosition: number,
  from: TempoMap,
  to: TempoMap,
  frameRate: number,
) => {
  const ticks = secondToTick(framePosition / frameRate, from.tempos, from.tpqn);
  return tickToSecond(ticks, to.tempos, to.tpqn) * frameRate;
};

/**
 * フレームごとの値から、指定された位置の値を求める。データが無い位置ではundefinedを返す。
 */
const sampleFramewiseValues = (
  values: readonly (number | undefined)[],
  framePosition: number,
  scale: InterpolationScale,
) => {
  const nearestFrame = Math.round(framePosition);
  // 浮動小数点の誤差しかずれていない場合は、元の値をそのまま使う。
  // テンポの変更の影響を受けない区間の値がわずかに変わり、再合成されるのを防ぐため。
  if (Math.abs(framePosition - nearestFrame) < 1e-6) {
    return values[nearestFrame];
  }

  const prevFrame = Math.floor(framePosition);
  const prevValue = values[prevFrame];
  const nextValue = values[prevFrame + 1];
  if (prevValue == undefined || nextValue == undefined) {
    return values[nearestFrame];
  }

  const y1 = scale.fromValue(prevValue);
  const y2 = scale.fromValue(nextValue);
  const beforePrevValue = values[prevFrame - 1];
  const afterNextValue = values[prevFrame + 2];
  // 編集データの端では、外側の点を直線で延長して補う
  const y0 =
    beforePrevValue != undefined
      ? scale.fromValue(beforePrevValue)
      : 2 * y1 - y2;
  const y3 =
    afterNextValue != undefined ? scale.fromValue(afterNextValue) : 2 * y2 - y1;
  return scale.toValue(
    catmullRomInterpolation(y0, y1, y2, y3, framePosition - prevFrame),
  );
};

const convertFramewiseValues = (
  values: readonly (number | undefined)[],
  scale: InterpolationScale,
  { oldTempoMap, newTempoMap, frameRate }: ConversionArgs,
) => {
  if (values.length === 0) {
    return [];
  }
  // 各フレームの値は、フレームの位置の前後0.5フレームの区間を占めるものとして扱う
  const newLength = Math.ceil(
    convertFramePosition(
      values.length - 0.5,
      oldTempoMap,
      newTempoMap,
      frameRate,
    ),
  );
  return createArray(newLength, (newFrame) => {
    const oldFramePosition = convertFramePosition(
      newFrame,
      newTempoMap,
      oldTempoMap,
      frameRate,
    );
    return sampleFramewiseValues(values, oldFramePosition, scale);
  });
};

/**
 * ピッチ編集データを、変更後のテンポに合わせて変換する。
 */
export const convertPitchEditDataForTempoChange = (
  pitchEditData: readonly number[],
  args: ConversionArgs,
): number[] => {
  const values = pitchEditData.map((value) =>
    value === VALUE_INDICATING_NO_DATA ? undefined : value,
  );
  return convertFramewiseValues(values, logScale, args).map(
    (value) => value ?? VALUE_INDICATING_NO_DATA,
  );
};

/**
 * ボリューム編集データを、変更後のテンポに合わせて変換する。
 */
export const convertVolumeEditDataForTempoChange = (
  volumeEditData: readonly VolumeEditValue[],
  args: ConversionArgs,
): VolumeEditValue[] => {
  const values = volumeEditData.map((value) => value ?? undefined);
  // 単位がdBなので、そのままの値で補間する
  return convertFramewiseValues(values, linearScale, args).map(
    (value) => value ?? null,
  );
};
