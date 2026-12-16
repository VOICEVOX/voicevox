<template>
  <div
    ref="canvasContainer"
    class="tension-editor"
    :class="cursorClass"
    @wheel="onWheel"
  >
    <div class="tension-time-grid" aria-hidden="true">
      <slot name="grid" />
      <div class="tension-lane-notes">
        <div
          v-for="note in laneNotes"
          :key="note.id"
          class="tension-lane-note-tick"
          :class="{ active: note.active }"
          :style="{ left: `${Math.round(note.x) - 1}px` }"
        />
        <div
          v-for="note in laneNotes"
          :key="note.id"
          class="tension-lane-note"
          :class="{ active: note.active }"
          :style="{ left: `${note.x}px`, width: `${note.width}px` }"
        >
          <span v-if="note.width >= VOLUME_EDITOR_LAYOUT.lyricMinWidthPx">{{
            note.lyric
          }}</span>
        </div>
      </div>
    </div>
    <canvas ref="canvas" class="tension-editor-canvas" />
    <div
      class="tension-editor-area"
      @pointerdown="onPointerDown"
      @pointerup="onPointerUp"
      @pointermove="onPointerMove"
      @pointerleave="onPointerLeave"
    ></div>
    <Tooltip :state="tooltipState" :viewportWidth :viewportHeight />
    <div class="tension-grid-labels" aria-hidden="true">
      <div class="tension-grid-label" :style="{ top: zeroLinePosition }">0</div>
    </div>
    <ContextMenu
      ref="contextMenu"
      :menudata="contextMenuData"
      :uiLocked="props.uiLocked"
    />
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  toRaw,
  toRef,
  watch,
} from "vue";
import Tooltip from "../SequencerVolumeEditor/Tooltip.vue";
import {
  createVolumeEditorPixiRenderer,
  VolumeEditorRenderer,
  type PointedEditableRangeHighlight,
  type PointedVolumeValueIndicator,
  type VolumeEditorBaseXRange,
} from "../SequencerVolumeEditor/renderer";
import { VOLUME_EDITOR_LAYOUT } from "../SequencerVolumeEditor/style";
import {
  useTensionEditorPointerInput,
  type TensionEditorPointerEvent,
} from "./useTensionEditorPointerInput";
import ContextMenu, {
  type ContextMenuItemData,
} from "@/components/Menu/ContextMenu/Presentation.vue";
import type { Note, Tempo } from "@/domain/project/type";
import type { TensionValueScale } from "@/song/tensionEditMode";
import type {
  TensionEditValue,
  TensionEditorPreviewMode,
} from "@/song/tensionEditorStateMachine/common";
import { secondToTick } from "@/song/music";
import {
  getXInBorderBox,
  tickToBaseX,
  type CursorState,
  type ViewportInfo,
} from "@/song/viewHelper";
import { createThemeColorResolver } from "@/song/graphics/cssColor";
import { buildVolumeSegments } from "@/song/graphics/volumeLine";
import {
  findVolumeEditableFrameRange,
  type VolumeEditableFrameRange,
  type VolumeEditFrameRange,
} from "@/song/volumeEditRanges";
import type { TensionEditTool } from "@/store/type";
import { isOnCommandOrCtrlKeyDown } from "@/store/utility";
import { assertNonNullable, ExhaustiveError } from "@/type/utility";

defineOptions({
  name: "SequencerTensionEditorPresentation",
});

const props = defineProps<{
  viewportInfo: ViewportInfo;
  effectiveFramewise: readonly TensionEditValue[];
  notes: readonly Note[];
  previewEraseRanges: readonly VolumeEditFrameRange[];
  tempos: Tempo[];
  tpqn: number;
  editorFrameRate: number;
  previewMode: TensionEditorPreviewMode;
  editableFrameRanges: readonly VolumeEditableFrameRange[];
  tool: TensionEditTool;
  isDark: boolean;
  uiLocked: boolean;
  valueScale: TensionValueScale;
}>();

const emit = defineEmits<{
  pointerEvent: [event: TensionEditorPointerEvent];
  "update:tool": [tool: TensionEditTool];
  panTimeline: [deltaX: number];
  zoomTimeline: [anchorX: number, deltaY: number];
}>();

