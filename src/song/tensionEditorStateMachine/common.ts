import type { ComputedRef, Ref } from "vue";
import type { StateDefinitions } from "../stateMachine";
import type { VolumeEditableFrameRange } from "../volumeEditRanges";
import type { Store } from "@/store";
import type { TrackId } from "@/type/preload";

/** 編集データの1フレーム分の値。nullは未編集のフレームを表す。 */
export type TensionEditValue = number | null;

export type PositionOnTensionEditor = {
  readonly frame: number;
  readonly value: number;
};

export type TensionEditorInput =
  | {
      readonly type: "pointerEvent";
      readonly targetArea: "TensionEditorArea";
      readonly pointerEvent: PointerEvent;
      readonly pointerInfo: PositionOnTensionEditor;
    }
  | {
      readonly type: "pointerEvent";
      readonly targetArea: "Window";
      readonly pointerEvent: PointerEvent;
      readonly pointerInfo: PositionOnTensionEditor;
    };

export type TensionPreviewEdit =
  | { type: "draw"; data: number[]; startFrame: number }
  | { type: "erase"; startFrame: number; frameLength: number };

export type TensionEditorPreviewMode = "IDLE" | "DRAW" | "ERASE";

export type TensionEditorPartialStore = {
  readonly state: Pick<Store["state"], "sequencerTensionTool">;
  readonly getters: Pick<Store["getters"], "SELECTED_TRACK_ID">;
  readonly actions: Pick<
    Store["actions"],
    "COMMAND_SET_TENSION_EDIT_DATA" | "COMMAND_ERASE_TENSION_EDIT_DATA"
  >;
};

export type TensionEditorContext = {
  readonly previewEdit: Ref<TensionPreviewEdit | undefined>;
  readonly previewMode: Ref<TensionEditorPreviewMode>;
  readonly selectedTrackId: ComputedRef<TrackId>;
  readonly getEditableFrameRanges: () => readonly VolumeEditableFrameRange[];
  /** エディター上のポインタ位置が示す値を、編集データに保存する編集値へ変換する */
  readonly toStoredValue: (value: number) => number;
  readonly store: TensionEditorPartialStore;
};

export type TensionEditorIdleStateId = "drawTensionIdle" | "eraseTensionIdle";

export type TensionEditorStateDefinitions = StateDefinitions<
  [
    {
      id: "drawTensionIdle";
      factoryArgs: undefined;
    },
    {
      id: "eraseTensionIdle";
      factoryArgs: undefined;
    },
    {
      id: "drawTension";
      factoryArgs: {
        startPosition: PositionOnTensionEditor;
        targetTrackId: TrackId;
        returnStateId: TensionEditorIdleStateId;
      };
    },
    {
      id: "eraseTension";
      factoryArgs: {
        startPosition: PositionOnTensionEditor;
        targetTrackId: TrackId;
        returnStateId: TensionEditorIdleStateId;
      };
    },
  ]
>;
