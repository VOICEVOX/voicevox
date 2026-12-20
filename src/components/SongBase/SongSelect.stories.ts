import { ref } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";

import SongSelect from "./SongSelect.vue";
import SongSelectItem from "./SongSelectItem.vue";
import icon1 from "@/mock/engineMock/assets/icon_1.png";
import icon2 from "@/mock/engineMock/assets/icon_2.png";

const meta: Meta<typeof SongSelect> = {
  component: SongSelect as Record<keyof typeof SongSelect, unknown>,
  render: (args) => ({
    components: { SongSelect, SongSelectItem },
    setup() {
      const modelValue = ref(16);
      return { args, modelValue };
    },
    template: `
      <SongSelect v-bind="args" v-model="modelValue">
        <SongSelectItem v-for="n in [4, 8, 16, 32]" :key="n" :label="\`1/\${n}\`" :value="n" />
      </SongSelect>`,
  }),
};

export default meta;
type Story = StoryObj<typeof SongSelect>;

export const Default: Story = {
  args: {},
};

export const WithLabel: Story = {
  args: {
    label: "スナップ",
    size: "small",
    flat: true,
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

export const WithIcon: Story = {
  render: (args) => ({
    components: { SongSelect, SongSelectItem },
    setup() {
      const options = [
        { label: "シンガー1", icon: icon1 },
        { label: "シンガー2", icon: icon2 },
      ];
      const selected = ref(0);
      return { args, options, selected };
    },
    template: `
      <SongSelect v-bind="args" v-model="selected" label="歌い方">
        <template #value="{ modelValue }">
          <span style="display: flex; align-items: center; gap: 8px">
            <img :src="options[modelValue].icon" alt="" width="20" height="20" style="border-radius: 50%" />
            {{ options[modelValue].label }}
          </span>
        </template>
        <SongSelectItem v-for="(option, index) in options" :key="index" :value="index" :label="option.label">
          <span style="display: flex; align-items: center; gap: 8px">
            <img :src="option.icon" alt="" width="20" height="20" style="border-radius: 50%" />
            {{ option.label }}
          </span>
        </SongSelectItem>
      </SongSelect>`,
  }),
};
