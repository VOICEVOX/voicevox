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
  // 左右列の幅によらず、中央列がツールバー全体の中央になるようにする
  // 溢れた場合は、左列と中央列をなるべく残したまま、右列から見切れていく
  grid-template-columns: minmax(max-content, 1fr) auto minmax(0, 1fr);
  align-items: center;
  column-gap: song-vars.$space-8;
  height: calc(
    song-vars.$size-control-small + song-vars.$space-4 * 2 + $border-width
  );
  padding-block: song-vars.$space-4;
  border-bottom: $border-width solid var(--scheme-color-song-divider);
  background-color: var(--scheme-color-surface-container-highest);
  overflow: hidden;
}

.start,
.center,
.end {
  display: flex;
  align-items: center;
}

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
