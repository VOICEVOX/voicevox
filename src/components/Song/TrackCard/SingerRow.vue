<template>
  <div class="singer-row">
    <CharacterSelectMenu :trackId="props.trackId">
      <button type="button" class="zone singer-zone" :disabled="uiLocked">
        <QSkeleton v-if="showSkeleton" type="QAvatar" size="32px" />
        <SingerIcon v-else size="32px" :singerStyle />
        <div class="singer-info">
          <template v-if="showSkeleton">
            <QSkeleton type="rect" width="64px" height="13px" />
            <QSkeleton type="rect" width="48px" height="9px" />
          </template>
          <template v-else>
            <div class="singer-name">{{ singerName }}</div>
            <div class="singer-style">{{ styleDescription }}</div>
          </template>
        </div>
      </button>
    </CharacterSelectMenu>
    <SingingSettingsPopover :trackId="props.trackId">
      <button type="button" class="zone settings-zone" :disabled="uiLocked">
        <div class="settings-summary">
          <div class="summary-line">
            歌い方
            <span class="summary-value teacher-value">{{
              singingTeacherName
            }}</span>
          </div>
          <div class="summary-line">
            声量
            <span class="summary-value adjustment-value">{{
              formatAdjustment(track.volumeRangeAdjustment)
            }}</span>
            音域
            <span class="summary-value adjustment-value">{{
              formatAdjustment(track.keyRangeAdjustment)
            }}</span>
          </div>
        </div>
      </button>
    </SingingSettingsPopover>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import CharacterSelectMenu from "../CharacterMenuButton/CharacterSelectMenu.vue";
import SingerIcon from "../SingerIcon.vue";
import SingingSettingsPopover from "../SingingSettings/Popover.vue";
import { getOrThrow } from "@/helpers/mapHelper";
import { getStyleDescription } from "@/song/viewHelper";
import { useStore } from "@/store";
import type { TrackId } from "@/type/preload";

defineOptions({
  name: "TrackCardSingerRow",
});

const props = defineProps<{
  trackId: TrackId;
}>();

const store = useStore();
const uiLocked = computed(() => store.getters.UI_LOCKED);
const track = computed(() => getOrThrow(store.state.tracks, props.trackId));

const singer = computed(() => track.value.singer);
const characterInfo = computed(() => {
  if (singer.value == undefined) {
    return undefined;
  }
  return store.getters.CHARACTER_INFO(
    singer.value.engineId,
    singer.value.styleId,
  );
});

// シンガー設定済みでキャラクター情報が未ロードの間だけスケルトンを表示する
const showSkeleton = computed(
  () => singer.value != undefined && characterInfo.value == undefined,
);

const singerStyle = computed(() => {
  const currentSinger = singer.value;
  if (currentSinger == undefined) {
    return undefined;
  }
  return characterInfo.value?.metas.styles.find(
    (style) =>
      style.styleId === currentSinger.styleId &&
      style.engineId === currentSinger.engineId,
  );
});

const singerName = computed(
  () => characterInfo.value?.metas.speakerName ?? "未設定",
);

const styleDescription = computed(() => {
  const style = singerStyle.value;
  return style == undefined ? "" : getStyleDescription(style);
});

const singingTeacherName = computed(() => {
  const currentSinger = singer.value;
  const singingTeacher = track.value.singingTeacher;
  if (currentSinger == undefined || singingTeacher == undefined) {
    return "未設定";
  }

  const teacherCharacterInfo = store.getters.CHARACTER_INFO(
    currentSinger.engineId,
    singingTeacher.styleId,
  );
  if (teacherCharacterInfo == undefined) {
    return "読み込み中";
  }

  return teacherCharacterInfo.metas.speakerName;
});

const formatAdjustment = (value: number) => {
  return value > 0 ? `+${value}` : value.toString();
};
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;
@use "@/styles/v2/song-mixin" as song-mixin;

.singer-row {
  display: flex;
  align-items: center;
  height: 48px;
}

.zone {
  display: flex;
  align-items: center;
  height: 100%;
  min-width: 0;
  padding: 0 song-vars.$space-12 0 song-vars.$space-8;
  border: none;
  border-radius: song-vars.$radius-12;
  background-color: transparent;
  color: var(--scheme-color-on-surface);
  font: inherit;
  text-align: left;
  cursor: pointer;
  @include song-mixin.state-layer;
  @include song-mixin.focus-ring;
  @include song-mixin.disabled;

  &[aria-expanded="true"]:not(:hover) {
    background-color: var(--scheme-color-song-control-hovered);
  }
}

.singer-zone {
  gap: 10px;
  width: 164px;
}

.settings-zone {
  width: 120px;
}

.singer-info,
.settings-summary {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: 18px 14px;
  align-items: center;
  justify-items: start;
  gap: song-vars.$space-2;
  min-width: 0;
  text-align: left;
  overflow: hidden;
}

.singer-name,
.singer-style {
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.singer-name {
  font-size: song-vars.$font-size-value;
  font-weight: 700;
  line-height: 18px;
}

.singer-style {
  color: var(--scheme-color-song-on-surface-sub);
  font-size: song-vars.$font-size-caption;
  line-height: 14px;
}

.summary-line {
  display: flex;
  max-width: 100%;
  align-items: baseline;
  gap: song-vars.$space-4;
  color: var(--scheme-color-song-on-surface-sub);
  font-size: song-vars.$font-size-caption;
  white-space: nowrap;
}

.summary-value {
  color: var(--scheme-color-on-surface);
  @include song-mixin.font-medium;
}

.teacher-value {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

// 値の増減で「音域」ラベルの位置が動かないように幅を確保する
.adjustment-value {
  min-width: 22px;
  font-variant-numeric: tabular-nums;
}
</style>
