import type { Patch } from "immer";
import { z } from "zod";
import type { Project as UfProject } from "@sevenc-nanashi/utaformatix-ts";
import { createCommandMutationTree, type PayloadRecipeTree } from "./command";
import type {
  MutationTree,
  MutationsBase,
  GettersBase,
  ActionsBase,
  StoreOptions,
  PayloadFunction,
  Store,
  DotNotationActionContext,
} from "./vuex";
import type { WavStream } from "@/domain/wavStream";
import type {
  AccentPhrase,
  AudioQuery,
  EngineManifest,
  SupportedDevicesInfo,
  UserDictWord,
  MorphableTargetInfo,
  FrameAudioQuery,
  Note as NoteForRequestToEngine,
} from "@/openapi";
import type {
  CharacterInfo,
  DefaultStyleId,
  AcceptRetrieveTelemetryStatus,
  AcceptTermsStatus,
  MoraDataType,
  SavingSetting,
  ThemeConf,
  ExperimentalSettingType,
  ToolbarSettingType,
  UpdateInfo,
  Preset,
  MorphingInfo,
  ActivePointScrollMode,
  EngineInfo,
  ConfirmedTips,
  EngineDirValidationResult,
  EngineSettings,
  MorphableTargetInfoTable,
  EngineSettingType,
  Voice,
  EngineId,
  VoiceId,
  SpeakerId,
  StyleId,
  AudioKey,
  PresetKey,
  RootMiscSettingType,
  EditorType,
  NoteId,
  CommandId,
  TrackId,
} from "@/type/preload";
import type { IEngineConnectorFactory } from "@/infrastructures/EngineConnector";
import type {
  TextDialogResult,
  NotifyAndNotShowAgainButtonOption,
  MessageDialogOptions,
  ConfirmDialogOptions,
  WarningDialogOptions,
} from "@/components/Dialog/Dialog";
import type { HotkeySettingType } from "@/domain/hotkeyAction";
import type { OssLicenseInfo } from "@/domain/staticAssets";
import type {
  MultiFileProjectFormat,
  SingleFileProjectFormat,
} from "@/song/utaformatixProject/utils";
import type {
  Note,
  PhonemeTimingEdit,
  Singer,
  SingingTeacher,
  Tempo,
  TensionEditValue,
  TimeSignature,
  Track,
  VolumeEditValue,
} from "@/domain/project/type";
import type { LatestProjectType } from "@/infrastructures/projectFile/type";
import type { WavFormat } from "@/helpers/fileDataGenerator";
import type { Result } from "@/type/result";

/**
 * エディタ用のAudioQuery
 */
export type EditorAudioQuery = Omit<
  AudioQuery,
  "outputSamplingRate" | "pauseLengthScale"
> & {
  outputSamplingRate: number | "engineDefault";
  pauseLengthScale: number; // エンジンと違って必須
};

export type AudioItem = {
  text: string;
  voice: Voice;
  query?: EditorAudioQuery;
  presetKey?: PresetKey;
  morphingInfo?: MorphingInfo;
};

export type Command = {
  id: CommandId;
  undoPatches: Patch[];
  redoPatches: Patch[];
};

export type EngineState = "STARTING" | "FAILED_STARTING" | "ERROR" | "READY";

// ポートが塞がれていたときの代替ポート情報
export type AltPortInfos = Record<EngineId, string>;

export type SaveResult =
  "SUCCESS" | "WRITE_ERROR" | "ENGINE_ERROR" | "UNKNOWN_ERROR" | "CANCELED";
export type SaveResultObject = {
  result: SaveResult;
  path: string | undefined;
  errorMessage?: string;
};
export type ErrorTypeForSaveAllResultDialog = {
  path: string;
  message: string;
};

export type WatchStoreStatePlugin = (
  store: Store<State, AllGetters, AllActions, AllMutations>,
) => void;

export type StoreType<T, U extends "getter" | "mutation" | "action"> = {
  [
    P in keyof T as Extract<keyof T[P], U> extends never ? never : P
  ]: T[P] extends {
    [K in U]: infer R;
  }
    ? U extends "action"
      ? R extends PayloadFunction
        ? R
        : never
      : R
    : never;
};

/*
 * Audio Store Types
 */

export type AudioStoreState = {
  characterInfos: Record<EngineId, CharacterInfo[]>;
  morphableTargetsInfo: Record<EngineId, MorphableTargetInfoTable>;
  audioKeysWithInitializingSpeaker: AudioKey[];
  audioItems: Record<AudioKey, AudioItem>;
  audioKeys: AudioKey[];
  _activeAudioKey?: AudioKey;
  _selectedAudioKeys?: AudioKey[];
  _audioPlayStartPoint?: number;
  nowPlayingContinuously: boolean;
};

export type AudioStoreTypes = {
  ACTIVE_AUDIO_KEY: {
    getter: AudioKey | undefined;
  };

  SELECTED_AUDIO_KEYS: {
    getter: AudioKey[];
  };

  PLAYBACK_START_ACCENT_PHRASE_INDEX: {
    getter: number | undefined;
  };

  LOAD_CHARACTER: {
    action(payload: { engineId: EngineId }): void;
  };

  SET_CHARACTER_INFOS: {
    mutation: { engineId: EngineId; characterInfos: CharacterInfo[] };
  };

  CHARACTER_INFO: {
    getter(engineId: EngineId, styleId: StyleId): CharacterInfo | undefined;
  };

  VOICE_NAME: {
    getter(voice: Voice): string;
  };

  USER_ORDERED_CHARACTER_INFOS: {
    getter(type: "all" | "singerLike" | "talk"): CharacterInfo[] | undefined;
  };

  SETUP_SPEAKER: {
    action(payload: {
      audioKeys: AudioKey[];
      engineId: EngineId;
      styleId: StyleId;
    }): void;
  };

  SET_AUDIO_KEYS_WITH_INITIALIZING_SPEAKER: {
    mutation: { audioKeys: AudioKey[] };
  };

  SET_ACTIVE_AUDIO_KEY: {
    mutation: { audioKey?: AudioKey };
    action(payload: { audioKey?: AudioKey }): void;
  };

  SET_SELECTED_AUDIO_KEYS: {
    mutation: { audioKeys?: AudioKey[] };
    action(payload: { audioKeys?: AudioKey[] }): void;
  };

  SET_PLAYBACK_START_ACCENT_PHRASE_INDEX: {
    mutation: { startPoint?: number };
    action(payload: { startPoint?: number }): void;
  };

  SET_NOW_PLAYING_CONTINUOUSLY: {
    mutation: { nowPlaying: boolean };
  };

  GENERATE_AUDIO_ITEM: {
    action(payload: {
      text?: string;
      voice?: Voice;
      presetKey?: PresetKey;
      baseAudioItem?: AudioItem;
    }): Promise<AudioItem>;
  };

  REGISTER_AUDIO_ITEM: {
    action(payload: {
      audioItem: AudioItem;
      prevAudioKey?: AudioKey;
    }): Promise<AudioKey>;
  };

  INSERT_AUDIO_ITEM: {
    mutation: {
      audioItem: AudioItem;
      audioKey: AudioKey;
      prevAudioKey: AudioKey | undefined;
    };
  };

  INSERT_AUDIO_ITEMS: {
    mutation: {
      audioKeyItemPairs: { audioItem: AudioItem; audioKey: AudioKey }[];
      prevAudioKey: AudioKey | undefined;
    };
  };

  REMOVE_AUDIO_ITEM: {
    mutation: { audioKey: AudioKey };
  };

  SET_AUDIO_KEYS: {
    mutation: { audioKeys: AudioKey[] };
  };

  REMOVE_ALL_AUDIO_ITEM: {
    action(): void;
  };

  SET_AUDIO_ITEM_TEXT: {
    mutation: { audioKey: AudioKey; text: string };
  };

  SET_AUDIO_ITEM_SPEED_SCALE: {
    mutation: { audioKey: AudioKey; speedScale: number };
  };

  SET_AUDIO_ITEM_PITCH_SCALE: {
    mutation: { audioKey: AudioKey; pitchScale: number };
  };

  SET_AUDIO_ITEM_INTONATION_SCALE: {
    mutation: { audioKey: AudioKey; intonationScale: number };
  };

  SET_AUDIO_ITEM_VOLUME_SCALE: {
    mutation: { audioKey: AudioKey; volumeScale: number };
  };

  SET_AUDIO_ITEM_PAUSE_LENGTH_SCALE: {
    mutation: { audioKey: AudioKey; pauseLengthScale: number };
  };

  SET_AUDIO_ITEM_PRE_PHONEME_LENGTH: {
    mutation: { audioKey: AudioKey; prePhonemeLength: number };
  };

  SET_AUDIO_ITEM_POST_PHONEME_LENGTH: {
    mutation: { audioKey: AudioKey; postPhonemeLength: number };
  };

  LOAD_MORPHABLE_TARGETS: {
    action(payload: { engineId: EngineId; baseStyleId: StyleId }): void;
  };

  SET_MORPHABLE_TARGETS: {
    mutation: {
      engineId: EngineId;
      baseStyleId: StyleId;
      morphableTargets?: Exclude<
        Record<number, MorphableTargetInfo>,
        undefined
      >;
    };
  };

  SET_MORPHING_INFO: {
    mutation: {
      audioKey: AudioKey;
      morphingInfo: MorphingInfo | undefined;
    };
  };

  MORPHING_SUPPORTED_ENGINES: {
    getter: string[];
  };

  VALID_MORPHING_INFO: {
    getter(audioItem: AudioItem): boolean;
  };

  SET_AUDIO_QUERY: {
    mutation: { audioKey: AudioKey; audioQuery: EditorAudioQuery };
    action(payload: { audioKey: AudioKey; audioQuery: EditorAudioQuery }): void;
  };

  FETCH_AUDIO_QUERY: {
    action(payload: {
      text: string;
      engineId: EngineId;
      styleId: StyleId;
    }): Promise<EditorAudioQuery>;
  };

  SET_AUDIO_ITEM_VOICE: {
    mutation: { audioKey: AudioKey; voice: Voice };
  };

  SET_ACCENT_PHRASES: {
    mutation: { audioKey: AudioKey; accentPhrases: AccentPhrase[] };
  };

  FETCH_ACCENT_PHRASES: {
    action(payload: {
      text: string;
      engineId: EngineId;
      styleId: StyleId;
      isKana?: boolean;
    }): Promise<AccentPhrase[]>;
  };

  SET_SINGLE_ACCENT_PHRASE: {
    mutation: {
      audioKey: AudioKey;
      accentPhraseIndex: number;
      accentPhrases: AccentPhrase[];
    };
  };

  SET_AUDIO_ITEM_MORA_DATA: {
    mutation: {
      audioKey: AudioKey;
      accentPhraseIndex: number;
      moraIndex: number;
      data: number;
      type: MoraDataType;
    };
  };

  APPLY_AUDIO_ITEM_PRESET: {
    mutation: { audioKey: AudioKey };
  };

  FETCH_MORA_DATA: {
    action(payload: {
      accentPhrases: AccentPhrase[];
      engineId: EngineId;
      styleId: StyleId;
    }): Promise<AccentPhrase[]>;
  };

  FETCH_AND_COPY_MORA_DATA: {
    action(payload: {
      accentPhrases: AccentPhrase[];
      engineId: EngineId;
      styleId: StyleId;
      copyIndexes: number[];
    }): Promise<AccentPhrase[]>;
  };

  DEFAULT_AUDIO_FILE_NAME: {
    getter(audioKey: AudioKey): string;
  };

  GET_ACCENT_PHRASE_START_TIME: {
    action(payload: { audioKey: AudioKey }): number[];
  };

  /**
   * audioItemと再生開始位置を元に、音声とそれを何秒から再生すべきかを、適切なAPIからあるいはキャッシュから取得・計算する。
   */
  // NOTE: この関数が返すのは音声だけではなく再生開始位置も含まれるため、FETCHとは呼ばずPREPAREとした。
  PREPARE_AUDIO_FOR_PLAYBACK: {
    action(payload: {
      audioItem: AudioItem;
      signal?: AbortSignal;
      /** 元の音声上の再生開始位置（秒）。 */
      playbackStartPosition: number;
    }): Promise<{
      stream: ReadableStream<Uint8Array>;
      /** streamを先頭から読み飛ばすべき量（秒）。 */
      streamOffset: number;
      /** 今回ストリーミング合成APIで取得した音声か。キャッシュの場合は常にfalse。 */
      isStreamingSynthesis: boolean;
    }>;
  };

  IS_STREAMING_SYNTHESIS_SUPPORTED: {
    getter: (audioItem: AudioItem) => boolean;
  };

  /**
   * 音声と、それに対応するlab・テキストを生成する。ファイルへの書き出しは行わない。
   */
  GENERATE_AUDIO: {
    action(payload: {
      audioKey: AudioKey;
      /** labの開始時刻。音声を繋げて書き出すときに、1つ前の音声のlabの終了時刻を渡す。 */
      // TODO: labをずらす処理を呼び出し側に移動する
      // ref: https://github.com/VOICEVOX/voicevox/issues/3227
      labOffset?: number;
    }): Promise<
      Result<
        {
          audio: Blob;
          lab: string;
          text: string;
        },
        "engine"
      >
    >;
  };

  GENERATE_AND_SAVE_AUDIO_FILE: {
    action(payload: {
      audioKey: AudioKey;
      filePath?: string;
    }): SaveResultObject;
  };

  MULTI_GENERATE_AND_SAVE_AUDIO_FILE: {
    action(payload: {
      audioKeys: AudioKey[];
      dirPath?: string;
      callback?: (finishedCount: number) => void;
    }): SaveResultObject[] | "canceled";
  };

  GENERATE_AND_CONNECT_AND_SAVE_AUDIO_FILE: {
    action(payload: {
      filePath?: string;
      callback?: (finishedCount: number, totalCount: number) => void;
    }): SaveResultObject;
  };

  CONNECT_AND_EXPORT_TEXT: {
    action(payload: { filePath?: string }): SaveResultObject | undefined;
  };

  SET_AUDIO_ITEM_PRESET_KEY: {
    mutation: {
      audioKey: AudioKey;
      presetKey: PresetKey | undefined;
    };
  };
};

