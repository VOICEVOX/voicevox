import type { Project as UfProject } from "@sevenc-nanashi/utaformatix-ts";
import {
  DEFAULT_TPQN,
  createDefaultTempo,
  createDefaultTimeSignature,
  createDefaultTrack,
} from "../domain";
import type { VoicevoxScore } from "./common";
import { NoteId } from "@/type/preload";
import type { Note, Tempo, TimeSignature, Track } from "@/domain/project/type";
import { randomInt32, uuid4 } from "@/helpers/random";

/** 歌詞の前後の空白文字を取り除いたプロジェクトを作成する */
const trimLyrics = async (project: UfProject): Promise<UfProject> => {
  const { Project: UfProject } = await import("@sevenc-nanashi/utaformatix-ts");

  return new UfProject({
    ...project.data,
    project: {
      ...project.data.project,
      tracks: project.data.project.tracks.map((track) => ({
        ...track,
        notes: track.notes.map((note) => ({
          ...note,
          lyric: note.lyric.trim(),
        })),
      })),
    },
  });
};

/** UtaformatixのプロジェクトをVoicevoxの楽譜データに変換する */
export const ufProjectToVoicevox = async (
  project: UfProject,
): Promise<VoicevoxScore> => {
  const convertPosition = (
    position: number,
    sourceTpqn: number,
    targetTpqn: number,
  ) => {
    return Math.round(position * (targetTpqn / sourceTpqn));
  };

  const convertDuration = (
    startPosition: number,
    endPosition: number,
    sourceTpqn: number,
    targetTpqn: number,
  ) => {
    const convertedEndPosition = convertPosition(
      endPosition,
      sourceTpqn,
      targetTpqn,
    );
    const convertedStartPosition = convertPosition(
      startPosition,
      sourceTpqn,
      targetTpqn,
    );
    return Math.max(1, convertedEndPosition - convertedStartPosition);
  };

  const removeDuplicateTempos = (tempos: Tempo[]) => {
    return tempos.filter((value, index, array) => {
      return (
        index === array.length - 1 ||
        value.position !== array[index + 1].position
      );
    });
  };

  const removeDuplicateTimeSignatures = (timeSignatures: TimeSignature[]) => {
    return timeSignatures.filter((value, index, array) => {
      return (
        index === array.length - 1 ||
        value.measureNumber !== array[index + 1].measureNumber
      );
    });
  };

  // 歌詞をひらがなの単独音に変換する
  // NOTE: 空白文字が残っていると歌詞の種類の判定や変換に失敗するため、先に取り除く
  const trimmedProject = await trimLyrics(project);
  const convertedProject = trimmedProject.convertJapaneseLyrics(
    "auto",
    "KanaCv",
    {
      convertVowelConnections: true,
    },
  );

  // 480は固定値。
  // https://github.com/sdercolin/utaformatix-data?tab=readme-ov-file#value-conventions
  const projectTpqn = 480;
  const projectTempos = convertedProject.tempos;
  const projectTimeSignatures = convertedProject.timeSignatures;

  const tpqn = DEFAULT_TPQN;

  const tracks: Track[] = convertedProject.tracks.map((projectTrack) => {
    const trackNotes = projectTrack.notes;

    trackNotes.sort((a, b) => a.tickOn - b.tickOn);

    const notes = trackNotes.map((value): Note => {
      return {
        id: NoteId(uuid4()),
        position: convertPosition(value.tickOn, projectTpqn, tpqn),
        duration: convertDuration(
          value.tickOn,
          value.tickOff,
          projectTpqn,
          tpqn,
        ),
        noteNumber: value.key,
        lyric: value.lyric || null,
        phonemeSeedSource: randomInt32(),
      };
    });

    return {
      ...createDefaultTrack(),
      name: projectTrack.name,
      notes,
    };
  });

  let tempos = projectTempos.map((value): Tempo => {
    return {
      position: convertPosition(value.tickPosition, projectTpqn, tpqn),
      bpm: value.bpm,
    };
  });
  tempos = removeDuplicateTempos(tempos);
  // 先頭にテンポがない場合は追加する
  if (tempos.length === 0 || tempos[0].position !== 0) {
    tempos.unshift(createDefaultTempo(0));
  }

  let timeSignatures: TimeSignature[] = [];
  for (const ts of projectTimeSignatures) {
    const beats = ts.numerator;
    const beatType = ts.denominator;
    timeSignatures.push({
      // UtaFormatixは0から始まるので+1する
      measureNumber: ts.measurePosition + 1,
      beats,
      beatType,
    });
  }
  timeSignatures = removeDuplicateTimeSignatures(timeSignatures);
  // 先頭に拍子記号がない場合は追加する
  if (timeSignatures.length === 0 || timeSignatures[0].measureNumber !== 1) {
    timeSignatures.unshift(createDefaultTimeSignature(1));
  }

  return {
    tracks,
    tpqn,
    tempos,
    timeSignatures,
  };
};