// テンション0の高さ
const baselineNormalizedY = computed(() =>
  props.valueScale.valueToNormalizedY(0),
);

const zeroLinePosition = computed(
  () => `${(1 - baselineNormalizedY.value) * 100}%`,
);

const resolveTensionEditorColors = createThemeColorResolver({
  line: "--scheme-color-song-tension-line",
  hovered: "--scheme-color-song-tension-line-hover",
  editing: "--scheme-color-song-tension-line-editing",
  areaContainer: "--scheme-color-song-tension-area-container",
  erasePreviewOverlay: "--scheme-color-song-tension-erase-preview",
  zeroLine: "--scheme-color-song-tension-zero-line",
  hoverPoint: "--scheme-color-song-tension-indicator",
  guide: "--scheme-color-song-tension-value-guide-line",
});

const canvasContainer = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const contextMenu = ref<InstanceType<typeof ContextMenu>>();

// エディター全体（目盛りの列を含む）の寸法。マウントしたときと、リサイズしたときに測る
const viewportWidth = ref<number>();
const viewportHeight = ref<number>();

const frameToTick = (frame: number) => {
  const seconds = frame / props.editorFrameRate;
  return secondToTick(seconds, toRaw(props.tempos), props.tpqn);
};

const frameToBaseX = (frame: number) =>
  tickToBaseX(frameToTick(frame), props.tpqn);

const {
  pointerState,
  updateViewportRectCache,
  onPointerDown,
  onPointerUp,
  onPointerMove,
  onPointerLeave,
} = useTensionEditorPointerInput({
  canvasContainer,
  viewportInfo: toRef(() => props.viewportInfo),
  tempos: toRef(() => props.tempos),
  tpqn: toRef(() => props.tpqn),
  frameRate: toRef(() => props.editorFrameRate),
  valueScale: toRef(() => props.valueScale),
  onPointerEvent: (event) => emit("pointerEvent", event),
});

// ポインタのフレーム。待機中は、ポインタがエディターの上にあるときだけ返す。
// ポインタを縦に動かしたときに後段の計算が走らないように、フレームだけを取り出す
const pointedFrame = computed(() => {
  switch (props.previewMode) {
    case "IDLE":
      if (pointerState.value.type !== "INSIDE") {
        return undefined;
      }
      return pointerState.value.pointerInfo.frame;
    case "DRAW":
    case "ERASE":
      // ドラッグはエディターの上のpointerdownで始まり、そのときに位置を記録するので、
      // 位置が分からないままドラッグ中になることは無い
      if (pointerState.value.type === "UNKNOWN") {
        throw new Error("pointer position is unknown while dragging.");
      }
      return pointerState.value.pointerInfo.frame;
    default:
      throw new ExhaustiveError(props.previewMode);
  }
});

// ポインタのフレームを含む編集可能区間
const pointedEditableRange = computed(() => {
  const frame = pointedFrame.value;
  if (frame == undefined) {
    return undefined;
  }
  return findVolumeEditableFrameRange(frame, props.editableFrameRanges);
});

const tooltipState = computed(() => {
  if (props.uiLocked) {
    return undefined;
  }
  switch (props.previewMode) {
    case "IDLE": {
      if (
        pointerState.value.type !== "INSIDE" ||
        pointedEditableRange.value == undefined
      ) {
        return undefined;
      }
      // ホバー中は、そのフレームの今のカーブの値を示す
      const value =
        props.effectiveFramewise[pointerState.value.pointerInfo.frame];
      if (value == null) {
        return undefined;
      }
      return {
        value: props.valueScale.formatValueLabel(value),
        pointerX: pointerState.value.pointerInfo.x,
        pointerY: pointerState.value.pointerInfo.y,
      };
    }
    case "DRAW": {
      if (pointerState.value.type === "UNKNOWN") {
        throw new Error("pointer position is unknown while dragging.");
      }
      if (pointedEditableRange.value == undefined) {
        return undefined;
      }
      // 描画中は、書き込む値を示す
      const value = pointerState.value.pointerInfo.value;
      return {
        value: props.valueScale.formatValueLabel(value),
        pointerX: pointerState.value.pointerInfo.x,
        pointerY: pointerState.value.pointerInfo.y,
      };
    }
    case "ERASE":
      return undefined;
    default:
      throw new ExhaustiveError(props.previewMode);
  }
});