/*
 * Audio Command Store Types
 */

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type AudioCommandStoreState = {
  //
};

export type AudioCommandStoreTypes = {
  COMMAND_REGISTER_AUDIO_ITEM: {
    mutation: {
      audioItem: AudioItem;
      audioKey: AudioKey;
      prevAudioKey: AudioKey | undefined;
    };
    action(payload: {
      audioItem: AudioItem;
      prevAudioKey: AudioKey | undefined;
    }): Promise<AudioKey>;
  };

  COMMAND_MULTI_REMOVE_AUDIO_ITEM: {
    mutation: { audioKeys: AudioKey[] };
    action(payload: { audioKeys: AudioKey[] }): void;
  };

  COMMAND_SET_AUDIO_KEYS: {
    mutation: { audioKeys: AudioKey[] };
    action(payload: { audioKeys: AudioKey[] }): void;
  };

  COMMAND_CHANGE_DISPLAY_TEXT: {
    action(payload: { audioKey: AudioKey; text: string }): void;
  };

  COMMAND_CHANGE_AUDIO_ITEM_TEXT: {
    mutation: { audioKey: AudioKey; text: string } & (
      | { update: "Text" }
      | { update: "AccentPhrases"; accentPhrases: AccentPhrase[] }
      | { update: "AudioQuery"; query: EditorAudioQuery }
    );
    action(payload: { audioKey: AudioKey; text: string }): void;
  };

  COMMAND_MULTI_CHANGE_VOICE: {
    mutation: {
      voice: Voice;
      changes: Record<
        AudioKey,
        | {
            update: "AccentPhrases";
            accentPhrases: AccentPhrase[];
          }
        | {
            update: "AudioQuery";
            query: EditorAudioQuery;
          }
        | {
            update: "OnlyVoice";
          }
      >;
    };
    action(payload: { audioKeys: AudioKey[]; voice: Voice }): void;
  };

  COMMAND_CHANGE_ACCENT: {
    mutation: { audioKey: AudioKey; accentPhrases: AccentPhrase[] };
    action(payload: {
      audioKey: AudioKey;
      accentPhraseIndex: number;
      accent: number;
    }): void;
  };

  COMMAND_CHANGE_ACCENT_PHRASE_SPLIT: {
    mutation: { audioKey: AudioKey; accentPhrases: AccentPhrase[] };
    action(
      payload: { audioKey: AudioKey; accentPhraseIndex: number } & (
        { isPause: false; moraIndex: number } | { isPause: true }
      ),
    ): void;
  };

  COMMAND_DELETE_ACCENT_PHRASE: {
    action(payload: { audioKey: AudioKey; accentPhraseIndex: number }): void;
  };

  COMMAND_CHANGE_SINGLE_ACCENT_PHRASE: {
    mutation: { audioKey: AudioKey; accentPhrases: AccentPhrase[] };
    action(payload: {
      audioKey: AudioKey;
      newPronunciation: string;
      accentPhraseIndex: number;
      popUntilPause: boolean;
    }): void;
  };

  COMMAND_MULTI_RESET_MORA_PITCH_AND_LENGTH: {
    action(payload: { audioKeys: AudioKey[] }): void;
  };

  COMMAND_RESET_SELECTED_MORA_PITCH_AND_LENGTH: {
    action(payload: {
      audioKey: AudioKey;
      accentPhraseIndex: number;
      type: "pitch" | "length" | "both";
    }): void;
  };

  COMMAND_SET_AUDIO_ITEM_MORA_DATA: {
    mutation: {
      audioKey: AudioKey;
      accentPhraseIndex: number;
      moraIndex: number;
      data: number;
      type: MoraDataType;
    };
    action(payload: {
      audioKey: AudioKey;
      accentPhraseIndex: number;
      moraIndex: number;
      data: number;
      type: MoraDataType;
    }): void;
  };

  COMMAND_SET_AUDIO_ITEM_MORA_DATA_ACCENT_PHRASE: {
    mutation: {
      audioKey: AudioKey;
      accentPhraseIndex: number;
      moraIndex: number;
      data: number;
      type: MoraDataType;
    };
    action(payload: {
      audioKey: AudioKey;
      accentPhraseIndex: number;
      moraIndex: number;
      data: number;
      type: MoraDataType;
    }): void;
  };

  COMMAND_MULTI_SET_AUDIO_ITEM_SPEED_SCALE: {
    mutation: { audioKeys: AudioKey[]; speedScale: number };
    action(payload: { audioKeys: AudioKey[]; speedScale: number }): void;
  };

  COMMAND_MULTI_SET_AUDIO_ITEM_PITCH_SCALE: {
    mutation: { audioKeys: AudioKey[]; pitchScale: number };
    action(payload: { audioKeys: AudioKey[]; pitchScale: number }): void;
  };

  COMMAND_MULTI_SET_AUDIO_ITEM_INTONATION_SCALE: {
    mutation: { audioKeys: AudioKey[]; intonationScale: number };
    action(payload: { audioKeys: AudioKey[]; intonationScale: number }): void;
  };

  COMMAND_MULTI_SET_AUDIO_ITEM_VOLUME_SCALE: {
    mutation: { audioKeys: AudioKey[]; volumeScale: number };
    action(payload: { audioKeys: AudioKey[]; volumeScale: number }): void;
  };

  COMMAND_MULTI_SET_AUDIO_ITEM_PAUSE_LENGTH_SCALE: {
    mutation: { audioKeys: AudioKey[]; pauseLengthScale: number };
    action(payload: { audioKeys: AudioKey[]; pauseLengthScale: number }): void;
  };

  COMMAND_MULTI_SET_AUDIO_ITEM_PRE_PHONEME_LENGTH: {
    mutation: { audioKeys: AudioKey[]; prePhonemeLength: number };
    action(payload: { audioKeys: AudioKey[]; prePhonemeLength: number }): void;
  };

  COMMAND_MULTI_SET_AUDIO_ITEM_POST_PHONEME_LENGTH: {
    mutation: { audioKeys: AudioKey[]; postPhonemeLength: number };
    action(payload: { audioKeys: AudioKey[]; postPhonemeLength: number }): void;
  };

  COMMAND_MULTI_SET_MORPHING_INFO: {
    mutation: {
      audioKeys: AudioKey[];
      morphingInfo: MorphingInfo | undefined;
    };
    action(payload: {
      audioKeys: AudioKey[];
      morphingInfo: MorphingInfo | undefined;
    }): void;
  };

  COMMAND_MULTI_SET_AUDIO_ITEM_PRESET: {
    mutation: {
      audioKeys: AudioKey[];
      presetKey: PresetKey | undefined;
    };
    action(payload: {
      audioKeys: AudioKey[];
      presetKey: PresetKey | undefined;
    }): void;
  };

  COMMAND_MULTI_APPLY_AUDIO_ITEM_PRESET: {
    mutation: { audioKeys: AudioKey[] };
    action(payload: { audioKeys: AudioKey[] }): void;
  };

  COMMAND_FULLY_APPLY_AUDIO_ITEM_PRESET: {
    mutation: { presetKey: PresetKey };
    action(payload: { presetKey: PresetKey }): void;
  };

  COMMAND_IMPORT_FROM_FILE: {
    mutation: {
      audioKeyItemPairs: { audioItem: AudioItem; audioKey: AudioKey }[];
    };
    action(
      payload:
        | { type: "dialog" }
        | { type: "path"; filePath: string }
        | { type: "file"; file: File },
    ): void;
  };

  COMMAND_PUT_TEXTS: {
    mutation: {
      audioKeyItemPairs: { audioItem: AudioItem; audioKey: AudioKey }[];
      prevAudioKey: AudioKey;
    };
    action(payload: {
      prevAudioKey: AudioKey;
      texts: string[];
      voice: Voice;
    }): AudioKey[];
  };
};

