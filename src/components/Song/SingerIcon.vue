<template>
  <span class="singer-icon" aria-hidden="true">
    <img v-if="singerStyle" class="avatar" :src="singerStyle.iconPath" alt="" />
    <span v-else class="unknown">?</span>
    <img
      v-if="singerStyle && showEngineIcon && engineIcons"
      class="engine-icon"
      :src="engineIcons[singerStyle.engineId]"
      alt=""
    />
  </span>
</template>

<script setup lang="ts">
import type { EngineId, StyleInfo } from "@/type/preload";

const props = defineProps<{
  size: string;
  singerStyle?: StyleInfo;
  showEngineIcon?: boolean;
  engineIcons?: Record<EngineId, string>;
}>();
</script>

<style scoped lang="scss">
.singer-icon {
  display: block;
  position: relative;
  flex-shrink: 0;
  width: v-bind("props.size");
  height: v-bind("props.size");
}

.avatar,
.unknown {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.unknown {
  display: grid;
  place-items: center;
  color: var(--scheme-color-on-primary);
  background-color: var(--scheme-color-primary);
}

.engine-icon {
  border-radius: 4px;
  position: absolute;
  width: 13px;
  height: 13px;
  bottom: -6px;
  right: -6px;
}
</style>