// 描画ツールのとき、ポインタのある編集可能区間を強調する
const pointedEditableRangeHighlight = computed<
  PointedEditableRangeHighlight | undefined
>(() => {
  const range = pointedEditableRange.value;
  if (props.uiLocked || range == undefined) {
    return undefined;
  }
  const baseXRange = {
    startBaseX: frameToBaseX(range.startFrame),
    endBaseX: frameToBaseX(range.endFrame),
  };
  switch (props.previewMode) {
    case "IDLE":
      switch (props.tool) {
        case "DRAW":
          return { range: baseXRange, phase: "HOVER" };
        case "ERASE":
          return undefined;
        default:
          throw new ExhaustiveError(props.tool);
      }
    case "DRAW":
      return { range: baseXRange, phase: "EDITING" };
    case "ERASE":
      return undefined;
    default:
      throw new ExhaustiveError(props.previewMode);
  }
});

// 表示と編集結果がずれないように、値を示す位置は、ポインタの画面上の座標ではなく、ポインタのフレームとそのフレームで示す値から決める
const pointedValueIndicator = computed<PointedVolumeValueIndicator | undefined>(
  () => {
    if (props.uiLocked) {
      return undefined;
    }
    switch (props.previewMode) {
      case "IDLE": {
        switch (props.tool) {
          case "DRAW":
            break;
          case "ERASE":
            return undefined;
          default:
            throw new ExhaustiveError(props.tool);
        }
        const frame = pointedFrame.value;
        if (frame == undefined || pointedEditableRange.value == undefined) {
          return undefined;
        }
        const value = props.effectiveFramewise[frame];
        if (value == null) {
          return undefined;
        }
        // ホバー中は、そのフレームの今の値を示す
        return {
          baseX: frameToBaseX(frame),
          normalizedY: props.valueScale.valueToNormalizedY(value),
          phase: "HOVER",
        };
      }
      case "DRAW": {
        if (pointerState.value.type === "UNKNOWN") {
          throw new Error("pointer position is unknown while dragging.");
        }
        if (pointedEditableRange.value == undefined) {
          return undefined;
        }
        const pointerInfo = pointerState.value.pointerInfo;
        // 描画中は、書き込む値を示す
        return {
          baseX: frameToBaseX(pointerInfo.frame),
          normalizedY: props.valueScale.valueToNormalizedY(pointerInfo.value),
          phase: "EDITING",
        };
      }
      case "ERASE":
        return undefined;
      default:
        throw new ExhaustiveError(props.previewMode);
    }
  },
);

// 描画中に強調する音符を決めるtick
const activeTick = computed(() => {
  switch (props.previewMode) {
    case "DRAW": {
      if (pointedEditableRange.value == undefined) {
        return undefined;
      }
      const frame = pointedFrame.value;
      if (frame == undefined) {
        throw new Error("pointed frame is undefined while drawing.");
      }
      return frameToTick(frame);
    }
    case "IDLE":
    case "ERASE":
      return undefined;
    default:
      throw new ExhaustiveError(props.previewMode);
  }
});

const cursorState = computed<CursorState>(() => {
  switch (props.previewMode) {
    case "IDLE":
      if (pointedFrame.value == undefined) {
        return "UNSET";
      }
      switch (props.tool) {
        case "DRAW":
          return pointedEditableRange.value != undefined
            ? "DRAW"
            : "NOT_ALLOWED";
        case "ERASE":
          return "ERASE";
        default:
          throw new ExhaustiveError(props.tool);
      }
    case "DRAW":
      return "DRAW";
    case "ERASE":
      return "ERASE";
    default:
      throw new ExhaustiveError(props.previewMode);
  }
});

const cursorClass = computed(() => {
  switch (cursorState.value) {
    case "DRAW":
      return "cursor-crosshair";
    case "ERASE":
      return "cursor-erase";
    case "NOT_ALLOWED":
      return "cursor-not-allowed";
    default:
      return "cursor-default";
  }
});

