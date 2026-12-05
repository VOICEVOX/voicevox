<template>
  <SongTooltip :label>
    <button
      type="button"
      class="playback-button"
      :aria-label="label"
      @click="emit('click')"
    >
      <SongIcon :name="playing ? 'stop' : 'play_arrow'" filled />
    </button>
  </SongTooltip>
</template>

<script setup lang="ts">
import { computed } from "vue";
import SongIcon from "@/components/SongBase/SongIcon.vue";
import SongTooltip from "@/components/SongBase/SongTooltip.vue";

const props = defineProps<{
  playing: boolean;
}>();

const emit = defineEmits<{
  click: [];
}>();

const label = computed(() => (props.playing ? "停止" : "再生"));
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;
@use "@/styles/v2/song-mixin" as song-mixin;

.playback-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 1px solid var(--scheme-color-song-divider);
  border-radius: song-vars.$radius-full;
  background-color: var(--scheme-color-surface-container-highest);
  color: var(--scheme-color-on-surface);
  box-shadow:
    0 1px 3px oklch(from var(--scheme-color-shadow) l c h / 8%),
    0 0 0 1px oklch(from var(--scheme-color-shadow) l c h / 2%);
  cursor: pointer;
  @include song-mixin.state-layer;
  @include song-mixin.focus-ring;

  .song-icon {
    font-size: 24px;
  }
}
</style>
