import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { TooltipProvider } from "reka-ui";
import { ref } from "vue";
import TempoInput from "./TempoInput.vue";

const meta: Meta<typeof TempoInput> = {
  component: TempoInput,
  args: {
    modelValue: 120,
  },
  render: (args) => ({
    components: { TempoInput, TooltipProvider },
    setup() {
      const bpm = ref(args.modelValue);
      return { bpm };
    },
    template: `
      <TooltipProvider>
        <TempoInput v-model="bpm" />
      </TooltipProvider>`,
  }),
};

export default meta;
type Story = StoryObj<typeof TempoInput>;

export const Default: Story = {};