// 音符のレーンに並べる音符。エディターに見えている音符だけを返す
const laneNotes = computed(() => {
  const width = viewportWidth.value;
  if (width == undefined) {
    return [];
  }
  const tick = activeTick.value;
  return props.notes
    .map((note) => ({
      id: note.id,
      lyric: note.lyric,
      x:
        tickToBaseX(note.position, props.tpqn) * props.viewportInfo.scaleX -
        props.viewportInfo.offsetX,
      width: tickToBaseX(note.duration, props.tpqn) * props.viewportInfo.scaleX,
      active:
        tick != undefined &&
        note.position <= tick &&
        tick < note.position + note.duration,
    }))
    .filter(
      (note) =>
        note.x + note.width >= 0 &&
        note.x < width - VOLUME_EDITOR_LAYOUT.keyColumnWidthPx,
    );
});

const onWheel = (event: WheelEvent) => {
  const containerElement = canvasContainer.value;
  assertNonNullable(containerElement);
  const localX = getXInBorderBox(event.clientX, containerElement);

  // 目盛りの列は時間軸を持たないので、その上での操作は受け付けない
  if (localX < VOLUME_EDITOR_LAYOUT.keyColumnWidthPx) {
    return;
  }

  // ドラッグ編集中はビューを動かさない
  if (props.previewMode !== "IDLE") {
    event.preventDefault();
    return;
  }

  // Ctrl/Cmd + ホイールは時間軸方向のズーム
  if (isOnCommandOrCtrlKeyDown(event)) {
    event.preventDefault();
    // 時間軸の原点は目盛りの列の右端にあるので、その幅の分を引く
    emit(
      "zoomTimeline",
      localX - VOLUME_EDITOR_LAYOUT.keyColumnWidthPx,
      event.deltaY,
    );
    return;
  }

  // 横ホイールは時間軸方向のパン
  if (event.deltaX !== 0) {
    event.preventDefault();
    emit("panTimeline", event.deltaX);
    return;
  }

  // Shift + 縦ホイールも時間軸方向のパン
  if (event.shiftKey && event.deltaY !== 0) {
    event.preventDefault();
    emit("panTimeline", event.deltaY);
    return;
  }
};

let renderer: VolumeEditorRenderer | undefined;
let resizeObserver: ResizeObserver | undefined;
let rendererAbortController: AbortController | undefined;

const lineSegments = computed(() =>
  buildVolumeSegments(props.effectiveFramewise, {
    frameToBaseX,
    valueToNormalizedY: (value) => props.valueScale.valueToNormalizedY(value),
  }),
);

const erasePreviewBaseXRanges = computed<VolumeEditorBaseXRange[]>(() =>
  props.previewEraseRanges.map((range) => ({
    startBaseX: frameToBaseX(range.startFrame),
    endBaseX: frameToBaseX(range.endFrame),
  })),
);

const updateRendererColors = () => {
  const containerElement = canvasContainer.value;
  if (renderer == undefined || containerElement == undefined) {
    return;
  }
  renderer.updateColors(
    resolveTensionEditorColors(containerElement, props.isDark),
  );
};

watch(
  () => props.viewportInfo,
  (viewportInfo) => renderer?.updateViewportInfo(viewportInfo),
);
watch(
  () => props.isDark,
  () => updateRendererColors(),
);
watch(lineSegments, (segments) => renderer?.updateVolumeSegments(segments));
watch(baselineNormalizedY, (normalizedY) =>
  renderer?.updateBaselineNormalizedY(normalizedY),
);
watch(erasePreviewBaseXRanges, (ranges) =>
  renderer?.updateErasePreviewRanges(ranges),
);
watch(pointedEditableRangeHighlight, (highlight) =>
  renderer?.updatePointedEditableRangeHighlight(highlight),
);
watch(pointedValueIndicator, (indicator) =>
  renderer?.updatePointedValueIndicator(indicator),
);