/*
 * Audio Player Store Types
 */

export type CurrentPlayState =
  | {
      type: "preparing";
    }
  | {
      type: "stopped";
    }
  | {
      type: "playing";
      audioKey: AudioKey;
      currentTime: number;
    };

export type AudioPlayerStoreState = {
  currentPlayState: CurrentPlayState;
};

export type AudioPlayerStoreTypes = {
  START_PLAYBACK: {
    action(payload: { audioKey: AudioKey }): boolean;
  };

  START_CONTINUOUS_PLAYBACK: {
    action(): void;
  };

  ACTIVE_AUDIO_ELEM_CURRENT_TIME_GETTER: {
    getter: () => number | undefined;
  };

  NOW_PLAYING: {
    getter: boolean;
  };

  SET_CURRENT_PLAY_STATE: {
    mutation: { currentPlayState: CurrentPlayState };
  };

  STOP_PLAYBACK: {
    action(): void;
  };

  PLAY_AUDIO_STREAM: {
    action(payload: {
      stream: WavStream;
      /** streamの先頭からの読み飛ばし量（秒）。 */
      streamOffset: number;
      /** 元の音声上の再生開始位置（秒）。 */
      playbackStartPosition: number;

      audioKey: AudioKey;
      signal: AbortSignal;
      isStreamingSynthesis: boolean;
    }): Promise<boolean>;
  };
};

/*
 * Song Store Types
 */

export type PhraseState =
  | "SINGER_IS_NOT_SET"
  | "WAITING_TO_BE_RENDERED"
  | "NOW_RENDERING"
  | "COULD_NOT_RENDER"
  | "RENDERED";

/**
 * エディタ用のFrameAudioQuery
 */
export type EditorFrameAudioQuery = FrameAudioQuery & { frameRate: number };

/**
 * 歌唱ピッチ
 */
export type SingingPitch = number[];

/**
 * 歌唱ボリューム
 */
export type SingingVolume = number[];

/**
 * 歌声
 */
export type SingingVoice = Blob;

const editorFrameAudioQueryKeySchema = z
  .string()
  .brand<"EditorFrameAudioQueryKey">();
export type EditorFrameAudioQueryKey = z.infer<
  typeof editorFrameAudioQueryKeySchema
>;
export const EditorFrameAudioQueryKey = (
  id: string,
): EditorFrameAudioQueryKey => editorFrameAudioQueryKeySchema.parse(id);

const singingPitchKeySchema = z.string().brand<"SingingPitchKey">();
export type SingingPitchKey = z.infer<typeof singingPitchKeySchema>;
export const SingingPitchKey = (id: string): SingingPitchKey =>
  singingPitchKeySchema.parse(id);

const singingVolumeKeySchema = z.string().brand<"SingingVolumeKey">();
export type SingingVolumeKey = z.infer<typeof singingVolumeKeySchema>;
export const SingingVolumeKey = (id: string): SingingVolumeKey =>
  singingVolumeKeySchema.parse(id);

const singingVoiceKeySchema = z.string().brand<"SingingVoiceKey">();
export type SingingVoiceKey = z.infer<typeof singingVoiceKeySchema>;
export const SingingVoiceKey = (id: string): SingingVoiceKey =>
  singingVoiceKeySchema.parse(id);

const sequenceIdSchema = z.string().brand<"SequenceId">();
export type SequenceId = z.infer<typeof sequenceIdSchema>;
export const SequenceId = (id: string): SequenceId =>
  sequenceIdSchema.parse(id);

/**
 * フレーズ（レンダリング区間）
 */
export type Phrase = {
  firstRestDuration: number;
  notes: Note[];
  startTime: number;
  minNonPauseStartFrame: number | undefined;
  maxNonPauseEndFrame: number | undefined;
  state: PhraseState;
  queryKey?: EditorFrameAudioQueryKey;
  singingPitchKey?: SingingPitchKey;
  singingVolumeKey?: SingingVolumeKey;
  singingVoiceKey?: SingingVoiceKey;
  trackId: TrackId; // NOTE: state.tracksと同期していないので使用する際は注意
};

/**
 * フレーズの生成に必要なデータ
 */
export type PhraseSource = {
  firstRestDuration: number;
  notes: Note[];
  startTime: number;
  trackId: TrackId;
};

const phraseKeySchema = z.string().brand<"PhraseKey">();
export type PhraseKey = z.infer<typeof phraseKeySchema>;
export const PhraseKey = (id: string): PhraseKey => phraseKeySchema.parse(id);

// 編集対象 ノート or ピッチ
export type SequencerEditTarget = "NOTE" | "PITCH";

// ノート編集ツール
export type NoteEditTool = "SELECT_FIRST" | "EDIT_FIRST";
// ピッチ編集ツール
export type PitchEditTool = "DRAW" | "ERASE";
// ボリューム編集ツール（VolumeEditor 専用）
export type VolumeEditTool = "DRAW" | "ERASE";
// テンション編集ツール（TensionEditor 専用）
export type TensionEditTool = "DRAW" | "ERASE";
// 音素タイミング編集ツール
export type PhonemeTimingEditTool = "MOVE" | "ERASE";
// パラメータパネル内の編集対象
// NOTE: 音素タイミング編集などを追加する際に拡張
export type ParameterPanelEditTarget = "PHONEME_TIMING" | "VOLUME" | "TENSION";

// プロジェクトの書き出しに使えるファイル形式
export type ExportSongProjectFileType =
  SingleFileProjectFormat | MultiFileProjectFormat;

export type TrackParameters = {
  gain: boolean;
  pan: boolean;
  soloAndMute: boolean;
};

export type SongExportSetting = {
  isMono: boolean;
  sampleRate: number;
  format: WavFormat;
  withLimiter: boolean;
  withTrackParameters: TrackParameters;
};

export type SongExportState =
  "EXPORTING_AUDIO" | "EXPORTING_LABEL" | "NOT_EXPORTING";

export type SongStoreState = {
  tpqn: number; // Ticks Per Quarter Note
  tempos: Tempo[];
  timeSignatures: TimeSignature[];
  tracks: Map<TrackId, Track>;
  trackOrder: TrackId[];
  _selectedTrackId: TrackId;
  editorFrameRate: number;
  phrases: Map<PhraseKey, Phrase>;
  phraseQueries: Map<EditorFrameAudioQueryKey, EditorFrameAudioQuery>;
  phraseSingingPitches: Map<SingingPitchKey, SingingPitch>;
  phraseSingingVolumes: Map<SingingVolumeKey, SingingVolume>;
  phraseSequenceIds: Map<PhraseKey, SequenceId>;
  sequencerZoomX: number;
  sequencerZoomY: number;
  sequencerSnapType: number;
  // sequencerEditTargetはUI上はシーケンサ全体ではなくピアノロールでの編集対象(ノート or ピッチ)を表す
  // TODO: 編集対象がわかりづらいため、ピアノロールの編集対象を表すものに変更する eg: pianoRollEditTarget
  sequencerEditTarget: SequencerEditTarget;
  sequencerNoteTool: NoteEditTool;
  sequencerPitchTool: PitchEditTool;
  sequencerVolumeTool: VolumeEditTool;
  sequencerTensionTool: TensionEditTool;
  sequencerPhonemeTimingTool: PhonemeTimingEditTool;
  parameterPanelEditTarget: ParameterPanelEditTarget;
  sequencerVolumeVisible: boolean;
  _selectedNoteIds: Set<NoteId>;
  editingLyricNoteId?: NoteId;
  nowPlaying: boolean;
  volume: number;
  startRenderingRequested: boolean;
  stopRenderingRequested: boolean;
  nowRendering: boolean;
  exportState: SongExportState;
  cancellationOfExportRequested: boolean;
  isSongSidebarOpen: boolean;
  isLoopEnabled: boolean;
  loopStartTick: number;
  loopEndTick: number;
};

