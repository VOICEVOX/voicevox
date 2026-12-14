import { ref } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";

import SongDropdownMenu from "./SongDropdownMenu.vue";
import SongMenuItem from "./SongMenuItem.vue";
import SongMenuLabel from "./SongMenuLabel.vue";
import SongMenuSeparator from "./SongMenuSeparator.vue";
import SongSubMenu from "./SongSubMenu.vue";

const meta: Meta<typeof SongDropdownMenu> = {
  component: SongDropdownMenu,
  render: (args) => ({
    components: {
      SongDropdownMenu,
      SongMenuItem,
      SongMenuLabel,
      SongMenuSeparator,
      SongSubMenu,
    },
    setup() {
      const selected = ref("ノーマル");
      return { args, selected };
    },
    template: `
      <SongDropdownMenu v-bind="args">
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

export const Open: Story = {
  args: {
    open: true,
  },
};