onMounted(async () => {
  const containerElement = canvasContainer.value;
  const canvasElement = canvas.value;
  assertNonNullable(containerElement, "canvas elements are missing.");
  assertNonNullable(canvasElement, "canvas elements are missing.");

  updateViewportRectCache();
  viewportWidth.value = containerElement.clientWidth;
  viewportHeight.value = containerElement.clientHeight;

  rendererAbortController = new AbortController();
  const pixiRenderer = await createVolumeEditorPixiRenderer({
    canvas: canvasElement,
    width: viewportWidth.value,
    height: viewportHeight.value,
    signal: rendererAbortController.signal,
  });
  if (pixiRenderer == undefined) {
    return;
  }

  // 生成を待つ間に変わった値も反映されるように、待ったあとの値を渡す
  renderer = new VolumeEditorRenderer(pixiRenderer, {
    width: viewportWidth.value,
    height: viewportHeight.value,
    viewportInfo: props.viewportInfo,
    colors: resolveTensionEditorColors(containerElement, props.isDark),
    volumeSegments: lineSegments.value,
    baselineNormalizedY: baselineNormalizedY.value,
    erasePreviewRanges: erasePreviewBaseXRanges.value,
    pointedEditableRangeHighlight: pointedEditableRangeHighlight.value,
    pointedValueIndicator: pointedValueIndicator.value,
  });
  resizeObserver = new ResizeObserver(() => {
    const width = containerElement.clientWidth;
    const height = containerElement.clientHeight;
    updateViewportRectCache();
    if (
      width <= 0 ||
      height <= 0 ||
      (width === viewportWidth.value && height === viewportHeight.value)
    ) {
      return;
    }
    viewportWidth.value = width;
    viewportHeight.value = height;
    renderer?.resize(width, height);
  });
  resizeObserver.observe(containerElement);
});

onUnmounted(() => {
  rendererAbortController?.abort();
  resizeObserver?.disconnect();
  renderer?.destroy();
});

const contextMenuData = computed<ContextMenuItemData[]>(() => [
  {
    type: "button",
    label: "テンション描画ツール",
    onClick: () => {
      contextMenu.value?.hide();
      emit("update:tool", "DRAW");
    },
    disableWhenUiLocked: false,
  },
  {
    type: "button",
    label: "テンション削除ツール",
    onClick: () => {
      contextMenu.value?.hide();
      emit("update:tool", "ERASE");
    },
    disableWhenUiLocked: false,
  },
]);
</script>

<style scoped lang="scss">
.tension-editor {
  width: 100%;
  height: 100%;
  position: relative;
  user-select: none;
  overflow: hidden;
  background: var(--scheme-color-song-grid-cell-white);
}

.tension-time-grid {
  position: absolute;
  inset: 0 0 0 v-bind("`${VOLUME_EDITOR_LAYOUT.keyColumnWidthPx}px`");
  z-index: 0;
  pointer-events: none;

  > :deep(*) {
    width: 100%;
    height: 100%;
  }
}

.tension-lane-notes {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.tension-lane-note {
  position: absolute;
  top: 0;
  height: v-bind("`${VOLUME_EDITOR_LAYOUT.noteLaneHeightPx}px`");
  overflow: hidden;
  color: var(--scheme-color-song-parameter-note-tick);
  font-family: "Unhinted Rounded M+ 1p Medium", sans-serif;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;

  &.active {
    color: var(--scheme-color-song-parameter-note-tick-active);
  }

  > span {
    display: block;
    margin: 2px 0 0 5px;
    line-height: 16px;
  }
}

// グリッドの中心はround(x)-0.5px。幅1pxの矩形はround(x)-1pxから描く。
.tension-lane-note-tick {
  position: absolute;
  top: 0;
  width: 1px;
  height: 6px;
  background: var(--scheme-color-song-parameter-note-tick);

  &.active {
    background: var(--scheme-color-song-parameter-note-tick-active);
  }
}

.tension-editor-canvas {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  display: block;
}

.tension-editor-area {
  position: absolute;
  inset: 0 0 0 v-bind("`${VOLUME_EDITOR_LAYOUT.keyColumnWidthPx}px`");
  z-index: 2;
}

.tension-grid-labels {
  position: absolute;
  inset: 0 auto 0 0;
  z-index: 2;
  width: v-bind("`${VOLUME_EDITOR_LAYOUT.keyColumnWidthPx}px`");
  // 目盛りの軸エリア。グリッド背景と同じ色で塗り、鍵盤と同じ右罫線を付ける
  // カーブが左へスクロールした分はこの下に隠れる
  background: var(--scheme-color-song-grid-cell-white);
  border-right: 1px solid var(--scheme-color-song-piano-keys-right-border);
  pointer-events: none;
  user-select: none;
}

.tension-grid-label {
  position: absolute;
  right: 8px;
  transform: translateY(-50%);
  color: var(--scheme-color-song-tension-axis-label);
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  white-space: nowrap;
}
</style>
