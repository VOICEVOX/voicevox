<template>
  <span class="song-avatar" aria-hidden="true">
    <img v-if="src != undefined" class="avatar" :src alt="" />
    <span v-else class="unknown">?</span>
    <img v-if="badgeSrc != undefined" class="badge" :src="badgeSrc" alt="" />
  </span>
</template>

<script setup lang="ts">
const props = defineProps<{
  size: string;
  src: string | undefined;
  badgeSrc?: string;
}>();
</script>

<style scoped lang="scss">
.song-avatar {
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

.avatar {
  object-fit: cover;
}

.unknown {
  display: grid;
  place-items: center;
  color: var(--scheme-color-on-primary);
  background-color: var(--scheme-color-primary);
}

.badge {
  border-radius: 4px;
  position: absolute;
  width: 13px;
  height: 13px;
  bottom: -6px;
  right: -6px;
}
</style>
