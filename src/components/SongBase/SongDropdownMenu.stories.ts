import { ref } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";

import SongDropdownMenu from "./SongDropdownMenu.vue";
import SongMenuItem from "./SongMenuItem.vue";
import SongMenuLabel from "./SongMenuLabel.vue";
import SongMenuSeparator from "./SongMenuSeparator.vue";
import SongSubMenu from "./SongSubMenu.vue";
import icon1 from "@/mock/engineMock/assets/icon_1.png";
import icon2 from "@/mock/engineMock/assets/icon_2.png";
import icon3 from "@/mock/engineMock/assets/icon_3.png";

const components = {
  SongDropdownMenu,
  SongMenuItem,
  SongMenuLabel,
  SongMenuSeparator,
  SongSubMenu,
};

const meta: Meta<typeof SongDropdownMenu> = {
  component: SongDropdownMenu,
  // Portalに描画されるメニューがVRTの撮影範囲に収まるようにする
  decorators: [
    () => ({ template: '<div style="min-height: 320px"><story /></div>' }),
  ],
  render: (args) => ({
    components,
    setup() {
      const open = ref(true);
      const selected = ref("ノーマル");
      return { args, open, selected };
    },
    template: `
      <SongDropdownMenu v-bind="args" v-model:open="open">
        <template #trigger>
          <button type="button">メニューを開く</button>
        </template>
        <SongMenuLabel label="グループ1" />
        <SongMenuItem label="項目1" :selected="selected === '項目1'" @select="selected = '項目1'" />
        <SongMenuItem label="項目2" :selected="selected === '項目2'" @select="selected = '項目2'" />
        <SongMenuSeparator />
        <SongMenuLabel label="グループ2" />
        <SongSubMenu label="スタイル" :selected="['ノーマル', 'あまあま'].includes(selected)">
          <SongMenuItem label="ノーマル" :selected="selected === 'ノーマル'" @select="selected = 'ノーマル'" />
          <SongMenuItem label="あまあま" :selected="selected === 'あまあま'" @select="selected = 'あまあま'" />
        </SongSubMenu>
        <SongMenuItem label="無効な項目" disabled />
      </SongDropdownMenu>`,
  }),
};

export default meta;
type Story = StoryObj<typeof SongDropdownMenu>;

export const Default: Story = {};

export const WithIcon: Story = {
  render: (args) => ({
    components,
    setup() {
      const open = ref(true);
      const singers = [
        { label: "シンガー1", icon: icon1 },
        { label: "シンガー2", icon: icon2 },
      ];
      const styles = ["ノーマル", "あまあま"];
      const selected = ref(styles[0]);
      return { args, open, singers, styles, icon3, selected };
    },
    template: `
      <SongDropdownMenu v-bind="args" v-model:open="open">
        <template #trigger>
          <button type="button">シンガーを選択</button>
        </template>
        <SongMenuLabel label="ソング" />
        <SongMenuItem
          v-for="singer in singers"
          :key="singer.label"
          :label="singer.label"
          :selected="selected === singer.label"
          @select="selected = singer.label"
        >
          <template #icon>
            <img :src="singer.icon" alt="" width="28" height="28" style="border-radius: 50%" />
          </template>
        </SongMenuItem>
        <SongMenuSeparator />
        <SongMenuLabel label="ハミング" />
        <SongSubMenu label="シンガー3" :selected="styles.includes(selected)">
          <template #icon>
            <img :src="icon3" alt="" width="28" height="28" style="border-radius: 50%" />
          </template>
          <SongMenuItem
            v-for="style in styles"
            :key="style"
            :label="style"
            :selected="selected === style"
            @select="selected = style"
          >
            <template #icon>
              <img :src="icon3" alt="" width="28" height="28" style="border-radius: 50%" />
            </template>
          </SongMenuItem>
        </SongSubMenu>
      </SongDropdownMenu>`,
  }),
};