export type SongStoreTypes = {
  SELECTED_TRACK_ID: {
    getter: TrackId;
  };

  SELECTED_NOTE_IDS: {
    getter: Set<NoteId>;
  };

  SETUP_SINGER: {
    action(payload: { singer: Singer }): void;
  };

  SET_SINGER: {
    mutation: { singer?: Singer; withRelated?: boolean; trackId: TrackId };
    action(payload: {
      singer: Singer | "default";
      withRelated?: boolean;
      trackId: TrackId;
    }): void;
  };

  SET_SINGING_TEACHER: {
    mutation: {
      singingTeacher?: SingingTeacher;
      trackId: TrackId;
    };
    action(payload: {
      singingTeacher?: SingingTeacher;
      trackId: TrackId;
    }): void;
  };

  SET_KEY_RANGE_ADJUSTMENT: {
    mutation: { keyRangeAdjustment: number; trackId: TrackId };
    action(payload: { keyRangeAdjustment: number; trackId: TrackId }): void;
  };

  SET_VOLUME_RANGE_ADJUSTMENT: {
    mutation: { volumeRangeAdjustment: number; trackId: TrackId };
    action(payload: { volumeRangeAdjustment: number; trackId: TrackId }): void;
  };

  SET_TPQN: {
    mutation: { tpqn: number };
    action(payload: { tpqn: number }): void;
  };

  SET_TEMPOS: {
    mutation: { tempos: Tempo[] };
    action(payload: { tempos: Tempo[] }): void;
  };

  SET_TEMPO: {
    mutation: { tempo: Tempo };
  };

  REMOVE_TEMPO: {
    mutation: { position: number };
  };

  SET_TIME_SIGNATURES: {
    mutation: { timeSignatures: TimeSignature[] };
    action(payload: { timeSignatures: TimeSignature[] }): void;
  };

  SET_TIME_SIGNATURE: {
    mutation: { timeSignature: TimeSignature };
  };

  REMOVE_TIME_SIGNATURE: {
    mutation: { measureNumber: number };
  };

  ALL_NOTE_IDS: {
    getter: Set<NoteId>;
  };

  OVERLAPPING_NOTE_IDS: {
    getter(trackId: TrackId): Set<NoteId>;
  };

  SET_NOTES: {
    mutation: { notes: Note[]; trackId: TrackId };
    action(payload: { notes: Note[]; trackId: TrackId }): void;
  };

  ADD_NOTES: {
    mutation: { notes: Note[]; trackId: TrackId };
  };

  UPDATE_NOTES: {
    mutation: { notes: Note[]; trackId: TrackId };
  };

  REMOVE_NOTES: {
    mutation: { noteIds: NoteId[]; trackId: TrackId };
  };

  SELECT_NOTES: {
    mutation: { noteIds: NoteId[] };
    action(payload: { noteIds: NoteId[] }): void;
  };

  SELECT_ALL_NOTES_IN_TRACK: {
    action({ trackId }: { trackId: TrackId }): void;
  };

  DESELECT_NOTES: {
    mutation: { noteIds: NoteId[] };
    action(payload: { noteIds: NoteId[] }): void;
  };

  DESELECT_ALL_NOTES: {
    mutation: undefined;
    action(): void;
  };

  SET_EDITING_LYRIC_NOTE_ID: {
    mutation: { noteId?: NoteId };
    action(payload: { noteId?: NoteId }): void;
  };

  UPSERT_PHONEME_TIMING_EDIT: {
    mutation: {
      noteId: NoteId;
      phonemeTimingEdit: PhonemeTimingEdit;
      trackId: TrackId;
    };
  };

  SET_PITCH_EDIT_DATA: {
    mutation: { pitchArray: number[]; startFrame: number; trackId: TrackId };
    action(payload: {
      pitchArray: number[];
      startFrame: number;
      trackId: TrackId;
    }): void;
  };

  SET_VOLUME_EDIT_DATA: {
    mutation: {
      volumeArray: VolumeEditValue[];
      startFrame: number;
      trackId: TrackId;
    };
    action(payload: {
      volumeArray: VolumeEditValue[];
      startFrame: number;
      trackId: TrackId;
    }): void;
  };

  SET_TENSION_EDIT_DATA: {
    mutation: {
      tensionArray: TensionEditValue[];
      startFrame: number;
      trackId: TrackId;
    };
    action(payload: {
      tensionArray: TensionEditValue[];
      startFrame: number;
      trackId: TrackId;
    }): void;
  };

  ERASE_PHONEME_TIMING_EDITS: {
    mutation: {
      targets: Array<{ noteId: NoteId; phonemeIndexInNote: number }>;
      trackId: TrackId;
    };
  };

  ERASE_PITCH_EDIT_DATA: {
    mutation: { startFrame: number; frameLength: number; trackId: TrackId };
  };

  ERASE_VOLUME_EDIT_DATA: {
    mutation: {
      ranges: Array<{ startFrame: number; endFrame: number }>;
      trackId: TrackId;
    };
  };

  ERASE_TENSION_EDIT_DATA: {
    mutation: {
      ranges: Array<{ startFrame: number; endFrame: number }>;
      trackId: TrackId;
    };
  };

  CLEAR_PITCH_EDIT_DATA: {
    mutation: { trackId: TrackId };
    action(payload: { trackId: TrackId }): void;
  };

  CLEAR_VOLUME_EDIT_DATA: {
    mutation: { trackId: TrackId };
    action(payload: { trackId: TrackId }): void;
  };

  CREATE_AND_SETUP_SONG_TRACK_RENDERER: {
    action(): void;
  };

  SET_PHRASES: {
    mutation: { phrases: Map<PhraseKey, Phrase> };
  };

  SET_STATE_TO_PHRASE: {
    mutation: {
      phraseKey: PhraseKey;
      phraseState: PhraseState;
    };
  };

  SET_QUERY_KEY_TO_PHRASE: {
    mutation: {
      phraseKey: PhraseKey;
      queryKey: EditorFrameAudioQueryKey | undefined;
    };
  };

  SET_SINGING_PITCH_KEY_TO_PHRASE: {
    mutation: {
      phraseKey: PhraseKey;
      singingPitchKey: SingingPitchKey | undefined;
    };
  };

  SET_SINGING_VOLUME_KEY_TO_PHRASE: {
    mutation: {
      phraseKey: PhraseKey;
      singingVolumeKey: SingingVolumeKey | undefined;
    };
  };

  SET_SINGING_VOICE_KEY_TO_PHRASE: {
    mutation: {
      phraseKey: PhraseKey;
      singingVoiceKey: SingingVoiceKey | undefined;
    };
  };

  SET_PHRASE_QUERIES: {
    mutation: {
      queries: Map<EditorFrameAudioQueryKey, EditorFrameAudioQuery>;
    };
  };

  SET_PHRASE_QUERY: {
    mutation: {
      queryKey: EditorFrameAudioQueryKey;
      query: EditorFrameAudioQuery;
    };
  };

  DELETE_PHRASE_QUERY: {
    mutation: { queryKey: EditorFrameAudioQueryKey };
  };

  SET_PHRASE_SINGING_PITCHES: {
    mutation: {
      singingPitches: Map<SingingPitchKey, SingingPitch>;
    };
  };

  SET_PHRASE_SINGING_PITCH: {
    mutation: {
      singingPitchKey: SingingPitchKey;
      singingPitch: SingingPitch;
    };
  };

  DELETE_PHRASE_SINGING_PITCH: {
    mutation: { singingPitchKey: SingingPitchKey };
  };

  SET_PHRASE_SINGING_VOLUMES: {
    mutation: {
      singingVolumes: Map<SingingVolumeKey, SingingVolume>;
    };
  };

  SET_PHRASE_SINGING_VOLUME: {
    mutation: {
      singingVolumeKey: SingingVolumeKey;
      singingVolume: SingingVolume;
    };
  };

  DELETE_PHRASE_SINGING_VOLUME: {
    mutation: { singingVolumeKey: SingingVolumeKey };
  };

  SET_PHRASE_SEQUENCE_ID: {
    mutation: { phraseKey: PhraseKey; sequenceId: SequenceId };
  };

  DELETE_PHRASE_SEQUENCE_ID: {
    mutation: { phraseKey: PhraseKey };
  };

  SELECTED_TRACK: {
    getter: Track;
  };

  SET_SNAP_TYPE: {
    mutation: { snapType: number };
    action(payload: { snapType: number }): void;
  };

  SET_ZOOM_X: {
    mutation: { zoomX: number };
    action(payload: { zoomX: number }): void;
  };

  SET_ZOOM_Y: {
    mutation: { zoomY: number };
    action(payload: { zoomY: number }): void;
  };

  SET_EDIT_TARGET: {
    mutation: { editTarget: SequencerEditTarget };
    action(payload: { editTarget: SequencerEditTarget }): void;
  };

  SET_SEQUENCER_NOTE_TOOL: {
    mutation: { sequencerNoteTool: NoteEditTool };
    action(payload: { sequencerNoteTool: NoteEditTool }): void;
  };

  SET_SEQUENCER_PITCH_TOOL: {
    mutation: { sequencerPitchTool: PitchEditTool };
    action(payload: { sequencerPitchTool: PitchEditTool }): void;
  };

  SET_SEQUENCER_VOLUME_TOOL: {
    mutation: { sequencerVolumeTool: VolumeEditTool };
    action(payload: { sequencerVolumeTool: VolumeEditTool }): void;
  };

  SET_SEQUENCER_TENSION_TOOL: {
    mutation: { sequencerTensionTool: TensionEditTool };
    action(payload: { sequencerTensionTool: TensionEditTool }): void;
  };

  SET_SEQUENCER_PHONEME_TIMING_TOOL: {
    mutation: { sequencerPhonemeTimingTool: PhonemeTimingEditTool };
    action(payload: {
      sequencerPhonemeTimingTool: PhonemeTimingEditTool;
    }): void;
  };

  SET_PARAMETER_PANEL_EDIT_TARGET: {
    mutation: { editTarget: ParameterPanelEditTarget };
    action(payload: { editTarget: ParameterPanelEditTarget }): void;
  };

  SET_SEQUENCER_VOLUME_VISIBLE: {
    mutation: { sequencerVolumeVisible: boolean };
    action(payload: { sequencerVolumeVisible: boolean }): void;
  };

  EXPORT_LABEL_FILES: {
    action(payload: { dirPath?: string }): SaveResultObject[];
  };

  EXPORT_AUDIO_FILE: {
    action(payload: {
      filePath?: string;
      setting: SongExportSetting;
    }): SaveResultObject;
  };

  EXPORT_STEM_AUDIO_FILE: {
    action(payload: {
      dirPath?: string;
      setting: SongExportSetting;
    }): SaveResultObject;
  };

  GENERATE_FILE_PATH_FOR_TRACK_EXPORT: {
    action(payload: {
      trackId: TrackId;
      directoryPath: string;
      extension: string;
    }): Promise<string>;
  };

  EXPORT_FILE: {
    action(payload: {
      filePath: string;
      content: Uint8Array;
    }): Promise<SaveResultObject>;
  };

  CANCEL_EXPORT: {
    action(): void;
  };

  FETCH_SING_FRAME_AUDIO_QUERY: {
    action(payload: {
      notes: NoteForRequestToEngine[];
      engineFrameRate: number;
      engineId: EngineId;
      styleId: StyleId;
    }): Promise<EditorFrameAudioQuery>;
  };

  FETCH_SING_FRAME_F0: {
    action(payload: {
      notes: NoteForRequestToEngine[];
      query: EditorFrameAudioQuery;
      engineId: EngineId;
      styleId: StyleId;
    }): Promise<number[]>;
  };

  FETCH_SING_FRAME_VOLUME: {
    action(payload: {
      notes: NoteForRequestToEngine[];
      query: EditorFrameAudioQuery;
      engineId: EngineId;
      styleId: StyleId;
    }): Promise<number[]>;
  };

  FRAME_SYNTHESIS: {
    action(payload: {
      query: EditorFrameAudioQuery;
      engineId: EngineId;
      styleId: StyleId;
    }): Promise<Blob>;
  };

  TICK_TO_SECOND: {
    getter(position: number): number;
  };

  SECOND_TO_TICK: {
    getter(time: number): number;
  };

  PLAYHEAD_POSITION: {
    getter: number;
  };

  SET_PLAYHEAD_POSITION: {
    action(payload: { position: number }): void;
  };

  SET_PLAYBACK_STATE: {
    mutation: { nowPlaying: boolean };
  };

  SING_PLAY_AUDIO: {
    action(): void;
  };

  SING_STOP_AUDIO: {
    action(): void;
  };

  SET_VOLUME: {
    mutation: { volume: number };
    action(payload: { volume: number }): void;
  };

  PLAY_PREVIEW_SOUND: {
    action(payload: { noteNumber: number; duration?: number }): void;
  };

  STOP_PREVIEW_SOUND: {
    action(payload: { noteNumber: number }): void;
  };

  SET_START_RENDERING_REQUESTED: {
    mutation: { startRenderingRequested: boolean };
  };

  SET_STOP_RENDERING_REQUESTED: {
    mutation: { stopRenderingRequested: boolean };
  };

  SET_NOW_RENDERING: {
    mutation: { nowRendering: boolean };
  };

  SET_EXPORT_STATE: {
    mutation: { exportState: SongExportState };
  };

  SET_CANCELLATION_OF_EXPORT_REQUESTED: {
    mutation: { cancellationOfExportRequested: boolean };
  };

  RENDER: {
    action(): void;
  };

  STOP_RENDERING: {
    action(): void;
  };

  COPY_NOTES_TO_CLIPBOARD: {
    action(): void;
  };

  COMMAND_CUT_NOTES_TO_CLIPBOARD: {
    action(): void;
  };

  COMMAND_PASTE_NOTES_FROM_CLIPBOARD: {
    action(): void;
  };

  COMMAND_QUANTIZE_SELECTED_NOTES: {
    action(): void;
  };

  CREATE_TRACK: {
    action(): { trackId: TrackId; track: Track };
  };

  INSERT_TRACK: {
    mutation: {
      trackId: TrackId;
      track: Track;
      prevTrackId: TrackId | undefined;
    };
    action(payload: {
      trackId: TrackId;
      track: Track;
      prevTrackId: TrackId | undefined;
    }): void;
  };

  DELETE_TRACK: {
    mutation: { trackId: TrackId };
    action(payload: { trackId: TrackId }): void;
  };

  SELECT_TRACK: {
    mutation: { trackId: TrackId };
    action(payload: { trackId: TrackId }): void;
  };

  SET_TRACK: {
    mutation: { trackId: TrackId; track: Track };
    action(payload: { trackId: TrackId; track: Track }): void;
  };

  SET_TRACKS: {
    mutation: { tracks: Map<TrackId, Track> };
    action(payload: { tracks: Map<TrackId, Track> }): Promise<void>;
  };

  SET_SONG_SIDEBAR_OPEN: {
    mutation: { isSongSidebarOpen: boolean };
    action(payload: { isSongSidebarOpen: boolean }): void;
  };

  SET_TRACK_NAME: {
    mutation: { trackId: TrackId; name: string };
    action(payload: { trackId: TrackId; name: string }): void;
  };

  SET_TRACK_MUTE: {
    mutation: { trackId: TrackId; mute: boolean };
    action(payload: { trackId: TrackId; mute: boolean }): void;
  };

  SET_TRACK_SOLO: {
    mutation: { trackId: TrackId; solo: boolean };
    action(payload: { trackId: TrackId; solo: boolean }): void;
  };

  SET_TRACK_GAIN: {
    mutation: { trackId: TrackId; gain: number };
    action(payload: { trackId: TrackId; gain: number }): void;
  };

  SET_TRACK_PAN: {
    mutation: { trackId: TrackId; pan: number };
    action(payload: { trackId: TrackId; pan: number }): void;
  };

  SET_SELECTED_TRACK: {
    mutation: { trackId: TrackId };
    action(payload: { trackId: TrackId }): void;
  };

  REORDER_TRACKS: {
    mutation: { trackOrder: TrackId[] };
    action(payload: { trackOrder: TrackId[] }): void;
  };

  UNSOLO_ALL_TRACKS: {
    mutation: undefined;
    action(): void;
  };

  CALC_RENDER_DURATION: {
    getter: number;
  };

  SYNC_TRACKS_AND_TRACK_CHANNEL_STRIPS: {
    action(): void;
  };

  SYNC_LOOP_RANGE_TO_TRANSPORT: {
    action(): void;
  };

  SYNC_PLAYHEAD_POSITION_TO_TRANSPORT: {
    action(): void;
  };

  SET_LOOP_ENABLED: {
    mutation: { isLoopEnabled: boolean };
    action(payload: { isLoopEnabled: boolean }): void;
  };

  SET_LOOP_RANGE: {
    mutation: { loopStartTick: number; loopEndTick: number };
    action(payload: { loopStartTick: number; loopEndTick: number }): void;
  };

  CLEAR_LOOP_RANGE: {
    action(): void;
  };

  EXPORT_SONG_PROJECT: {
    action(payload: {
      fileType: ExportSongProjectFileType;
      fileTypeLabel: string;
    }): Promise<SaveResultObject>;
  };

  GET_SEQUENCE_AUDIO_BUFFER: {
    getter(sequenceId: SequenceId): AudioBuffer | undefined;
  };
};

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type SongCommandStoreState = {
  //
};

