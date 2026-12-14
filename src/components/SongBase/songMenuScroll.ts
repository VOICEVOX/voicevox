import type { InjectionKey, Ref } from "vue";

/** SongMenuの項目の一覧がスクロールされた回数。入れ子のメニューが、スクロールされたら閉じるために見る */
export const songMenuScrollCountKey: InjectionKey<Readonly<Ref<number>>> =
  Symbol("songMenuScrollCount");
