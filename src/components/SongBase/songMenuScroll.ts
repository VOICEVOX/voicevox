import type { InjectionKey, Ref } from "vue";

export const songMenuScrollCountKey: InjectionKey<Readonly<Ref<number>>> =
  Symbol("songMenuScrollCount");
