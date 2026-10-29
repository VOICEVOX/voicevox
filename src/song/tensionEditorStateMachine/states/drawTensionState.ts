import type {
  TensionEditorStateDefinitions,
  TensionEditorInput,
  TensionEditorContext,
  PositionOnTensionEditor,
  TensionEditorIdleStateId,
} from "../common";
import type { SetNextState, State } from "../../stateMachine";
import { createArray, linearInterpolation } from "../../utility";
import { getButton } from "../../viewHelper";
import {
  countVolumeEditDataPoints,
  maskVolumeEditDataByEditableRanges,
} from "../../volumeEditRanges";
import type { TrackId } from "@/type/preload";

/**
 * 描画中の状態。
 */
export class DrawTensionState implements State<
  TensionEditorStateDefinitions,
  TensionEditorInput,
  TensionEditorContext
> {
  readonly id = "drawTension";

  private readonly cursorPosAtStart: PositionOnTensionEditor;
  private readonly trackId: TrackId;
  private readonly returnStateId: TensionEditorIdleStateId;

  private currentCursorPos: PositionOnTensionEditor;
  private applyPreview: boolean;

  private innerContext:
    | {
        previewRequestId: number;
        executePreviewProcess: boolean;
        prevCursorPos: PositionOnTensionEditor;
      }
    | undefined;

  constructor(args: {
    startPosition: PositionOnTensionEditor;
    targetTrackId: TrackId;
    returnStateId: TensionEditorIdleStateId;
  }) {
    this.cursorPosAtStart = args.startPosition;
    this.trackId = args.targetTrackId;
    this.returnStateId = args.returnStateId;
    this.currentCursorPos = this.cursorPosAtStart;
    this.applyPreview = false;
  }

  onEnter(context: TensionEditorContext) {
    context.previewEdit.value = {
      type: "draw",
      data: [context.toStoredValue(this.cursorPosAtStart.value)],
      startFrame: this.cursorPosAtStart.frame,
    };
    context.previewMode.value = "DRAW";

    const previewIfNeeded = () => {
      if (this.innerContext == undefined) {
        throw new Error("innerContext is undefined.");
      }
      if (this.innerContext.executePreviewProcess) {
        this.previewDraw(context);
        this.innerContext.executePreviewProcess = false;
      }
      this.innerContext.previewRequestId =
        requestAnimationFrame(previewIfNeeded);
    };
    const previewRequestId = requestAnimationFrame(previewIfNeeded);

    this.innerContext = {
      executePreviewProcess: false,
      previewRequestId,
      prevCursorPos: this.cursorPosAtStart,
    };
  }

  process({
    input,
    context,
    setNextState,
  }: {
    input: TensionEditorInput;
    context: TensionEditorContext;
    setNextState: SetNextState<TensionEditorStateDefinitions>;
  }) {
    if (this.innerContext == undefined) {
      throw new Error("innerContext is undefined.");
    }
    if (context.previewEdit.value == undefined) {
      throw new Error("previewEdit is undefined.");
    }
    if (context.previewEdit.value.type !== "draw") {
      throw new Error("previewEdit.type is not draw.");
    }

    if (input.type !== "pointerEvent") {
      return;
    }

    const { pointerEvent, pointerInfo, targetArea } = input;
    const mouseButton = getButton(pointerEvent);

    // 対象がWindow
    if (targetArea === "Window") {
      if (pointerEvent.type === "pointermove") {
        this.currentCursorPos = pointerInfo;
        this.innerContext.executePreviewProcess = true;
      } else if (
        (pointerEvent.type === "pointerup" && mouseButton === "LEFT_BUTTON") ||
        pointerEvent.type === "pointercancel"
      ) {
        // pointermoveのプレビュー処理が次のanimation frameを待っている場合でも、
        // 確定位置を取りこぼさないように同期的に反映する
        this.currentCursorPos = pointerInfo;
        this.previewDraw(context);
        this.innerContext.executePreviewProcess = false;

        // NOTE: ピッチ編集と同様
        // カーソルを動かさずにマウスのボタンを離したときに1フレームのみの変更になり、
        // 1フレームの変更は線として表示されないので、無視する
        const len = context.previewEdit.value.data.length;
        this.applyPreview = len >= 2;
        setNextState(this.returnStateId, undefined);
      }
    }

    // 対象がTensionEditorArea
    if (targetArea === "TensionEditorArea") {
      if (pointerEvent.type === "pointermove") {
        this.currentCursorPos = pointerInfo;
        this.innerContext.executePreviewProcess = true;
      }
    }
  }

  onExit(context: TensionEditorContext) {
    if (this.innerContext == undefined) {
      throw new Error("innerContext is undefined.");
    }
    if (context.previewEdit.value == undefined) {
      throw new Error("previewEdit is undefined.");
    }
    if (context.previewEdit.value.type !== "draw") {
      throw new Error("previewEdit.type is not draw.");
    }

    cancelAnimationFrame(this.innerContext.previewRequestId);
    this.innerContext = undefined;

    if (this.applyPreview) {
      const maskedPreviewData = maskVolumeEditDataByEditableRanges(
        {
          values: context.previewEdit.value.data,
          startFrame: context.previewEdit.value.startFrame,
        },
        context.getEditableFrameRanges(),
      );
      if (countVolumeEditDataPoints(maskedPreviewData) >= 2) {
        void context.store.actions.COMMAND_UPDATE_TENSION_EDIT_DATA_RANGE({
          tensionArray: maskedPreviewData,
          startFrame: context.previewEdit.value.startFrame,
          trackId: this.trackId,
        });
      }
    }

    context.previewEdit.value = undefined;
    context.previewMode.value = "IDLE";
  }

  private previewDraw(context: TensionEditorContext) {
    if (this.innerContext == undefined) {
      throw new Error("innerContext is undefined.");
    }
    if (context.previewEdit.value == undefined) {
      throw new Error("previewEdit.value is undefined.");
    }
    if (context.previewEdit.value.type !== "draw") {
      throw new Error("previewEdit.value.type is not draw.");
    }

    const { toStoredValue } = context;
    const cursorFrame = this.currentCursorPos.frame;
    const cursorValue = this.currentCursorPos.value;
    const prevCursorFrame = this.innerContext.prevCursorPos.frame;
    const prevCursorValue = this.innerContext.prevCursorPos.value;
    const tempPreviewEdit = {
      ...context.previewEdit.value,
      data: [...context.previewEdit.value.data],
    };

    // 開始フレームがカーソルフレームより後ろの場合は、カーソルフレームまで前方拡張
    if (tempPreviewEdit.startFrame > cursorFrame) {
      const prependLength = tempPreviewEdit.startFrame - cursorFrame;
      const fillValue =
        tempPreviewEdit.data.at(0) ?? toStoredValue(cursorValue);
      const prepend = createArray(prependLength, () => fillValue);
      tempPreviewEdit.data = prepend.concat(tempPreviewEdit.data);
      tempPreviewEdit.startFrame = cursorFrame;
    }

    // 最後のフレームがカーソルフレームより前の場合は、カーソルフレームまで後方拡張
    const lastFrame =
      tempPreviewEdit.startFrame + tempPreviewEdit.data.length - 1;
    if (lastFrame < cursorFrame) {
      const appendLength = cursorFrame - lastFrame;
      const fillValue =
        tempPreviewEdit.data.at(-1) ?? toStoredValue(cursorValue);
      tempPreviewEdit.data = tempPreviewEdit.data.concat(
        createArray(appendLength, () => fillValue),
      );
    }

    // NOTE: カーソル入力はrequestAnimationFrame単位で処理されるため、
    // 前回位置との間を補間してフレーム抜けによるギザつきを防ぐ。
    if (cursorFrame === prevCursorFrame) {
      const i = cursorFrame - tempPreviewEdit.startFrame;
      tempPreviewEdit.data[i] = toStoredValue(cursorValue);
    } else {
      const [startFrame, startValue, endFrame, endValue] =
        prevCursorFrame < cursorFrame
          ? [prevCursorFrame, prevCursorValue, cursorFrame, cursorValue]
          : [cursorFrame, cursorValue, prevCursorFrame, prevCursorValue];
      for (let i = startFrame; i <= endFrame; i++) {
        tempPreviewEdit.data[i - tempPreviewEdit.startFrame] = toStoredValue(
          linearInterpolation(startFrame, startValue, endFrame, endValue, i),
        );
      }
    }
    context.previewEdit.value = tempPreviewEdit;
    this.innerContext.prevCursorPos = this.currentCursorPos;
  }
}
