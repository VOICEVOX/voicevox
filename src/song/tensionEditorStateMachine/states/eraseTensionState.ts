import type {
  TensionEditorStateDefinitions,
  TensionEditorInput,
  TensionEditorContext,
  PositionOnTensionEditor,
  TensionEditorIdleStateId,
} from "../common";
import type { SetNextState, State } from "../../stateMachine";
import { getButton } from "../../viewHelper";
import { getOverlappingVolumeEditableFrameRanges } from "../../volumeEditRanges";
import type { TrackId } from "@/type/preload";

/**
 * 消去中の状態。
 */
export class EraseTensionState implements State<
  TensionEditorStateDefinitions,
  TensionEditorInput,
  TensionEditorContext
> {
  readonly id = "eraseTension";

  private readonly cursorPosAtStart: PositionOnTensionEditor;
  private readonly trackId: TrackId;
  private readonly returnStateId: TensionEditorIdleStateId;

  private currentCursorPos: PositionOnTensionEditor;
  private applyPreview: boolean;

  private innerContext:
    | {
        previewRequestId: number;
        executePreviewProcess: boolean;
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
      type: "erase",
      startFrame: this.cursorPosAtStart.frame,
      frameLength: 1,
    };
    context.previewMode.value = "ERASE";

    const previewIfNeeded = () => {
      if (this.innerContext == undefined) {
        throw new Error("innerContext is undefined.");
      }
      if (this.innerContext.executePreviewProcess) {
        this.previewErase(context);
        this.innerContext.executePreviewProcess = false;
      }
      this.innerContext.previewRequestId =
        requestAnimationFrame(previewIfNeeded);
    };
    const previewRequestId = requestAnimationFrame(previewIfNeeded);

    this.innerContext = {
      executePreviewProcess: false,
      previewRequestId,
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
    if (context.previewEdit.value.type !== "erase") {
      throw new Error("previewEdit.type is not erase.");
    }

    if (input.type === "pointerEvent") {
      const { pointerEvent, pointerInfo, targetArea } = input;
      const mouseButton = getButton(pointerEvent);

      if (targetArea === "Window") {
        if (pointerEvent.type === "pointermove") {
          this.currentCursorPos = pointerInfo;
          this.innerContext.executePreviewProcess = true;
        } else if (
          (pointerEvent.type === "pointerup" &&
            mouseButton === "LEFT_BUTTON") ||
          pointerEvent.type === "pointercancel"
        ) {
          // pointermoveのプレビュー処理が次のanimation frameを待っている場合でも、
          // 確定位置を取りこぼさないように同期的に反映する
          this.currentCursorPos = pointerInfo;
          this.previewErase(context);
          this.innerContext.executePreviewProcess = false;

          this.applyPreview = true;
          setNextState(this.returnStateId, undefined);
        }
      } else if (
        targetArea === "TensionEditorArea" &&
        pointerEvent.type === "pointermove"
      ) {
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
    if (context.previewEdit.value.type !== "erase") {
      throw new Error("previewEdit.type is not erase.");
    }

    cancelAnimationFrame(this.innerContext.previewRequestId);
    this.innerContext = undefined;

    if (this.applyPreview) {
      const overlaps = getOverlappingVolumeEditableFrameRanges(
        context.previewEdit.value.startFrame,
        context.previewEdit.value.frameLength,
        context.getEditableFrameRanges(),
      );
      if (overlaps.length > 0) {
        void context.store.actions.COMMAND_ERASE_TENSION_EDIT_DATA({
          ranges: overlaps,
          trackId: this.trackId,
        });
      }
    }

    context.previewEdit.value = undefined;
    context.previewMode.value = "IDLE";
  }

  private previewErase(context: TensionEditorContext) {
    if (context.previewEdit.value == undefined) {
      throw new Error("previewEdit.value is undefined.");
    }
    if (context.previewEdit.value.type !== "erase") {
      throw new Error("previewEdit.value.type is not erase.");
    }

    const cursorFrame = this.currentCursorPos.frame;
    const temp = { ...context.previewEdit.value };

    // 開始フレームがカーソルフレームより後ろの場合は、カーソルフレームまでの長さを追加する
    if (temp.startFrame > cursorFrame) {
      temp.frameLength += temp.startFrame - cursorFrame;
      temp.startFrame = cursorFrame;
    }

    // 最後のフレームがカーソルフレームより前の場合は、カーソルフレームまでの長さを追加する
    const lastFrame = temp.startFrame + temp.frameLength - 1;
    if (lastFrame < cursorFrame) {
      temp.frameLength += cursorFrame - lastFrame;
    }

    context.previewEdit.value = temp;
  }
}
