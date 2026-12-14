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
            <SingerIcon
              :size="ICON_SIZE"
              :singerStyle="character.styles[0]"
              :showEngineIcon="isMultipleEngine"
              :engineIcons
            />
          </template>
          <SongMenuItem
            v-for="style in character.styles"
            :key="`${style.engineId}-${style.styleId}`"
            :label="getStyleLabel(character.speakerName, style)"
            :selected="isSelectedStyle(style)"
            @select="selectStyle(style)"
          >
            <template #icon>
              <SingerIcon
                :size="ICON_SIZE"
                :singerStyle="style"
                :showEngineIcon="isMultipleEngine"
                :engineIcons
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
            <SingerIcon
              :size="ICON_SIZE"
              :singerStyle="character.styles[0]"
              :showEngineIcon="isMultipleEngine"
              :engineIcons
            />
          </template>
        </SongMenuItem>
      </template>
    </template>
  </SongDropdownMenu>
</template>

<script setup lang="ts">
import { computed } from "vue";
import SingerIcon from "../SingerIcon.vue";
import SongDropdownMenu from "@/components/SongBase/SongDropdownMenu.vue";
import SongMenuItem from "@/components/SongBase/SongMenuItem.vue";
import SongMenuLabel from "@/components/SongBase/SongMenuLabel.vue";
import SongMenuSeparator from "@/components/SongBase/SongMenuSeparator.vue";
import SongSubMenu from "@/components/SongBase/SongSubMenu.vue";
import { useEngineIcons } from "@/composables/useEngineIcons";
import { getOrThrow } from "@/helpers/mapHelper";
import { useStore } from "@/store";
import { filterCharacterInfosByStyle } from "@/store/utility";
import type { StyleInfo, StyleType, TrackId } from "@/type/preload";

defineOptions({
  name: "CharacterSelectMenu",
});

const props = defineProps<{
  trackId: TrackId;
}>();

const store = useStore();

const ICON_SIZE = "28px";

const SECTIONS: { label: string; styleType: StyleType }[] = [
  { label: "ソング", styleType: "sing" },
  { label: "ハミング", styleType: "frame_decode" },
];

// ソングとハミングの両方のスタイルを持つキャラクターは、両方の見出しの下に出す
const sections = computed(() => {
  const characterInfos =
    store.getters.USER_ORDERED_CHARACTER_INFOS("singerLike") ?? [];
  return SECTIONS.map(({ label, styleType }) => ({
    label,
    characters: filterCharacterInfosByStyle(
      characterInfos,
      (style) => style.styleType === styleType,
    ).map((character) => character.metas),
  })).filter((section) => section.characters.length > 0);
});

const singer = computed(
  () => getOrThrow(store.state.tracks, props.trackId).singer,
);

const isSelectedStyle = (style: StyleInfo) =>
  style.engineId === singer.value?.engineId &&
  style.styleId === singer.value?.styleId;

const getStyleLabel = (speakerName: string, style: StyleInfo) =>
  style.styleName != undefined
    ? `${speakerName} ${style.styleName}`
    : speakerName;

const selectStyle = (style: StyleInfo) => {
  void store.actions.COMMAND_SET_SINGER({
    trackId: props.trackId,
    singer: { engineId: style.engineId, styleId: style.styleId },
    withRelated: true,
  });
};

const isMultipleEngine = computed(() => store.state.engineIds.length > 1);
const engineIcons = useEngineIcons(() => store.state.engineManifests);
</script>
