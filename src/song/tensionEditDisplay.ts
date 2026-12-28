import type { TensionPreviewEdit } from "./tensionEditorStateMachine/common";
import type { VolumeEditableFrameRange } from "./volumeEditRanges";
import type { TensionEditValue } from "@/domain/project/type";
import { ExhaustiveError } from "@/type/utility";

/**
 * 保存されている編集データに操作中のプレビューを重ねて、表示する編集値をフレームごとに返す。
 * 編集可能区間の外のフレームはnull、編集可能区間の中の未編集のフレームは0で表す。
 * editableRangesは開始フレーム順にソート済みであること。
 */
export const buildTensionEffectiveValues = ({
  editData,
  previewEdit,
  editableRanges,
}: {
  editData: readonly TensionEditValue[];
  previewEdit: TensionPreviewEdit | undefined;
  editableRanges: readonly VolumeEditableFrameRange[];
}) => {
  const getEditValue = (frame: number): TensionEditValue => {
    if (previewEdit != undefined) {
      switch (previewEdit.type) {
        case "draw": {
          const indexInPreview = frame - previewEdit.startFrame;
          if (indexInPreview >= 0 && indexInPreview < previewEdit.data.length) {
            return previewEdit.data[indexInPreview];
          }
          break;
        }
        case "erase": {
          const previewEndFrame =
            previewEdit.startFrame + previewEdit.frameLength;
          if (frame >= previewEdit.startFrame && frame < previewEndFrame) {
            return null;
          }
          break;
        }
        default:
          throw new ExhaustiveError(previewEdit);
      }
    }
    return frame < editData.length ? editData[frame] : null;
  };

  const lastRangeEndFrame = editableRanges.at(-1)?.endFrame ?? 0;
  const effectiveValues = new Array<TensionEditValue>(lastRangeEndFrame).fill(
    null,
  );
  for (const range of editableRanges) {
    for (let frame = range.startFrame; frame < range.endFrame; frame++) {
      effectiveValues[frame] = getEditValue(frame) ?? 0;
    }
  }
  return effectiveValues;
};
