<template>
  <div class="edit-toolbar">
    <div class="start">
      <slot name="start" />
    </div>
    <div class="center">
      <slot name="center" />
    </div>
    <div class="end">
      <slot name="end" />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;

.edit-toolbar {
  $border-width: 1px;

  display: grid;
  // 左右の列は中身より狭くなれるようにし、中央の列を常にツールバーの中央に置く
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  column-gap: song-vars.$space-8;
  height: calc(
    song-vars.$size-control-small + song-vars.$space-4 * 2 + $border-width
  );
  padding-block: song-vars.$space-4;
  border-bottom: $border-width solid var(--scheme-color-song-divider);
  background-color: var(--scheme-color-surface-container-highest);
}

.start,
.center,
.end {
  display: flex;
  align-items: center;
}

.start,
.end {
  min-width: 0;
  overflow: hidden;
}

.center {
  gap: song-vars.$space-2;
}

.end {
  justify-content: flex-end;
}
</style>