export type SongCommandStoreTypes = {
  COMMAND_SET_SINGER: {
    mutation: { singer: Singer; withRelated?: boolean; trackId: TrackId };
    action(payload: {
      singer: Singer;
      withRelated?: boolean;
      trackId: TrackId;
    }): void;
  };

  COMMAND_SET_SINGING_TEACHER: {
    mutation: { singingTeacher: SingingTeacher; trackId: TrackId };
    action(payload: { singingTeacher: SingingTeacher; trackId: TrackId }): void;
  };

  COMMAND_SET_KEY_RANGE_ADJUSTMENT: {
    mutation: { keyRangeAdjustment: number; trackId: TrackId };
    action(payload: { keyRangeAdjustment: number; trackId: TrackId }): void;
  };

  COMMAND_SET_VOLUME_RANGE_ADJUSTMENT: {
    mutation: { volumeRangeAdjustment: number; trackId: TrackId };
    action(payload: { volumeRangeAdjustment: number; trackId: TrackId }): void;
  };

  COMMAND_SET_TEMPO: {
    mutation: { tempo: Tempo };
    action(payload: { tempo: Tempo }): void;
  };

  COMMAND_REMOVE_TEMPO: {
    mutation: { position: number };
    action(payload: { position: number }): void;
  };

  COMMAND_SET_TIME_SIGNATURE: {
    mutation: { timeSignature: TimeSignature };
    action(payload: { timeSignature: TimeSignature }): void;
  };

  COMMAND_REMOVE_TIME_SIGNATURE: {
    mutation: { measureNumber: number };
    action(payload: { measureNumber: number }): void;
  };

  COMMAND_ADD_NOTES: {
    mutation: { notes: Note[]; trackId: TrackId };
    action(payload: { notes: Note[]; trackId: TrackId }): void;
  };

  COMMAND_UPDATE_NOTES: {
    mutation: { notes: Note[]; trackId: TrackId };
    action(payload: { notes: Note[]; trackId: TrackId }): void;
  };

  COMMAND_REMOVE_NOTES: {
    mutation: { noteIds: NoteId[]; trackId: TrackId };
    action(payload: { noteIds: NoteId[]; trackId: TrackId }): void;
  };

  COMMAND_REMOVE_SELECTED_NOTES: {
    action(): void;
  };

  COMMAND_UPSERT_PHONEME_TIMING_EDIT: {
    mutation: {
      noteId: NoteId;
      phonemeTimingEdit: PhonemeTimingEdit;
      trackId: TrackId;
    };
    action(payload: {
      noteId: NoteId;
      phonemeTimingEdit: PhonemeTimingEdit;
      trackId: TrackId;
    }): void;
  };

  COMMAND_ERASE_PHONEME_TIMING_EDITS: {
    mutation: {
      targets: Array<{ noteId: NoteId; phonemeIndexInNote: number }>;
      trackId: TrackId;
    };
    action(payload: {
      targets: Array<{ noteId: NoteId; phonemeIndexInNote: number }>;
      trackId: TrackId;
    }): void;
  };

  COMMAND_SET_PITCH_EDIT_DATA: {
    mutation: { pitchArray: number[]; startFrame: number; trackId: TrackId };
    action(payload: {
      pitchArray: number[];
      startFrame: number;
      trackId: TrackId;
    }): void;
  };

  COMMAND_SET_VOLUME_EDIT_DATA: {
    mutation: {
      volumeArray: VolumeEditValue[];
      startFrame: number;
      trackId: TrackId;
    };
    action(payload: {
      volumeArray: VolumeEditValue[];
      startFrame: number;
      trackId: TrackId;
    }): void;
  };

  COMMAND_SET_TENSION_EDIT_DATA: {
    mutation: {
      tensionArray: TensionEditValue[];
      startFrame: number;
      trackId: TrackId;
    };
    action(payload: {
      tensionArray: TensionEditValue[];
      startFrame: number;
      trackId: TrackId;
    }): void;
  };

  COMMAND_ERASE_PITCH_EDIT_DATA: {
    mutation: { startFrame: number; frameLength: number; trackId: TrackId };
    action(payload: {
      startFrame: number;
      frameLength: number;
      trackId: TrackId;
    }): void;
  };

  COMMAND_ERASE_VOLUME_EDIT_DATA: {
    mutation: {
      ranges: Array<{ startFrame: number; endFrame: number }>;
      trackId: TrackId;
    };
    action(payload: {
      ranges: Array<{ startFrame: number; endFrame: number }>;
      trackId: TrackId;
    }): void;
  };

  COMMAND_ERASE_TENSION_EDIT_DATA: {
    mutation: {
      ranges: Array<{ startFrame: number; endFrame: number }>;
      trackId: TrackId;
    };
    action(payload: {
      ranges: Array<{ startFrame: number; endFrame: number }>;
      trackId: TrackId;
    }): void;
  };

  COMMAND_INSERT_EMPTY_TRACK: {
    mutation: {
      trackId: TrackId;
      track: Track;
      prevTrackId: TrackId;
    };
    action(payload: { prevTrackId: TrackId }): void;
  };

  COMMAND_DELETE_TRACK: {
    mutation: { trackId: TrackId };
    action(payload: { trackId: TrackId }): void;
  };

  COMMAND_DUPLICATE_TRACK: {
    action(payload: { trackId: TrackId }): void;
  };

  COMMAND_SET_TRACK_NAME: {
    mutation: { trackId: TrackId; name: string };
    action(payload: { trackId: TrackId; name: string }): void;
  };

  COMMAND_SET_TRACK_MUTE: {
    mutation: { trackId: TrackId; mute: boolean };
    action(payload: { trackId: TrackId; mute: boolean }): void;
  };

  COMMAND_SET_TRACK_SOLO: {
    mutation: { trackId: TrackId; solo: boolean };
    action(payload: { trackId: TrackId; solo: boolean }): void;
  };

  COMMAND_SET_TRACK_GAIN: {
    mutation: { trackId: TrackId; gain: number };
    action(payload: { trackId: TrackId; gain: number }): void;
  };

  COMMAND_SET_TRACK_PAN: {
    mutation: { trackId: TrackId; pan: number };
    action(payload: { trackId: TrackId; pan: number }): void;
  };

  COMMAND_REORDER_TRACKS: {
    mutation: { trackOrder: TrackId[] };
    action(payload: { trackOrder: TrackId[] }): void;
  };

  COMMAND_UNSOLO_ALL_TRACKS: {
    mutation: undefined;
    action(): void;
  };

  COMMAND_IMPORT_TRACKS: {
    mutation: {
      tpqn: number;
      tempos: Tempo[];
      timeSignatures: TimeSignature[];
      tracks: ({ track: Track; trackId: TrackId } & (
        | { overwrite: true; prevTrackId?: undefined }
        | { overwrite?: false; prevTrackId: TrackId }
      ))[];
    };
    action(payload: {
      tpqn: number;
      tempos: Tempo[];
      timeSignatures: TimeSignature[];
      tracks: Track[];
    }): void;
  };

  COMMAND_IMPORT_UTAFORMATIX_PROJECT: {
    action(payload: { project: UfProject; trackIndexes: number[] }): void;
  };

  COMMAND_IMPORT_VOICEVOX_PROJECT: {
    action(payload: {
      project: LatestProjectType;
      trackIndexes: number[];
    }): void;
  };
};

