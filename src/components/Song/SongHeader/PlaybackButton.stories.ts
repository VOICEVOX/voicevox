import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { fn } from "storybook/test";

import { TooltipProvider } from "reka-ui";
import PlaybackButton from "./PlaybackButton.vue";

const meta: Meta<typeof PlaybackButton> = {
  component: PlaybackButton,
  args: {
    playing: false,
    onClick: fn(),
  },
  decorators: [
    () => ({
      components: { TooltipProvider },
      template: `<TooltipProvider><story /></TooltipProvider>`,
    }),
  ],
};

export default meta;
type Story = StoryObj<typeof PlaybackButton>;

export const Play: Story = {
  name: "再生",
  args: {
    playing: false,
  },
};

export const Stop: Story = {
  name: "停止",
  args: {
    playing: true,
  },
};
