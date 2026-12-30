import type { SupportedExtensions as UfSupportedExtensions } from "@sevenc-nanashi/utaformatix-ts";
import type { IsEqual } from "@/type/utility";

type SupportedExtensions = UfSupportedExtensions | "vvproj";

// VOICEVOX形式、汎用的な形式、その他の形式の順。それぞれはアルファベット順。
export const projectNameToExtensions = [
  ["VOICEVOX", ["vvproj"]],
  ["MIDI (SMF)", ["mid"]],
  ["MusicXML", ["xml", "musicxml"]],
  ["CeVIO", ["ccs"]],
  ["DeepVocal", ["dv"]],
  ["OpenUtau", ["ustx"]],
  ["Piapro Studio", ["ppsf"]],
  ["Synthesizer V", ["s5p", "svp"]],
  ["UtaFormatix", ["ufdata"]],
  ["UTAU", ["ust"]],
  ["VOCALOID", ["vpr", "vsq", "vsqx"]],
  ["VoiSona", ["tssln"]],
] as const satisfies [string, SupportedExtensions[]][];

// ちゃんと全部の拡張子があるかチェック
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _: IsEqual<
  (typeof projectNameToExtensions)[number][1][number],
  SupportedExtensions
> = true;