/*
 * Command Store Types
 */

export type CommandStoreState = {
  undoCommands: Record<EditorType, Command[]>;
  redoCommands: Record<EditorType, Command[]>;
};

export type CommandStoreTypes = {
  CAN_UNDO: {
    getter(editor: EditorType): boolean;
  };

  CAN_REDO: {
    getter(editor: EditorType): boolean;
  };

  UNDO: {
    mutation: { editor: EditorType };
    action(payload: { editor: EditorType }): void;
  };

  REDO: {
    mutation: { editor: EditorType };
    action(payload: { editor: EditorType }): void;
  };

  ACTIVATE_NEAREST_AUDIO_ITEM_IF_REMOVED: {
    action(payload: { previousAudioKeys: AudioKey[] }): void;
  };

  LAST_COMMAND_IDS: {
    getter: Record<EditorType, CommandId | null>;
  };

  CLEAR_COMMANDS: {
    mutation: undefined;
  };
};

/*
 * Engine Store Types
 */

export type EngineStoreState = {
  engineStates: Record<EngineId, EngineState>;
  engineSupportedDevices: Record<EngineId, SupportedDevicesInfo>;
  altPortInfos: AltPortInfos;
  downloadableDefaultEngineId?: EngineId;
};

export type EngineStoreTypes = {
  PULL_AND_INIT_ENGINE_INFOS: {
    action(): void;
  };

  SET_DOWNLOADABLE_DEFAULT_ENGINE_ID: {
    mutation: { downloadableDefaultEngineId?: EngineId };
  };

  SET_ENGINE_INFO: {
    mutation: { engineId: EngineId; engineInfo: EngineInfo };
  };

  PULL_ENGINE_INFOS: {
    action: (payload: { engineIds: EngineId[] }) => Promise<void>;
  };

  GET_SORTED_ENGINE_INFOS: {
    getter: EngineInfo[];
  };

  PULL_ALT_PORT_INFOS: {
    action(): Promise<AltPortInfos>;
  };

  SET_ALT_PORT_INFOS: {
    mutation: { altPortInfos: AltPortInfos };
  };

  SET_ENGINE_MANIFESTS: {
    mutation: { engineManifests: Record<EngineId, EngineManifest> };
  };

  FETCH_AND_SET_ENGINE_MANIFESTS: {
    action(): void;
  };

  IS_ALL_ENGINE_READY: {
    getter: boolean;
  };

  IS_ENGINE_READY: {
    getter(engineId: EngineId): boolean;
  };

  START_WAITING_ENGINE: {
    action(payload: { engineId: EngineId }): void;
  };

  RESTART_ENGINES: {
    action(payload: { engineIds: EngineId[] }): Promise<{
      success: boolean;
      anyNewCharacters: boolean;
    }>;
  };

  POST_ENGINE_START: {
    action(payload: { engineIds: EngineId[] }): Promise<{
      success: boolean;
      anyNewCharacters: boolean;
    }>;
  };

  DETECTED_ENGINE_ERROR: {
    action(payload: { engineId: EngineId }): void;
  };

  OPEN_ENGINE_DIRECTORY: {
    action(payload: { engineId: EngineId }): void;
  };

  SET_ENGINE_STATE: {
    mutation: { engineId: EngineId; engineState: EngineState };
  };

  IS_INITIALIZED_ENGINE_SPEAKER: {
    action(payload: { engineId: EngineId; styleId: StyleId }): Promise<boolean>;
  };

  INITIALIZE_ENGINE_CHARACTER: {
    action(payload: {
      engineId: EngineId;
      styleId: StyleId;
      uiLock: boolean;
    }): void;
  };

  VALIDATE_ENGINE_DIR: {
    action(payload: { engineDir: string }): Promise<EngineDirValidationResult>;
  };

  ADD_ENGINE_DIR: {
    action(payload: { engineDir: string }): Promise<void>;
  };

  REMOVE_ENGINE_DIR: {
    action(payload: { engineDir: string }): Promise<void>;
  };

  INSTALL_VVPP_ENGINE: {
    action: (path: string) => Promise<void>;
  };

  UNINSTALL_VVPP_ENGINE: {
    action: (engineId: EngineId) => Promise<void>;
  };

  SET_ENGINE_INFOS: {
    mutation: { engineIds: EngineId[]; engineInfos: EngineInfo[] };
  };

  SET_ENGINE_MANIFEST: {
    mutation: { engineId: EngineId; engineManifest: EngineManifest };
  };

  FETCH_AND_SET_ENGINE_MANIFEST: {
    action(payload: { engineId: EngineId }): void;
  };

  SET_ENGINE_SUPPORTED_DEVICES: {
    mutation: { engineId: EngineId; supportedDevices: SupportedDevicesInfo };
  };

  FETCH_AND_SET_ENGINE_SUPPORTED_DEVICES: {
    action(payload: { engineId: EngineId }): void;
  };

  ENGINE_CAN_USE_GPU: {
    getter: (engineId: EngineId) => boolean;
  };
};

