<template>
  <SongDropdownMenu>
    <template #trigger>
      <slot />
    </template>
    <template v-for="(section, sectionIndex) in sections" :key="section.label">
      <SongMenuSeparator v-if="sectionIndex > 0" />
      <SongMenuLabel :label="section.label" />
      <template
        v-for="character in section.characters"
        :key="character.speakerUuid"
      >
        <SongSubMenu
          v-if="character.styles.length >= 2"
          :label="character.speakerName"
          :selected="character.styles.some(isSelectedStyle)"
        >
          <template #icon>
            <SongAvatar
              :size="ICON_SIZE"
              :src="character.styles[0].iconPath"
              :badgeSrc="getEngineIcon(character.styles[0])"
            />
          </template>
          <SongMenuItem
            v-for="style in character.styles"
            :key="`${style.engineId}-${style.styleId}`"
            :label="style.styleName ?? DEFAULT_STYLE_NAME"
            :selected="isSelectedStyle(style)"
            @select="selectStyle(style)"
          >
            <template #icon>
              <SongAvatar
                :size="ICON_SIZE"
                :src="style.iconPath"
                :badgeSrc="getEngineIcon(style)"
              />
            </template>
          </SongMenuItem>
        </SongSubMenu>
        <SongMenuItem
          v-else
          :label="character.speakerName"
          :selected="isSelectedStyle(character.styles[0])"
          @select="selectStyle(character.styles[0])"
        >
          <template #icon>
            <SongAvatar
              :size="ICON_SIZE"
              :src="character.styles[0].iconPath"
              :badgeSrc="getEngineIcon(character.styles[0])"
            />
          </template>
        </SongMenuItem>
      </template>
    </template>
  </SongDropdownMenu>
</template>

<script setup lang="ts">
import { computed } from "vue";
import SongAvatar from "@/components/SongBase/SongAvatar.vue";
import SongDropdownMenu from "@/components/SongBase/SongDropdownMenu.vue";
import SongMenuItem from "@/components/SongBase/SongMenuItem.vue";
import SongMenuLabel from "@/components/SongBase/SongMenuLabel.vue";
import SongMenuSeparator from "@/components/SongBase/SongMenuSeparator.vue";
import SongSubMenu from "@/components/SongBase/SongSubMenu.vue";
import { useEngineIcons } from "@/composables/useEngineIcons";
import { getOrThrow } from "@/helpers/mapHelper";
import { useStore } from "@/store";
import {
  DEFAULT_STYLE_NAME,
  filterCharacterInfosByStyleType,
} from "@/store/utility";
import type { StyleInfo, StyleType, TrackId } from "@/type/preload";

const props = defineProps<{
  trackId: TrackId;
}>();

const store = useStore();

const ICON_SIZE = "28px";

const SECTIONS: { label: string; styleType: StyleType }[] = [
  { label: "ソング", styleType: "sing" },
  { label: "ハミング", styleType: "frame_decode" },
];

const sections = computed(() => {
  const characterInfos =
    store.getters.USER_ORDERED_CHARACTER_INFOS("singerLike") ?? [];

  // シンガー選択メニューをソングとハミングのセクションに分けて表示する
  const sectionsByStyleType = SECTIONS.map(({ label, styleType }) => ({
    label,
    characters: filterCharacterInfosByStyleType(characterInfos, styleType).map(
      (character) => character.metas,
    ),
  }));

  return sectionsByStyleType.filter((section) => section.characters.length > 0);
});

const singer = computed(
  () => getOrThrow(store.state.tracks, props.trackId).singer,
);

const isSelectedStyle = (style: StyleInfo) =>
  style.engineId === singer.value?.engineId &&
  style.styleId === singer.value?.styleId;

const selectStyle = (style: StyleInfo) => {
  void store.actions.COMMAND_SET_SINGER({
    trackId: props.trackId,
    singer: { engineId: style.engineId, styleId: style.styleId },
    withRelated: true,
  });
};

const engineIcons = useEngineIcons(() => store.state.engineManifests);
const getEngineIcon = (style: StyleInfo) =>
  store.state.engineIds.length > 1
    ? engineIcons.value[style.engineId]
    : undefined;
</script>
