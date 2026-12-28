import { StateMachine } from "../stateMachine";
import type {
  TensionEditorStateDefinitions,
  TensionEditorInput,
  TensionEditorContext,
  TensionEditorIdleStateId,
} from "./common";
import { DrawTensionIdleState } from "./states/drawTensionIdleState";
import { EraseTensionIdleState } from "./states/eraseTensionIdleState";
import { DrawTensionState } from "./states/drawTensionState";
import { EraseTensionState } from "./states/eraseTensionState";

export const createTensionEditorStateMachine = (
  context: TensionEditorContext,
  initialState: TensionEditorIdleStateId,
) => {
  return new StateMachine<
    TensionEditorStateDefinitions,
    TensionEditorInput,
    TensionEditorContext
  >(
    {
      drawTensionIdle: () => new DrawTensionIdleState(),
      eraseTensionIdle: () => new EraseTensionIdleState(),
      drawTension: (args) => new DrawTensionState(args),
      eraseTension: (args) => new EraseTensionState(args),
    },
    context,
    initialState,
  );
};
