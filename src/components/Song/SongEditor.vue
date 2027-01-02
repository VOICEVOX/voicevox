<template>
  <SongHeader :isSingerLoading="!isCompletedInitialStartup" />
  <div
    class="song-main"
    :class="{ 'sidebar-open': isSidebarOpen, 'is-dragging': showDropHighlight }"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <EngineStartupOverlay :isCompletedInitialStartup />
    <ExportOverlay />

    <QSplitter
      :modelValue="isSidebarOpen ? sidebarWidth : 0"
      unit="px"
      class="full-width"
      :limits="[200, 300]"
      :disable="!isSidebarOpen"
      :separatorStyle="{ display: isSidebarOpen ? 'block' : 'none' }"
      emitImmediately
      @update:modelValue="setSidebarWidth"
    >
      <template #before>
        <SideBar
          v-if="isSidebarOpen"
          :isSingerLoading="!isCompletedInitialStartup"
        />
      </template>
      <template #after>
        <!-- full-heightで高さをQSplitterの高さに揃える -->
        <ScoreSequencer class="full-height" />
      </template>
    </QSplitter>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import SongHeader from "./SongHeader/SongHeader.vue";
import ScoreSequencer from "./ScoreSequencer.vue";
import SideBar from "./SideBar/SideBar.vue";
import ExportOverlay from "./ExportOverlay.vue";
import EngineStartupOverlay from "@/components/EngineStartupOverlay.vue";
import { useStore } from "@/store";
import onetimeWatch from "@/helpers/onetimeWatch";
import {
  DEFAULT_TPQN,
  createDefaultTempo,
  createDefaultTimeSignature,
} from "@/song/domain";
import { projectNameToExtensions } from "@/song/utaformatixProject/importableExtensions";
import path from "@/helpers/path";
import { isElectron } from "@/helpers/platform";

const props = defineProps<{
  isEnginesReady: boolean;
  isProjectFileLoaded: boolean | "waiting";
}>();

const store = useStore();

const isSidebarOpen = computed(() => store.state.isSongSidebarOpen);
const sidebarWidth = ref(300);

const setSidebarWidth = (width: number) => {
  if (isSidebarOpen.value) {
    sidebarWidth.value = width;
  }
};

// トラック数が1から増えたら、サイドバーを開く
watch(
  () => store.state.tracks.size,
  (tracksSize, oldTracksSize) => {
    if (oldTracksSize <= 1 && tracksSize > 1) {
      void store.actions.SET_SONG_SIDEBAR_OPEN({ isSongSidebarOpen: true });
    }
  },
);

const isCompletedInitialStartup = ref(false);
// TODO: Vueっぽくないので解体する
onetimeWatch(
  () => props.isProjectFileLoaded,
  async (isProjectFileLoaded) => {
    if (isProjectFileLoaded == "waiting" || !props.isEnginesReady)
      return "continue";

    if (!isProjectFileLoaded) {
      await store.actions.SET_TPQN({ tpqn: DEFAULT_TPQN });
      await store.actions.SET_TEMPOS({ tempos: [createDefaultTempo(0)] });
      await store.actions.SET_TIME_SIGNATURES({
        timeSignatures: [createDefaultTimeSignature(1)],
      });
      const trackId = store.state.trackOrder[0];
      await store.actions.SET_NOTES({ notes: [], trackId });
      await store.actions.SET_SINGER({
        trackId,
        singer: "default",
        withRelated: true,
      });
    }

    await store.actions.SET_VOLUME({ volume: 0.6 });
    await store.actions.SET_PLAYHEAD_POSITION({ position: 0 });
    await store.actions.SYNC_TRACKS_AND_TRACK_CHANNEL_STRIPS();
    isCompletedInitialStartup.value = true;

    return "unwatch";
  },
  {
    immediate: true,
  },
);

// ファイルのドロップ
const isFileDragging = ref(false);
// 初期化の完了前に読み込むと、後から走るノートの初期化で上書きされる
const canAcceptFile = computed(
  () => !store.getters.UI_LOCKED && isCompletedInitialStartup.value,
);
const showDropHighlight = computed(
  () => canAcceptFile.value && isFileDragging.value,
);

// トラックの並び替えや文字のドラッグは対象外
const isFileDrag = (event: DragEvent) =>
  event.dataTransfer?.types.includes("Files") ?? false;

const onDragOver = (event: DragEvent) => {
  if (!isFileDrag(event)) return;
  event.preventDefault();
  isFileDragging.value = true;
};

// NOTE: dragenterとdragleaveの回数を数える方法だと、ドラッグ中にカーソルの下のノートが
//       画面外に出て消えたとき、dragleaveが届かずハイライトが残る
const onDragLeave = (event: DragEvent) => {
  const { currentTarget, relatedTarget } = event;
  if (
    currentTarget instanceof Node &&
    relatedTarget instanceof Node &&
    currentTarget.contains(relatedTarget)
  )
    return;
  isFileDragging.value = false;
};

const onDrop = (event: DragEvent) => {
  if (!isFileDrag(event)) return;
  // 受け付けないときも、ブラウザがファイルを開くのを防ぐ
  event.preventDefault();
  isFileDragging.value = false;
  if (!canAcceptFile.value) return;
  void loadDroppedFile(event);
};

const loadDroppedFile = async (event: DragEvent) => {
  if (!event.dataTransfer || event.dataTransfer.files.length === 0) return;
  const file = event.dataTransfer.files[0];

  // Windowsでは拡張子が大文字のこともある
  const extension = path.extname(file.name).toLowerCase();
  const importableExtensions: string[] = projectNameToExtensions
    .flatMap((value) => value[1])
    .map((ext) => `.${ext}`);

  if (extension === ".vvproj") {
    // パスで読み込むと、上書き保存や「最近使ったプロジェクト」に使える。
    // ファイルパスを取得できるのはelectronの場合のみ
    const filePath = isElectron
      ? await window.backend.getPathForFile(file)
      : undefined;
    if (filePath) {
      void store.actions.LOAD_PROJECT_FILE({ type: "path", filePath });
    } else {
      void store.actions.LOAD_PROJECT_FILE({ type: "file", file });
    }
  } else if (importableExtensions.includes(extension)) {
    void store.actions.SHOW_IMPORT_SONG_PROJECT_DIALOG({ file });
  } else {
    void store.actions.SHOW_ALERT_DIALOG({
      title: "対応していないファイルです",
      message: `${importableExtensions.join(", ")} に対応しています。`,
    });
  }
};
</script>

<style scoped lang="scss">
@use "@/styles/variables" as vars;
@use "@/styles/colors" as colors;

.layout-container {
  min-height: calc(100vh - #{vars.$menubar-height});
}
.song-main {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;

  // 背景色だけだとシーケンサの下に隠れるので、上に重ねる
  &.is-dragging::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-color: rgba(colors.$display-rgb, 0.15);
    z-index: 10;
  }
}
</style>
