import type { Meta, StoryObj } from "@storybook/vue3-vite";

import SongScrollArea from "./SongScrollArea.vue";

const meta: Meta<typeof SongScrollArea> = {
  component: SongScrollArea,
  render: (args) => ({
    components: { SongScrollArea },
    setup() {
      return { args };
    },
    template: `
      <div style="display: flex; flex-direction: column; width: 200px; max-height: 160px; border: 1px solid var(--scheme-color-song-border)">
        <SongScrollArea v-bind="args">
          <div v-for="n in 20" :key="n" style="padding: 4px 8px">項目{{ n }}</div>
        </SongScrollArea>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<typeof SongScrollArea>;

export const Default: Story = {};