/*
 * Index Store Types
 */

export type IndexStoreState = {
  defaultStyleIds: DefaultStyleId[];
  userCharacterOrder: SpeakerId[];
  isMultiEngineOffMode: boolean;
};

export type IndexStoreTypes = {
  GET_ALL_CHARACTER_INFOS: {
    getter: Map<SpeakerId, CharacterInfo>;
  };

  GET_ORDERED_ALL_CHARACTER_INFOS: {
    getter: CharacterInfo[];
  };

  GET_ALL_VOICES: {
    getter(styleType: "all" | "singerLike" | "talk"): Voice[];
  };

  GET_HOW_TO_USE_TEXT: {
    action(): Promise<string>;
  };

  GET_CONTACT_TEXT: {
    action(): Promise<string>;
  };

  GET_Q_AND_A_TEXT: {
    action(): Promise<string>;
  };

  GET_POLICY_TEXT: {
    action(): Promise<string>;
  };

  GET_OSS_LICENSES: {
    action(): Promise<OssLicenseInfo[]>;
  };

  GET_UPDATE_INFOS: {
    action(): Promise<UpdateInfo[]>;
  };

  GET_OSS_COMMUNITY_INFOS: {
    action(): Promise<string>;
  };

  GET_PRIVACY_POLICY_TEXT: {
    action(): Promise<string>;
  };

  LOAD_DEFAULT_STYLE_IDS: {
    action(): Promise<void>;
  };

  SET_DEFAULT_STYLE_IDS: {
    mutation: { defaultStyleIds: DefaultStyleId[] };
    action(payload: DefaultStyleId[]): void;
  };

  LOAD_USER_CHARACTER_ORDER: {
    action(): Promise<void>;
  };

  SET_USER_CHARACTER_ORDER: {
    mutation: { userCharacterOrder: SpeakerId[] };
    action(payload: SpeakerId[]): void;
  };

  GET_NEW_CHARACTERS: {
    action(): SpeakerId[];
  };

  INIT_VUEX: {
    action(): void;
  };

  SET_IS_MULTI_ENGINE_OFF_MODE: {
    mutation: { isMultiEngineOffMode: boolean };
    action(payload: boolean): void;
  };
};

/*
 * Project Store Types
 */

export type ProjectStoreState = {
  projectFilePath?: string;
  savedLastCommandIds: Record<EditorType, CommandId | null>;
};

export type ProjectStoreTypes = {
  PROJECT_NAME_WITH_EXT: {
    getter: string | undefined;
  };

  PROJECT_NAME: {
    getter: string | undefined;
  };

  DEFAULT_PROJECT_FILE_BASE_NAME: {
    getter: string;
  };

  SET_PROJECT_FILEPATH: {
    mutation: { filePath?: string };
  };

  CREATE_NEW_PROJECT: {
    action(payload: { confirm?: boolean }): void;
  };

  PARSE_PROJECT_FILE: {
    action(payload: {
      projectJson: string;
    }): Promise<LatestProjectType | undefined>;
  };

  LOAD_PROJECT_FILE: {
    action(
      payload:
        | { type: "dialog" }
        | { type: "path"; filePath: string }
        | { type: "file"; file: File },
    ): boolean;
  };

  SAVE_PROJECT_FILE_OVERWRITE: {
    action(): Promise<boolean>;
  };

  SAVE_PROJECT_FILE_AS: {
    action(): Promise<boolean>;
  };

  SAVE_PROJECT_FILE_AS_COPY: {
    action(): Promise<boolean>;
  };

  SAVE_OR_DISCARD_PROJECT_FILE: {
    action(payload: {
      additionalMessage?: string;
    }): "saved" | "discarded" | "canceled";
  };

  GET_INITIAL_PROJECT_FILE_PATH: {
    action(): Promise<string | undefined>;
  };

  IS_EDITED: {
    getter: boolean;
  };

  SET_SAVED_LAST_COMMAND_IDS: {
    mutation: Record<EditorType, CommandId | null>;
  };

  RESET_SAVED_LAST_COMMAND_IDS: {
    mutation: void;
  };

  CLEAR_UNDO_HISTORY: {
    action(): void;
  };
};

/*
 * Setting Store Types
 */

export type SettingStoreState = {
  savingSetting: SavingSetting;
  hotkeySettings: HotkeySettingType[];
  toolbarSetting: ToolbarSettingType;
  engineIds: EngineId[];
  engineInfos: Record<EngineId, EngineInfo>;
  engineManifests: Record<EngineId, EngineManifest>;
  currentTheme: string;
  availableThemes: ThemeConf[];
  acceptTerms: AcceptTermsStatus;
  acceptRetrieveTelemetry: AcceptRetrieveTelemetryStatus;
  experimentalSetting: ExperimentalSettingType;
  confirmedTips: ConfirmedTips;
  engineSettings: EngineSettings;
} & Omit<RootMiscSettingType, "openedEditor"> & {
    openedEditor: EditorType | undefined; // undefinedのときはどのエディタを開くか定まっていない
  };

// keyとvalueの型を連動するようにしたPayloadを作る
type KeyValuePayload<R, K extends keyof R = keyof R> = K extends keyof R
  ? {
      key: K;
      value: R[K];
    }
  : never;

export type SettingStoreTypes = {
  HYDRATE_SETTING_STORE: {
    action(): void;
  };

  SET_SAVING_SETTING: {
    mutation: { savingSetting: SavingSetting };
    action(payload: { data: SavingSetting }): void;
  };

  SET_HOTKEY_SETTINGS: {
    mutation: { newHotkey: HotkeySettingType };
    action(payload: { data: HotkeySettingType }): void;
  };

  SET_TOOLBAR_SETTING: {
    mutation: { toolbarSetting: ToolbarSettingType };
    action(payload: { data: ToolbarSettingType }): void;
  };

  SET_ROOT_MISC_SETTING: {
    mutation: KeyValuePayload<RootMiscSettingType>;
    action(payload: KeyValuePayload<RootMiscSettingType>): void;
  };

  SET_CURRENT_THEME_SETTING: {
    mutation: { currentTheme: string };
    action(payload: { currentTheme: string }): void;
  };

  SET_ACCEPT_RETRIEVE_TELEMETRY: {
    mutation: { acceptRetrieveTelemetry: AcceptRetrieveTelemetryStatus };
    action(payload: {
      acceptRetrieveTelemetry: AcceptRetrieveTelemetryStatus;
    }): void;
  };

  SET_ACCEPT_TERMS: {
    mutation: { acceptTerms: AcceptTermsStatus };
    action(payload: { acceptTerms: AcceptTermsStatus }): void;
  };

  SET_EXPERIMENTAL_SETTING: {
    mutation: { experimentalSetting: ExperimentalSettingType };
    action(payload: { experimentalSetting: ExperimentalSettingType }): void;
  };

  SET_CONFIRMED_TIPS: {
    mutation: { confirmedTips: ConfirmedTips };
    action(payload: { confirmedTips: ConfirmedTips }): void;
  };

  SET_CONFIRMED_TIP: {
    action(payload: { confirmedTip: Partial<ConfirmedTips> }): void;
  };

  RESET_CONFIRMED_TIPS: {
    action(): void;
  };

  SET_ENGINE_SETTING: {
    mutation: { engineSetting: EngineSettingType; engineId: EngineId };
    action(payload: {
      engineSetting: EngineSettingType;
      engineId: EngineId;
    }): Promise<void>;
  };

  CHANGE_USE_GPU: {
    action(payload: { useGpu: boolean; engineId: EngineId }): Promise<void>;
  };

  GET_RECENTLY_USED_PROJECTS: {
    action(): Promise<string[]>;
  };

  APPEND_RECENTLY_USED_PROJECT: {
    action(payload: { filePath: string }): Promise<void>;
  };
};

/*
 * Ui Store Types
 */

export type UiStoreState = {
  uiLockCount: number;
  dialogLockCount: number;
  reloadingLock: boolean;
  inheritAudioInfo: boolean;
  activePointScrollMode: ActivePointScrollMode;
  isMaximized: boolean;
  isPinned: boolean;
  isFullscreen: boolean;
  progress: number;
  isVuexReady: boolean;
  /** インポート画面を開いたときに最初に読み込むファイル */
  importSongProjectInitialFile: File | undefined;
} & DialogStates;

export type DialogStates = {
  isSettingDialogOpen: boolean;
  isCharacterListDialogOpen: boolean;
  isOldCharacterOrderDialogOpen: boolean;
  isOldDefaultStyleSelectDialogOpen: boolean;
  isHotkeySettingDialogOpen: boolean;
  isToolbarSettingDialogOpen: boolean;
  isAcceptRetrieveTelemetryDialogOpen: boolean;
  isAcceptTermsDialogOpen: boolean;
  isDictionaryManageDialogOpen: boolean;
  isEngineManageDialogOpen: boolean;
  isUpdateNotificationDialogOpen: boolean;
  isEngineUpdateNotificationDialogOpen: boolean;
  isExportSongAudioDialogOpen: boolean;
  isImportSongProjectDialogOpen: boolean;
  isPresetManageDialogOpen: boolean;
  isHelpDialogOpen: boolean;
};

