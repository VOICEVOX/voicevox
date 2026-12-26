import { MAX_TENSION, MIN_TENSION } from "./domain";
import { clamp, round } from "./utility";

/**
 * テンションのエディターの縦軸の目盛り。
 * normalizedYは、エディターの下端を0、上端を1とする高さ。
 */
export type TensionValueScale = {
  normalizedYToValue: (normalizedY: number) => number;
  valueToNormalizedY: (value: number) => number;
  /** ツールチップなどに表示する値を整形する */
  formatValueLabel: (value: number) => string;
};

/**
 * テンションの編集の入力と表示の定義。
 */
export type TensionEditMode = {
  /**
   * 編集値の解釈と対になる目盛り。
   * モードごとに有効な目盛りは1つなので、不正な組み合わせを防ぐためモード側が持つ。
   */
  valueScale: TensionValueScale;
  /**
   * エディター上のポインタ位置が示す値を、編集データに保存する編集値へ変換する。
   */
  toStoredValue: (value: number) => number;
};

const normalizedYToValue = (normalizedY: number) => {
  if (!Number.isFinite(normalizedY)) {
    throw new Error("normalizedY must be finite.");
  }
  const clampedY = clamp(normalizedY, 0, 1);
  return MIN_TENSION + clampedY * (MAX_TENSION - MIN_TENSION);
};

const valueToNormalizedY = (value: number) => {
  if (!Number.isFinite(value)) {
    throw new Error("value must be finite.");
  }
  const clampedValue = clamp(value, MIN_TENSION, MAX_TENSION);
  return (clampedValue - MIN_TENSION) / (MAX_TENSION - MIN_TENSION);
};

const formatValueLabel = (value: number) => {
  const roundedValue = round(value, 2);
  const text = roundedValue.toFixed(2);
  return roundedValue > 0 ? `+${text}` : text;
};

/** 縦軸の全体をテンションの最小値から最大値までに割り当てる目盛り。 */
const tensionValueScale: TensionValueScale = {
  normalizedYToValue,
  valueToNormalizedY,
  formatValueLabel,
};

/**
 * テンションの編集モード。
 * 編集値はテンションそのものとして保存する。
 */
export const tensionEditMode: TensionEditMode = {
  valueScale: tensionValueScale,
  // ポインタの位置から計算した値が、丸め誤差で編集データとして保存できる範囲の外に出ないようにする
  toStoredValue: (value) => clamp(value, MIN_TENSION, MAX_TENSION),
};
