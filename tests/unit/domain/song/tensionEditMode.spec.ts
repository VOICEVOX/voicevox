import { describe, expect, it } from "vitest";
import { MAX_TENSION, MIN_TENSION } from "@/song/domain";
import { tensionEditMode } from "@/song/tensionEditMode";

const { valueScale, toStoredValue } = tensionEditMode;

describe("tensionEditMode", () => {
  it("縦軸の下端をテンションの最小値、上端を最大値にする", () => {
    expect(valueScale.normalizedYToValue(0)).toBe(MIN_TENSION);
    expect(valueScale.normalizedYToValue(0.5)).toBe(
      (MIN_TENSION + MAX_TENSION) / 2,
    );
    expect(valueScale.normalizedYToValue(1)).toBe(MAX_TENSION);
  });

  it("縦軸の外の高さは、縦軸の端の値にする", () => {
    expect(valueScale.normalizedYToValue(-0.5)).toBe(MIN_TENSION);
    expect(valueScale.normalizedYToValue(1.5)).toBe(MAX_TENSION);
  });

  it("テンションを縦軸の高さに変換する", () => {
    expect(valueScale.valueToNormalizedY(MIN_TENSION)).toBe(0);
    expect(valueScale.valueToNormalizedY((MIN_TENSION + MAX_TENSION) / 2)).toBe(
      0.5,
    );
    expect(valueScale.valueToNormalizedY(MAX_TENSION)).toBe(1);
  });

  it("範囲の外のテンションは、縦軸の端の高さにする", () => {
    expect(valueScale.valueToNormalizedY(MIN_TENSION - 1)).toBe(0);
    expect(valueScale.valueToNormalizedY(MAX_TENSION + 1)).toBe(1);
  });

  it("テンションを符号付きのラベルに整形する", () => {
    expect(valueScale.formatValueLabel(0.5)).toBe("+0.50");
    expect(valueScale.formatValueLabel(-0.5)).toBe("-0.50");
    expect(valueScale.formatValueLabel(0)).toBe("0.00");
    expect(valueScale.formatValueLabel(-0.004)).toBe("0.00");
  });

  it("保存する値をテンションの範囲に収める", () => {
    expect(toStoredValue(1.23)).toBe(1.23);
    expect(toStoredValue(MAX_TENSION + 0.1)).toBe(MAX_TENSION);
    expect(toStoredValue(MIN_TENSION - 0.1)).toBe(MIN_TENSION);
  });
});
