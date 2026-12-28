import {
  adjustPhonemeTimings,
  applyPhonemeTimingEdit,
  convertToFramePhonemes,
  getTensionEditableFrameRanges,
  toPhonemes,
  toPhonemeTimings,
} from "./domain";
import {
  mergeVolumeEditableFrameRanges,
  type VolumeEditableFrameRange,
} from "./volumeEditRanges";
import type { PhonemeTimingEditData } from "@/domain/project/type";
import { getOrThrow } from "@/helpers/mapHelper";
import type {
  EditorFrameAudioQuery,
  EditorFrameAudioQueryKey,
  Phrase,
} from "@/store/type";
import type { TrackId } from "@/type/preload";

type TensionEditablePhrase = Pick<
  Phrase,
  | "trackId"
  | "queryKey"
  | "startTime"
  | "minNonPauseStartFrame"
  | "maxNonPauseEndFrame"
>;

type DeriveTensionEditableFrameRangesOptions = {
  readonly phrases: Iterable<TensionEditablePhrase>;
  readonly phraseQueries: ReadonlyMap<
    EditorFrameAudioQueryKey,
    Pick<EditorFrameAudioQuery, "frameRate" | "phonemes">
  >;
  readonly phonemeTimingEditData: PhonemeTimingEditData;
  readonly trackId: TrackId;
  readonly frameRate: number;
};

/**
 * クエリのあるフレーズについて、テンションの編集を反映するフレーム区間を、編集可能区間として返す。
 * レンダリングと同じく、音素タイミングの編集を適用した音素列から求める。
 */
export const deriveTensionEditableFrameRanges = ({
  phrases,
  phraseQueries,
  phonemeTimingEditData,
  trackId,
  frameRate,
}: DeriveTensionEditableFrameRangesOptions) => {
  const ranges: VolumeEditableFrameRange[] = [];
  for (const phrase of phrases) {
    if (phrase.trackId !== trackId) {
      continue;
    }
    if (phrase.queryKey == undefined) {
      continue;
    }
    const phraseQuery = getOrThrow(phraseQueries, phrase.queryKey);
    if (phraseQuery.frameRate !== frameRate) {
      throw new Error(
        "The frame rate between the phrase query and the editor does not match.",
      );
    }

    const phonemeTimings = toPhonemeTimings(phraseQuery.phonemes);
    applyPhonemeTimingEdit(
      phonemeTimings,
      phonemeTimingEditData,
      phraseQuery.frameRate,
    );
    adjustPhonemeTimings(
      phonemeTimings,
      phrase.minNonPauseStartFrame,
      phrase.maxNonPauseEndFrame,
    );
    const framePhonemes = convertToFramePhonemes(toPhonemes(phonemeTimings));

    const phraseStartFrame = Math.round(phrase.startTime * frameRate);
    ranges.push(
      ...getTensionEditableFrameRanges(framePhonemes, phraseStartFrame),
    );
  }

  return mergeVolumeEditableFrameRanges(ranges);
};
