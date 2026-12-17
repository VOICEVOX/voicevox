<template>
  <div class="time-signature">
    <SongSelect
      v-model="beats"
      class="time-signature-select"
      align="center"
      flat
      aria-label="拍子の分子"
    >
      <SongSelectItem
        v-for="option in beatsOptions"
        :key="option"
        :label="String(option)"
        :value="option"
      />
    </SongSelect>
    <span class="time-signature-separator">/</span>
    <SongSelect
      v-model="beatType"
      class="time-signature-select"
      align="center"
      flat
      aria-label="拍子の分母"
    >
      <SongSelectItem
        v-for="option in BEAT_TYPES"
        :key="option"
        :label="String(option)"
        :value="option"
      />
    </SongSelect>
  </div>
</template>

<script setup lang="ts">
import SongSelect from "@/components/SongBase/SongSelect.vue";
import SongSelectItem from "@/components/SongBase/SongSelectItem.vue";
import { BEAT_TYPES } from "@/song/music";

const beats = defineModel<number>("beats", { required: true });
const beatType = defineModel<number>("beatType", { required: true });

const beatsOptions = Array.from({ length: 32 }, (_, i) => i + 1);
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;
@use "@/styles/v2/song-mixin" as song-mixin;

.time-signature {
  display: flex;
  align-items: center;
}

// TODO: SongSelectのpropsでサイズや矢印の表示有無を指定できるようにし、
// :deep()によるスタイルの上書きをなくす
.time-signature :deep(.time-signature-select) {
  height: song-vars.$size-control;
  padding: 0 song-vars.$space-4;
  border-radius: song-vars.$radius-6;

  .value {
    @include song-mixin.value-text;
  }

  .song-icon {
    display: none;
  }
}

.time-signature-separator {
  color: var(--scheme-color-song-on-surface-sub);
}
</style>
