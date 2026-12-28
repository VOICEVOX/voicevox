import type {
  TensionEditorStateDefinitions,
  TensionEditorInput,
  TensionEditorContext,
} from "../common";
import type { SetNextState, State } from "../../stateMachine";
import { getButton } from "../../viewHelper";

/**
 * 消去ツールでの待機状態。
 */
export class EraseTensionIdleState implements State<
  TensionEditorStateDefinitions,
  TensionEditorInput,
  TensionEditorContext
> {
  readonly id = "eraseTensionIdle";

  onEnter() {}

  process({
    input,
    context,
    setNextState,
  }: {
    input: TensionEditorInput;
    context: TensionEditorContext;
    setNextState: SetNextState<TensionEditorStateDefinitions>;
  }) {
    if (input.type !== "pointerEvent") {
      return;
    }
    if (input.targetArea !== "TensionEditorArea") {
      return;
    }

    const { pointerEvent, pointerInfo } = input;

    if (
      pointerEvent.type === "pointerdown" &&
      getButton(pointerEvent) === "LEFT_BUTTON"
    ) {
      setNextState("eraseTension", {
        startPosition: pointerInfo,
        targetTrackId: context.selectedTrackId.value,
        returnStateId: this.id,
      });
    }
  }

  onExit() {}
}
