import type {
  AudioItem,
  AudioStoreState,
  EditorAudioQuery,
  SettingStoreState,
} from "./type";
import { convertAudioQueryFromEditorToEngine } from "./proxy";
import { generateTempUniqueId } from "./utility";
import { ensureNotNullish, type Brand } from "@/type/utility";

/**
 * リップシンク用のlabファイルの中身を生成する。
 *
 * @param audioDuration 生成された音声の長さ（秒）
 * @param offset labの開始時刻（100ナノ秒単位）
 */
export async function generateLabFromAudioQuery(
  audioQuery: EditorAudioQuery,
  audioDuration: number,
  offset: number = 0,
) {
  const speedScale = audioQuery.speedScale;

  let labString = "";
  let timestamp = offset;

  // NOTE: エンジンは音素の長さを1つずつ丸めるので、AudioQueryから計算した長さは音声の長さと一致しない。
  // 最後の時刻を音声の終わりに合わせ、途中の時刻もそれを超えないようにする。
  const endTimestamp = offset + audioDuration * 10000000;
  const advanceTimestamp = (length: number) => {
    timestamp = Math.min(
      timestamp + (length * 10000000) / speedScale,
      endTimestamp,
    );
  };

  labString += timestamp.toFixed() + " ";
  advanceTimestamp(audioQuery.prePhonemeLength);
  labString += timestamp.toFixed() + " ";
  labString += "pau" + "\n";

  audioQuery.accentPhrases.forEach((accentPhrase) => {
    accentPhrase.moras.forEach((mora) => {
      if (mora.consonantLength != undefined && mora.consonant != undefined) {
        labString += timestamp.toFixed() + " ";
        advanceTimestamp(mora.consonantLength);
        labString += timestamp.toFixed() + " ";
        labString += mora.consonant + "\n";
      }
      labString += timestamp.toFixed() + " ";
      advanceTimestamp(mora.vowelLength);
      labString += timestamp.toFixed() + " ";
      if (mora.vowel != "N") {
        labString += mora.vowel.toLowerCase() + "\n";
      } else {
        labString += mora.vowel + "\n";
      }
    });
    if (accentPhrase.pauseMora != undefined) {
      labString += timestamp.toFixed() + " ";
      advanceTimestamp(
        accentPhrase.pauseMora.vowelLength * audioQuery.pauseLengthScale,
      );
      labString += timestamp.toFixed() + " ";
      labString += accentPhrase.pauseMora.vowel + "\n";
    }
  });

  labString += timestamp.toFixed() + " ";
  timestamp = endTimestamp;
  labString += timestamp.toFixed() + " ";
  labString += "pau" + "\n";

  return labString;
}

export type AudioUniqueId = Brand<string, "AudioUniqueId">;

export async function generateUniqueIdAndQuery(
  state: AudioStoreState & SettingStoreState,
  audioItem: AudioItem,
) {
  audioItem = JSON.parse(JSON.stringify(audioItem)) as AudioItem;
  const audioQuery = ensureNotNullish(audioItem.query);
  const engineId = audioItem.voice.engineId;
  audioQuery.outputSamplingRate =
    state.engineSettings[engineId].outputSamplingRate;
  audioQuery.outputStereo = state.savingSetting.outputStereo;

  const id = await generateTempUniqueId([
    audioItem.text,
    audioQuery,
    audioItem.voice,
    audioItem.morphingInfo,
    state.experimentalSetting.enableInterrogativeUpspeak, // このフラグが違うと、同じAudioQueryで違う音声が生成されるので追加
  ]);
  const engineAudioQuery = convertAudioQueryFromEditorToEngine(
    audioQuery,
    state.engineManifests[engineId].defaultSamplingRate,
  );
  return { id: id as AudioUniqueId, audioQuery: engineAudioQuery };
}

export function isMorphable(
  state: AudioStoreState,
  {
    audioItem,
  }: {
    audioItem: AudioItem;
  },
) {
  if (audioItem.morphingInfo?.targetStyleId == undefined) return false;
  const { engineId, styleId } = audioItem.voice;
  const info =
    state.morphableTargetsInfo[engineId]?.[styleId]?.[
      audioItem.morphingInfo.targetStyleId
    ];
  if (info == undefined) return false;
  return info.isMorphable;
}

export class NotMorphableError extends Error {
  constructor() {
    super("モーフィングの設定が無効です。");
  }
}

export function handlePossiblyNotMorphableError(e: unknown) {
  if (e instanceof NotMorphableError) {
    return e.message;
  } else {
    window.backend.logError(e);
    return;
  }
}

/**
 * AudioQueryから音声の長さを計算する(秒)
 */
export function calculateAudioLength(audioQuery: EditorAudioQuery) {
  if (audioQuery.accentPhrases.length === 0) return 0;

  let length = 0;
  length += audioQuery.prePhonemeLength;
  audioQuery.accentPhrases.forEach((accentPhrase) => {
    accentPhrase.moras.forEach((mora) => {
      if (mora.consonantLength != undefined) {
        length += mora.consonantLength;
      }
      length += mora.vowelLength;
    });
    if (accentPhrase.pauseMora != undefined) {
      length +=
        accentPhrase.pauseMora.vowelLength * audioQuery.pauseLengthScale;
    }
  });
  length += audioQuery.postPhonemeLength;
  return length / audioQuery.speedScale;
}
