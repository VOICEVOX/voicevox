import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { fn } from "storybook/test";

import { TooltipProvider } from "reka-ui";
import PlayheadPositionDisplay from "../PlayheadPositionDisplay.vue";
import SingerRow from "../TrackCard/SingerRow.vue";
import Presentation from "./Presentation.vue";
import { useStore } from "@/store";

const meta: Meta<typeof Presentation> = {
  component: Presentation,
  args: {
    sidebarOpen: false,
    bpm: 120,
    beats: 4,
    beatType: 4,
    volume: 60,
    playing: false,
    loopEnabled: false,
    canUndo: true,
    canRedo: false,
    onGoToZero: fn(),
    onPlay: fn(),
    onStop: fn(),
    onToggleLoop: fn(),
    onUndo: fn(),
    onRedo: fn(),
  },
  parameters: {
    width: 1200,
  },
  render: (args) => ({
    components: { Presentation, PlayheadPositionDisplay, SingerRow },
    setup() {
      const store = useStore();
      return { args, store };
    },
    template: `
      <Presentation v-bind="args">
        <template #singer>
          <SingerRow :trackId="store.getters.SELECTED_TRACK_ID" />
        </template>
        <template #playheadPosition>
          <PlayheadPositionDisplay />
        </template>
      </Presentation>
    `,
  }),
  decorators: [
    (story, context) => ({
      components: { story, TooltipProvider },
      setup() {
        return { width: `${context.parameters.width}px` };
      },
      template: `<TooltipProvider><div :style="{ width }"><story /></div></TooltipProvider>`,
    }),
  ],
} satisfies Meta<typeof Presentation>;

export default meta;
type Story = StoryObj<typeof Presentation>;

export const Default: Story = {
  name: "デフォルト",
};

export const Playing: Story = {
  name: "再生中・ループあり",
  args: {
    playing: true,
    loopEnabled: true,
  },
};

// 幅が足りないときに、どの部品から隠れるかを確かめる
export const Narrow: Story = {
  name: "幅が狭い",
  parameters: {
    width: 900,
  },
};

export const Narrower: Story = {
  name: "幅がさらに狭い",
  parameters: {
    width: 760,
  },
};

export const Narrowest: Story = {
  name: "幅が最も狭い",
  parameters: {
    width: 640,
  },
};
