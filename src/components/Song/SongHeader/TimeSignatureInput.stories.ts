import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { ref } from "vue";
import TimeSignatureInput from "./TimeSignatureInput.vue";

const meta: Meta<typeof TimeSignatureInput> = {
  component: TimeSignatureInput,
  args: {
    beats: 4,
    beatType: 4,
  },
  render: (args) => ({
    components: { TimeSignatureInput },
    setup() {
      const beats = ref(args.beats);
      const beatType = ref(args.beatType);
      return { beats, beatType };
    },
    template: `<TimeSignatureInput v-model:beats="beats" v-model:beatType="beatType" />`,
  }),
};

export default meta;
type Story = StoryObj<typeof TimeSignatureInput>;

export const Default: Story = {};
