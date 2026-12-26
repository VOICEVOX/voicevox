import { computed, ref, shallowRef, watch } from "vue";
import type {
  TensionPreviewEdit,
  TensionEditorIdleStateId,
  TensionEditorPartialStore,
  TensionEditorPreviewMode,
  TensionEditorInput,
} from "@/song/tensionEditorStateMachine/common";
import type { TrackId } from "@/type/preload";
import { createTensionEditorStateMachine } from "@/song/tensionEditorStateMachine";
import type { VolumeEditableFrameRange } from "@/song/volumeEditRanges";
import { ExhaustiveError } from "@/type/utility";

export const useTensionEditorStateMachine = (
  store: TensionEditorPartialStore,
  options: {
    getEditableFrameRanges: () => readonly VolumeEditableFrameRange[];
    toStoredValue: (value: number) => number;
  },
) => {
  const refs = {
    // NOTE: data配列が大きくなるため、shallowRefで深いリアクティブ化を避ける
    // 値の変更通知は.valueへの再代入で行う
    previewEdit: shallowRef<TensionPreviewEdit | undefined>(undefined),
    previewMode: ref<TensionEditorPreviewMode>("IDLE"),
  };

  const selectedTrackId = computed<TrackId>(
    () => store.getters.SELECTED_TRACK_ID,
  );

  const idleStateId = computed<TensionEditorIdleStateId>(() => {
    const tool = store.state.sequencerTensionTool;
    switch (tool) {
      case "DRAW":
        return "drawTensionIdle";
      case "ERASE":
        return "eraseTensionIdle";
      default:
        throw new ExhaustiveError(tool);
    }
  });

  const stateMachine = createTensionEditorStateMachine(
    {
      ...refs,
      selectedTrackId,
      getEditableFrameRanges: options.getEditableFrameRanges,
      toStoredValue: options.toStoredValue,
      store,
    },
    idleStateId.value,
  );

  watch(idleStateId, (value) => {
    if (stateMachine.currentStateId !== value) {
      stateMachine.transitionTo(value, undefined);
    }
  });

  return {
    stateMachineProcess: (input: TensionEditorInput) => {
      stateMachine.process(input);
    },
    previewEdit: computed(() => refs.previewEdit.value),
    previewMode: computed(() => refs.previewMode.value),
  };
};
