import type { StorybookConfig } from "@storybook/vue3-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],

  addons: [
    "@storybook/addon-links",
    "@storybook/addon-themes",
    "@storybook/addon-vitest",
    "@storybook/addon-docs",
  ],

  framework: {
    name: "@storybook/vue3-vite",
    options: {},
  },

  features: {
    docgenServer: true,
  },
};

export default config;