export type UiStoreTypes = {
  UI_LOCKED: {
    getter: boolean;
  };

  MENUBAR_LOCKED: {
    getter: boolean;
  };

  PROGRESS: {
    getter: number;
  };

  ASYNC_UI_LOCK: {
    action(payload: { callback: () => Promise<void> }): void;
  };

  LOCK_UI: {
    mutation: undefined;
    action(): void;
  };

  UNLOCK_UI: {
    mutation: undefined;
    action(): void;
  };

  LOCK_MENUBAR: {
    mutation: undefined;
    action(): void;
  };

  UNLOCK_MENUBAR: {
    mutation: undefined;
    action(): void;
  };

  LOCK_RELOADING: {
    mutation: undefined;
    action(): void;
  };

  SHOULD_SHOW_PANES: {
    getter: boolean;
  };

  SET_DIALOG_OPEN: {
    mutation: Partial<DialogStates>;
    action(payload: Partial<DialogStates>): void;
  };

  SET_IMPORT_SONG_PROJECT_INITIAL_FILE: {
    mutation: { file: File | undefined };
  };

  SHOW_IMPORT_SONG_PROJECT_DIALOG: {
    action(payload: { file?: File }): void;
  };

  SHOW_ALERT_DIALOG: {
    action(payload: MessageDialogOptions): TextDialogResult;
  };

  SHOW_CONFIRM_DIALOG: {
    action(payload: ConfirmDialogOptions): TextDialogResult;
  };

  SHOW_WARNING_DIALOG: {
    action(payload: WarningDialogOptions): TextDialogResult;
  };

  SHOW_NOTIFY_AND_NOT_SHOW_AGAIN_BUTTON: {
    action(payload: NotifyAndNotShowAgainButtonOption): void;
  };

  ON_VUEX_READY: {
    mutation: void;
    action(): void;
  };

  WAIT_VUEX_READY: {
    action(palyoad: { timeout: number }): Promise<void>;
  };

  HYDRATE_UI_STORE: {
    action(): void;
  };

  SET_INHERIT_AUDIOINFO: {
    mutation: { inheritAudioInfo: boolean };
    action(payload: { inheritAudioInfo: boolean }): void;
  };

  SET_ACTIVE_POINT_SCROLL_MODE: {
    mutation: { activePointScrollMode: ActivePointScrollMode };
    action(payload: { activePointScrollMode: ActivePointScrollMode }): void;
  };

  SET_AVAILABLE_THEMES: {
    mutation: { themes: ThemeConf[] };
  };

  DETECT_UNMAXIMIZED: {
    mutation: undefined;
    action(): void;
  };

  DETECT_MAXIMIZED: {
    mutation: undefined;
    action(): void;
  };

  DETECT_PINNED: {
    mutation: undefined;
    action(): void;
  };

  DETECT_UNPINNED: {
    mutation: undefined;
    action(): void;
  };

  DETECT_ENTER_FULLSCREEN: {
    mutation: undefined;
    action(): void;
  };

  DETECT_LEAVE_FULLSCREEN: {
    mutation: undefined;
    action(): void;
  };

  IS_FULLSCREEN: {
    getter: boolean;
  };

  ZOOM_IN: {
    action(): void;
  };

  ZOOM_OUT: {
    action(): void;
  };

  ZOOM_RESET: {
    action(): void;
  };

  CHECK_EDITED_AND_NOT_SAVE: {
    action(
      obj:
        | { nextAction: "close" }
        | {
            nextAction: "reload";
            isMultiEngineOffMode?: boolean;
          }
        | { nextAction: "switchToWelcome" },
    ): Promise<void>;
  };

  RELOAD_APP: {
    action(obj: { isMultiEngineOffMode?: boolean }): void;
  };

  START_PROGRESS: {
    action(): void;
  };

  SET_PROGRESS: {
    mutation: { progress: number };
    action(payload: { progress: number }): void;
  };

  SET_PROGRESS_FROM_COUNT: {
    action(payload: { finishedCount: number; totalCount: number }): void;
  };

  RESET_PROGRESS: {
    action(): void;
  };

  SHOW_GENERATE_AND_SAVE_ALL_AUDIO_FILE_DIALOG: {
    action(): void;
  };

  SHOW_GENERATE_AND_CONNECT_ALL_AUDIO_FILE_DIALOG: {
    action(): void;
  };

  SHOW_GENERATE_AND_SAVE_SELECTED_AUDIO_FILE_DIALOG: {
    action(): void;
  };

  SHOW_CONNECT_AND_EXPORT_TEXT_DIALOG: {
    action(): void;
  };
};

/*
  Preset Store Types
*/

export type PresetStoreState = {
  presetKeys: PresetKey[];
  presetItems: Record<PresetKey, Preset>;
  defaultPresetKeys: Record<VoiceId, PresetKey>;
};

export type PresetStoreTypes = {
  DEFAULT_PRESET_KEY_SETS: {
    getter: Set<PresetKey>;
  };
  SET_PRESET_ITEMS: {
    mutation: {
      presetItems: Record<PresetKey, Preset>;
    };
  };
  SET_PRESET_KEYS: {
    mutation: {
      presetKeys: PresetKey[];
    };
  };
  SET_DEFAULT_PRESET_MAP: {
    action(payload: { defaultPresetKeys: Record<VoiceId, PresetKey> }): void;
    mutation: {
      defaultPresetKeys: Record<VoiceId, PresetKey>;
    };
  };
  HYDRATE_PRESET_STORE: {
    action(): void;
  };
  SAVE_PRESET_ORDER: {
    action(payload: { presetKeys: PresetKey[] }): void;
  };
  SAVE_PRESET_CONFIG: {
    action(payload: {
      presetItems: Record<string, Preset>;
      presetKeys: PresetKey[];
    }): void;
  };
  ADD_PRESET: {
    action(payload: { presetData: Preset }): Promise<PresetKey>;
  };
  CREATE_ALL_DEFAULT_PRESET: {
    action(): void;
  };
  UPDATE_PRESET: {
    action(payload: { presetData: Preset; presetKey: PresetKey }): void;
  };
  DELETE_PRESET: {
    action(payload: { presetKey: PresetKey }): void;
  };
};

/*
 * Dictionary Store Types
 */

export type DictionaryStoreState = Record<never, unknown>;

export type DictionaryStoreTypes = {
  LOAD_USER_DICT: {
    action(payload: {
      engineId: EngineId;
    }): Promise<Record<string, UserDictWord>>;
  };
  LOAD_ALL_USER_DICT: {
    action(): Promise<Record<string, UserDictWord>>;
  };
  ADD_WORD: {
    action(payload: {
      surface: string;
      pronunciation: string;
      accentType: number;
      priority: number;
    }): Promise<string>;
  };
  REWRITE_WORD: {
    action(payload: {
      wordUuid: string;
      surface: string;
      pronunciation: string;
      accentType: number;
      priority: number;
    }): Promise<void>;
  };
  DELETE_WORD: {
    action(payload: { wordUuid: string }): Promise<void>;
  };
  SYNC_ALL_USER_DICT: {
    action(): Promise<void>;
  };
};

/*
 * Setting Store Types
 */

export type ProxyStoreState = Record<never, unknown>;

export type IEngineConnectorFactoryActions = ReturnType<
  IEngineConnectorFactory["instance"]
>;

export type IEngineConnectorFactoryActionsMapper = <
  K extends keyof IEngineConnectorFactoryActions,
>(
  action: K,
) => (
  params: Parameters<IEngineConnectorFactoryActions[K]>[0],
  initOverrides?: Parameters<IEngineConnectorFactoryActions[K]>[1],
) => ReturnType<IEngineConnectorFactoryActions[K]>;

export type ProxyStoreTypes = {
  INSTANTIATE_ENGINE_CONNECTOR: {
    action(payload: {
      engineId: EngineId;
    }): Promise<{ invoke: IEngineConnectorFactoryActionsMapper }>;
  };
};

/*
 * All Store Types
 */

export type State = AudioStoreState &
  AudioPlayerStoreState &
  AudioCommandStoreState &
  CommandStoreState &
  EngineStoreState &
  IndexStoreState &
  ProjectStoreState &
  SettingStoreState &
  UiStoreState &
  PresetStoreState &
  DictionaryStoreState &
  ProxyStoreState &
  SongStoreState &
  SongCommandStoreState;

type AllStoreTypes = AudioStoreTypes &
  AudioPlayerStoreTypes &
  AudioCommandStoreTypes &
  CommandStoreTypes &
  EngineStoreTypes &
  IndexStoreTypes &
  ProjectStoreTypes &
  SettingStoreTypes &
  UiStoreTypes &
  PresetStoreTypes &
  DictionaryStoreTypes &
  ProxyStoreTypes &
  SongStoreTypes &
  SongCommandStoreTypes;

export type AllGetters = StoreType<AllStoreTypes, "getter">;
export type AllMutations = StoreType<AllStoreTypes, "mutation">;
export type AllActions = StoreType<AllStoreTypes, "action">;

export type ActionContext = DotNotationActionContext<
  State,
  State,
  AllGetters,
  AllActions,
  AllMutations
>;

export const commandMutationsCreator = <S, M extends MutationsBase>(
  arg: PayloadRecipeTree<S, M>,
  editor: EditorType,
): MutationTree<S, M> => createCommandMutationTree<S, M>(arg, editor);

export const transformCommandStore = <
  S,
  G extends GettersBase,
  A extends ActionsBase,
  M extends MutationsBase,
>(
  options: StoreOptions<S, G, A, M, AllGetters, AllActions, AllMutations>,
  editor: EditorType,
): StoreOptions<S, G, A, M, AllGetters, AllActions, AllMutations> => {
  if (options.mutations)
    options.mutations = commandMutationsCreator<S, M>(
      options.mutations as PayloadRecipeTree<S, M>,
      editor,
    );
  return options;
};
