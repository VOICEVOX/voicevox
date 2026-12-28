import { ref } from "vue";
import type { Ref } from "vue";
import { VOLUME_EDITOR_LAYOUT } from "../SequencerVolumeEditor/style";
import {
  onMountedOrActivated,
  onUnmountedOrDeactivated,
} from "@/composables/onMountOrActivate";
import type { Tempo } from "@/domain/project/type";
import type { TensionValueScale } from "@/song/tensionEditMode";
import { tickToSecond } from "@/song/music";
import { baseXToTick, type ViewportInfo } from "@/song/viewHelper";
import { assertNonNullable, ExhaustiveError } from "@/type/utility";

type ReadonlyRef<T> = Readonly<Pick<Ref<T>, "value">>;

/**
 * ポインタが指すフレームと値、エディター内の座標。
 */
export type TensionEditorPointerInfo = {
  readonly frame: number;
  readonly value: number;
  readonly x: number;
  readonly y: number;
};

/**
 * ポインタがエディターの上にあるかと、最後にポインタイベントを受けたときの位置。
 * UNKNOWNは、まだポインタイベントを1つも受けていない状態。
 * 目盛りの列や、エディターに重なる要素の上にあるときはOUTSIDEになる。
 */
export type TensionEditorPointerState =
  | { readonly type: "UNKNOWN" }
  | {
      readonly type: "OUTSIDE";
      readonly pointerInfo: TensionEditorPointerInfo;
    }
  | {
      readonly type: "INSIDE";
      readonly pointerInfo: TensionEditorPointerInfo;
    };

export type TensionEditorPointerEvent = {
  readonly pointerEvent: PointerEvent;
  readonly targetArea: "TensionEditorArea" | "Window";
  readonly pointerInfo: TensionEditorPointerInfo;
};

export const useTensionEditorPointerInput = (options: {
  canvasContainer: ReadonlyRef<HTMLElement | null>;
  viewportInfo: ReadonlyRef<ViewportInfo>;
  tempos: ReadonlyRef<readonly Tempo[]>;
  tpqn: ReadonlyRef<number>;
  frameRate: ReadonlyRef<number>;
  valueScale: ReadonlyRef<TensionValueScale>;
  onPointerEvent: (event: TensionEditorPointerEvent) => void;
}) => {
  const { canvasContainer } = options;

  // getBoundingClientRectは呼ぶたびにブラウザのレイアウト再計算を発生させることがあり、
  // pointermoveの頻度で呼ぶとドラッグ中の描画がカクつくため、取得済みの矩形を使い回す
  let viewportRectCache:
    { left: number; top: number; width: number; height: number } | undefined;

  const getViewportRect = () => {
    const rect =
      viewportRectCache ?? canvasContainer.value?.getBoundingClientRect();
    assertNonNullable(rect, "editor viewport element is null.");
    if (rect.width <= 0 || rect.height <= 0) {
      throw new Error("editor viewport size is invalid.");
    }
    return rect;
  };

  const updateViewportRectCache = () => {
    const containerElement = canvasContainer.value;
    assertNonNullable(containerElement, "editor viewport element is null.");
    const rect = containerElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    viewportRectCache = {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
  };

  const computeViewportPointerInfo = (
    pointerEvent: PointerEvent,
  ): TensionEditorPointerInfo => {
    const rect = getViewportRect();
    const localX = pointerEvent.clientX - rect.left;
    const localY = pointerEvent.clientY - rect.top;

    const timelineX =
      options.viewportInfo.value.offsetX -
      VOLUME_EDITOR_LAYOUT.keyColumnWidthPx +
      localX;
    const baseX = Math.max(0, timelineX) / options.viewportInfo.value.scaleX;
    const ticks = baseXToTick(baseX, options.tpqn.value);
    const seconds = tickToSecond(
      ticks,
      options.tempos.value,
      options.tpqn.value,
    );
    const frame = Math.max(0, Math.round(seconds * options.frameRate.value));

    const normalizedY = 1 - localY / rect.height;
    const value = options.valueScale.value.normalizedYToValue(normalizedY);

    return {
      frame,
      value,
      x: localX,
      y: localY,
    };
  };

  const pointerState = ref<TensionEditorPointerState>({
    type: "UNKNOWN",
  });

  const onPointerDown = (event: PointerEvent) => {
    updateViewportRectCache();
    const pointerInfo = computeViewportPointerInfo(event);
    pointerState.value = { type: "INSIDE", pointerInfo };
    options.onPointerEvent({
      pointerEvent: event,
      targetArea: "TensionEditorArea",
      pointerInfo,
    });
  };

  const onPointerMove = (event: PointerEvent) => {
    const pointerInfo = computeViewportPointerInfo(event);
    pointerState.value = { type: "INSIDE", pointerInfo };
    options.onPointerEvent({
      pointerEvent: event,
      targetArea: "TensionEditorArea",
      pointerInfo,
    });
  };

  const onPointerLeave = (event: PointerEvent) => {
    const pointerInfo = computeViewportPointerInfo(event);
    pointerState.value = { type: "OUTSIDE", pointerInfo };
    options.onPointerEvent({
      pointerEvent: event,
      targetArea: "TensionEditorArea",
      pointerInfo,
    });
  };

  const onPointerUp = (event: PointerEvent) => {
    const pointerInfo = computeViewportPointerInfo(event);
    pointerState.value = { type: "INSIDE", pointerInfo };
    options.onPointerEvent({
      pointerEvent: event,
      targetArea: "TensionEditorArea",
      pointerInfo,
    });
  };

  // windowで受けたイベントからは、エディターの上にあるかは分からない。
  // エディターの上で起きたイベントはwindowより先に受けるので、
  // その時点でINSIDEになっていなければ外にある
  const onWindowPointerEvent = (event: PointerEvent) => {
    const pointerInfo = computeViewportPointerInfo(event);
    const currentState = pointerState.value;
    switch (currentState.type) {
      case "UNKNOWN":
      case "OUTSIDE":
        pointerState.value = { type: "OUTSIDE", pointerInfo };
        break;
      case "INSIDE":
        pointerState.value = { type: "INSIDE", pointerInfo };
        break;
      default:
        throw new ExhaustiveError(currentState);
    }
    options.onPointerEvent({
      pointerEvent: event,
      targetArea: "Window",
      pointerInfo,
    });
  };

  onMountedOrActivated(() => {
    window.addEventListener("pointermove", onWindowPointerEvent);
    window.addEventListener("pointerup", onWindowPointerEvent);
    window.addEventListener("pointercancel", onWindowPointerEvent);
  });

  onUnmountedOrDeactivated(() => {
    window.removeEventListener("pointermove", onWindowPointerEvent);
    window.removeEventListener("pointerup", onWindowPointerEvent);
    window.removeEventListener("pointercancel", onWindowPointerEvent);
  });

  return {
    pointerState,
    updateViewportRectCache,
    onPointerDown,
    onPointerUp,
    onPointerMove,
    onPointerLeave,
  };
};
