import * as diff from "fast-array-diff";
import type {
  CharacterInfo,
  PresetSliderKey,
  StyleId,
  StyleInfo,
  StyleType,
  ToolbarButtonTagType,
} from "@/type/preload";
import type { Singer, SingingTeacher } from "@/domain/project/type";
import type { AccentPhrase, Mora } from "@/openapi";
import { cloneWithUnwrapProxy } from "@/helpers/cloneWithUnwrapProxy";
import { DEFAULT_TRACK_NAME, isVowel } from "@/song/domain";
import { isMac } from "@/helpers/platform";
import { generateTextFileData } from "@/helpers/fileDataGenerator";
import path from "@/helpers/path";

export const DEFAULT_STYLE_NAME = "ノーマル";
export const DEFAULT_PROJECT_NAME = "Untitled";

/**
 * 指定されたファイルパスに対応するファイルが既に存在する場合、
 * ファイル名に連番のサフィックスを追加してユニークなファイルパスを生成する。
 */
export async function generateUniqueFilePath(filePath: string) {
  const extension = path.extname(filePath);
  const filePathWithoutExtension = filePath.slice(
    0,
    filePath.length - extension.length,
  );
  let uniqueFilePath = filePath;
  let tail = 1;
  while (await window.backend.checkFileExists(uniqueFilePath)) {
    uniqueFilePath = `${filePathWithoutExtension}[${tail}]${extension}`;
    tail += 1;
  }
  return uniqueFilePath;
}

export const formatCharacterStyleName = (
  characterName: string,
  styleName = DEFAULT_STYLE_NAME,
) => `${characterName}（${styleName}）`;

export function sanitizeFileName(fileName: string): string {
  // \x00 - \x1f: ASCII 制御文字
  //   \x00: Null
  //   ...
  //   \x1f: Unit separator
  // \x22: "
  // \x2a: *
  // \x2f: /
  // \x3a: :
  // \x3c: <
  // \x3e: >
  // \x3f: ?
  // \x5c: \
  // \x7c: |
  // \x7f: DEL

  // eslint-disable-next-line no-control-regex
  const sanitizer = /[\x00-\x1f\x22\x2a\x2f\x3a\x3c\x3e\x3f\x5c\x7c\x7f]/g;

  return fileName.replace(sanitizer, "");
}

type SliderParameter = {
  max: () => number;
  min: () => number;
  step: () => number;
  scrollStep: () => number;
  scrollMinStep?: () => number;
};

/**
 * AudioInfoコンポーネントに表示されるパラメータ
 * TODO: src/domain/talk.ts辺りに切り出す
 */
export const SLIDER_PARAMETERS: Record<PresetSliderKey, SliderParameter> = {
  /**
   * 話速パラメータの定義
   */
  speedScale: {
    max: () => 2,
    min: () => 0.5,
    step: () => 0.01,
    scrollStep: () => 0.1,
    scrollMinStep: () => 0.01,
  },
  /**
   * 音高パラメータの定義
   */
  pitchScale: {
    max: () => 0.15,
    min: () => -0.15,
    step: () => 0.01,
    scrollStep: () => 0.01,
  },
  /**
   *  抑揚パラメータの定義
   */
  intonationScale: {
    max: () => 2,
    min: () => 0,
    step: () => 0.01,
    scrollStep: () => 0.1,
    scrollMinStep: () => 0.01,
  },
  /**
   *  音量パラメータの定義
   */
  volumeScale: {
    max: () => 2,
    min: () => 0,
    step: () => 0.01,
    scrollStep: () => 0.1,
    scrollMinStep: () => 0.01,
  },
  /**
   *  文内無音(倍率)パラメータの定義
   */
  pauseLengthScale: {
    max: () => 2,
    min: () => 0,
    step: () => 0.01,
    scrollStep: () => 0.1,
    scrollMinStep: () => 0.01,
  },
  /**
   *  開始無音パラメータの定義
   */
  prePhonemeLength: {
    max: () => 1.5,
    min: () => 0,
    step: () => 0.01,
    scrollStep: () => 0.1,
    scrollMinStep: () => 0.01,
  },
  /**
   *  終了無音パラメータの定義
   */
  postPhonemeLength: {
    max: () => 1.5,
    min: () => 0,
    step: () => 0.01,
    scrollStep: () => 0.1,
    scrollMinStep: () => 0.01,
  },
  /**
   *  モーフィングレートパラメータの定義
   */
  morphingRate: {
    max: () => 1,
    min: () => 0,
    step: () => 0.01,
    scrollStep: () => 0.1,
    scrollMinStep: () => 0.01,
  },
};

export const replaceTagIdToTagString = {
  index: "連番",
  characterName: "キャラ",
  styleName: "スタイル",
  text: "テキスト",
  date: "日付",
  projectName: "プロジェクト名",
  trackName: "トラック名",
};
const replaceTagStringToTagId: Record<string, string> = Object.entries(
  replaceTagIdToTagString,
).reduce((prev, [k, v]) => ({ ...prev, [v]: k }), {});

export const DEFAULT_AUDIO_FILE_NAME_TEMPLATE =
  "$連番$_$キャラ$（$スタイル$）_$テキスト$";
const DEFAULT_AUDIO_FILE_NAME_VARIABLES = {
  index: 0,
  characterName: "四国めたん",
  text: "テキストテキストテキスト",
  styleName: DEFAULT_STYLE_NAME,
  date: currentDateString(),
  projectName: "VOICEVOXプロジェクト",
};

export const DEFAULT_SONG_AUDIO_FILE_NAME_TEMPLATE =
  "$連番$_$キャラ$（$スタイル$）_$トラック名$";
const DEFAULT_SONG_AUDIO_FILE_NAME_VARIABLES = {
  index: 0,
  characterName: "四国めたん",
  trackName: DEFAULT_TRACK_NAME,
  styleName: DEFAULT_STYLE_NAME,
  date: currentDateString(),
  projectName: "VOICEVOXプロジェクト",
};

export function currentDateString(): string {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  // NOTE: getMonth()は0から始まるので1を足す
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
  const date = currentDate.getDate().toString().padStart(2, "0");

  return `${year}${month}${date}`;
}

/** 文字数指定がないときに切り詰めるタグと、その文字数 */
const DEFAULT_TAG_MAX_LENGTHS: Record<string, number> = {
  text: 10,
  trackName: 10,
};

/** 文字数を超えていたら末尾を「…」にして切り詰める */
function truncateWithEllipsis(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - 1) + "…";
}

/**
 * テンプレート内のタグを置換する。
 * 「$テキスト[20]$」のようにタグ名の後ろに[文字数]を付けると、その文字数で切り詰める。
 * 文字数は1〜99で指定できる。
 */
function replaceTag(
  template: string,
  replacer: Record<string, string>,
): string {
  const result = template.replace(
    /\$([^$[\]]+?)(?:\[([1-9][0-9]?)\])?\$/g,
    (match, tagString: string, maxLengthString: string | undefined) => {
      const replaceTagId = replaceTagStringToTagId[tagString];
      if (replaceTagId == undefined) {
        return match;
      }
      const value = replacer[replaceTagId] ?? "";
      const maxLength =
        maxLengthString != undefined
          ? Number(maxLengthString)
          : DEFAULT_TAG_MAX_LENGTHS[replaceTagId];
      return maxLength != undefined
        ? truncateWithEllipsis(value, maxLength)
        : value;
    },
  );

  return result;
}

/**
 * テキスト書き出し用のテキストを生成する。
 */
export function extractExportText(
  text: string,
  {
    enableMemoNotation,
    enableRubyNotation,
  }: { enableMemoNotation: boolean; enableRubyNotation: boolean },
): string {
  if (enableMemoNotation) {
    text = skipMemoText(text);
  }
  if (enableRubyNotation) {
    text = skipRubyReadingPart(text);
  }
  return text;
}

/**
 * 読み用のテキストを生成する。
 */
export function extractYomiText(
  text: string,
  {
    enableMemoNotation,
    enableRubyNotation,
  }: { enableMemoNotation: boolean; enableRubyNotation: boolean },
): string {
  if (enableMemoNotation) {
    text = skipMemoText(text);
  }
  if (enableRubyNotation) {
    text = skipRubyWritingPart(text);
  }
  return text;
}

function skipRubyReadingPart(text: string): string {
  // テキスト内の全ての{漢字|かんじ}パターンを探し、漢字部分だけを残す
  return text
    .replace(/\{([^{|}]*)\|([^}]*)\}/g, "$1")
    .replace(/｛([^｛｜｝]*)｜([^｝]*)｝/g, "$1");
}
function skipRubyWritingPart(text: string): string {
  // テキスト内の全ての{漢字|かんじ}パターンを探し、かんじ部分だけを残す
  return text
    .replace(/\{([^{|}]*)\|([^}]*)\}/g, "$2")
    .replace(/｛([^｛｜｝]*)｜([^｝]*)｝/g, "$2");
}
function skipMemoText(targettext: string): string {
  // []をスキップ
  return targettext.replace(/\[.*?\]/g, "").replace(/［.*?］/g, "");
}

/**
 * 調整したモーラのパラメーターがリセットされるのを防ぐ
 *
 * <例>
 * 「こんにちは」 -> 「こんばんは」と変更した場合、[]に囲まれる部分で変更前のモーラが転写される。
 * 「 [こん]ばん[は] 」
 */
export class TuningTranscription {
  beforeAccent: AccentPhrase[];
  afterAccent: AccentPhrase[];
  constructor(beforeAccent: AccentPhrase[], afterAccent: AccentPhrase[]) {
    this.beforeAccent = cloneWithUnwrapProxy(beforeAccent);
    this.afterAccent = cloneWithUnwrapProxy(afterAccent);
  }

  /**
   * 変更前と変更後のAccentPhraseに存在するモーラの差分を取得し
   * 変更内容を適用したモーラの配列を返す
   */
  private createTranscriptionSource() {
    const before = structuredClone(this.beforeAccent);
    const after = structuredClone(this.afterAccent);
    const beforeFlatArray = before.flatMap((accent) => accent.moras);
    const afterFlatArray = after.flatMap((accent) => accent.moras);

    // beforeFlatArrayとafterFlatArrayの特定の要素が一致するかどうかを判定する関数
    const matchRequirements = (beforeMora: Mora, afterMora: Mora) =>
      beforeMora?.text === afterMora?.text;

    const morasDiff = diff.getPatch(
      beforeFlatArray,
      afterFlatArray,
      matchRequirements,
    );

    return diff.applyPatch(beforeFlatArray, morasDiff);
  }

  /**
   * transcriptionSourceのモーラ配列のうち、テキストが一致するものを変更後のAccentPhraseの各モーラに適用する
   */
  private applyTranscriptionSource(
    transcriptionSource: Mora[],
  ): AccentPhrase[] {
    const after: AccentPhrase[] = structuredClone(this.afterAccent);
    let moraPatchIndex = 0;

    // AccentPhrasesから[ accentIndex ]["moras"][ moraIndex ]でモーラが得られる。
    for (let accentIndex = 0; accentIndex < after.length; accentIndex++) {
      for (
        let moraIndex = 0;
        moraIndex < after[accentIndex]["moras"].length;
        moraIndex++
      ) {
        if (
          after[accentIndex]["moras"][moraIndex].text ===
          transcriptionSource[moraPatchIndex]?.text
        ) {
          after[accentIndex]["moras"][moraIndex] =
            transcriptionSource[moraPatchIndex];
        }
        moraPatchIndex++;
      }
    }

    return after;
  }

  transcribe() {
    const transcriptionSource = this.createTranscriptionSource();
    return this.applyTranscriptionSource(transcriptionSource);
  }
}

/**
 * ２つのAccentPhrasesのテキスト内容が異なるかどうかを判定
 */
export function isAccentPhrasesTextDifferent(
  beforeAccent: AccentPhrase[],
  afterAccent: AccentPhrase[],
): boolean {
  if (beforeAccent.length !== afterAccent.length) return true;

  for (let accentIndex = 0; accentIndex < beforeAccent.length; accentIndex++) {
    if (
      beforeAccent[accentIndex].moras.length !==
        afterAccent[accentIndex].moras.length ||
      beforeAccent[accentIndex].pauseMora?.text !==
        afterAccent[accentIndex].pauseMora?.text
    )
      return true;

    for (
      let moraIndex = 0;
      moraIndex < beforeAccent[accentIndex].moras.length;
      moraIndex++
    ) {
      if (
        beforeAccent[accentIndex].moras[moraIndex].text !==
        afterAccent[accentIndex].moras[moraIndex].text
      ) {
        return true;
      }
    }
  }
  return false;
}

function formatCommonFileNameFromRawData(commonVars: {
  characterName: string;
  index: number;
  styleName: string;
  date: string;
  projectName: string;
}): {
  characterName: string;
  index: string;
  styleName: string;
  date: string;
  projectName: string;
} {
  const characterName = sanitizeFileName(commonVars.characterName);
  const index = (commonVars.index + 1).toString().padStart(3, "0");
  const styleName = sanitizeFileName(commonVars.styleName);
  const date = commonVars.date;
  const projectName = sanitizeFileName(commonVars.projectName);
  return {
    characterName,
    index,
    styleName,
    date,
    projectName,
  };
}

export function buildAudioFileNameFromRawData(
  fileNamePattern = DEFAULT_AUDIO_FILE_NAME_TEMPLATE,
  vars = DEFAULT_AUDIO_FILE_NAME_VARIABLES,
): string {
  let pattern = fileNamePattern;
  if (pattern === "") {
    // ファイル名指定のオプションが初期値("")ならデフォルトテンプレートを使う
    pattern = DEFAULT_AUDIO_FILE_NAME_TEMPLATE;
  }

  const text = sanitizeFileName(vars.text);

  const commonVars = formatCommonFileNameFromRawData(vars);

  return replaceTag(pattern, {
    ...commonVars,
    text,
  });
}

export function buildSongTrackAudioFileNameFromRawData(
  fileNamePattern = DEFAULT_SONG_AUDIO_FILE_NAME_TEMPLATE,
  vars = DEFAULT_SONG_AUDIO_FILE_NAME_VARIABLES,
): string {
  let pattern = fileNamePattern;
  if (pattern === "") {
    // ファイル名指定のオプションが初期値("")ならデフォルトテンプレートを使う
    pattern = DEFAULT_SONG_AUDIO_FILE_NAME_TEMPLATE;
  }

  const trackName = sanitizeFileName(vars.trackName);

  const commonVars = formatCommonFileNameFromRawData(vars);

  return replaceTag(pattern, {
    ...commonVars,
    trackName,
  });
}

/**
 * オブジェクトごとに一意なキーを作る。
 * 一時的な利用のみを想定しているため、保存に利用すべきではない。
 */
export async function generateTempUniqueId(serializable: unknown) {
  const data = new TextEncoder().encode(JSON.stringify(serializable));
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
}

export const getToolbarButtonName = (tag: ToolbarButtonTagType): string => {
  const tag2NameObj: Record<ToolbarButtonTagType, string> = {
    PLAY_CONTINUOUSLY: "連続再生",
    STOP: "停止",
    EXPORT_AUDIO_SELECTED: "選択音声を書き出し",
    EXPORT_AUDIO_ALL: "全部書き出し",
    EXPORT_AUDIO_CONNECT_ALL: "音声を繋げて書き出し",
    SAVE_PROJECT: "プロジェクト保存",
    UNDO: "元に戻す",
    REDO: "やり直す",
    IMPORT_TEXT: "テキスト読み込み",
    EMPTY: "空白",
  };
  return tag2NameObj[tag];
};

/**
 * Macでの`command`キー、またはその他OSでの`Ctrl`キーが押されているなら`true`を返します。
 */
// ctrlKey = windowsのCtrl = macのControl
// metaKey = windowsのWin = macのCommand
// altKey = windowsのAlt = macのOption(問題なし)
export const isOnCommandOrCtrlKeyDown = (event: {
  metaKey: boolean;
  ctrlKey: boolean;
}) => (isMac && event.metaKey) || (!isMac && event.ctrlKey);

/**
 * スタイルが歌い方の生成に利用可能かどうかを判定します。
 */
export const isSingingTeacherStyle = (styleInfo: StyleInfo) => {
  return (
    styleInfo.styleType === "singing_teacher" || styleInfo.styleType === "sing"
  );
};

/**
 * トラックに初期値として設定する歌手を返します。無ければundefinedを返します。
 * 最初にソングの歌声を試してもらえるように、ハミングよりもソングのスタイルを優先します。
 */
export const findInitialSinger = (
  singerLikeCharacterInfos: CharacterInfo[],
): Singer | undefined => {
  const styles = singerLikeCharacterInfos.flatMap(
    (characterInfo) => characterInfo.metas.styles,
  );
  const initialStyle =
    styles.find((styleInfo) => styleInfo.styleType === "sing") ?? styles.at(0);

  return initialStyle == undefined
    ? undefined
    : { engineId: initialStyle.engineId, styleId: initialStyle.styleId };
};

/**
 * 歌手に対して初期値として設定する歌い方を返します。無ければundefinedを返します。
 */
export const findInitialSingingTeacher = (
  singerStyleId: StyleId,
  engineCharacterInfos: CharacterInfo[],
  currentTeacher?: SingingTeacher,
): SingingTeacher | undefined => {
  const singerCharacterStyles =
    engineCharacterInfos.find((characterInfo) =>
      characterInfo.metas.styles.some(
        (styleInfo) => styleInfo.styleId === singerStyleId,
      ),
    )?.metas.styles ?? [];
  const engineStyles = engineCharacterInfos.flatMap(
    (characterInfo) => characterInfo.metas.styles,
  );

  // 優先順: 歌手自身のスタイル → 現在の歌い方 → 同じキャラクターのスタイル → 同じエンジンの他キャラクターのスタイル
  const teacherStyle = [
    ...singerCharacterStyles.filter(
      (styleInfo) => styleInfo.styleId === singerStyleId,
    ),
    ...engineStyles.filter(
      (style) => style.styleId === currentTeacher?.styleId,
    ),
    ...singerCharacterStyles,
    ...engineStyles,
  ].find(isSingingTeacherStyle);

  return teacherStyle == undefined
    ? undefined
    : { styleId: teacherStyle.styleId };
};

/**
 * CharacterInfo内のスタイルを条件で絞り込み、該当スタイルがないキャラクターを除外します。
 */
export const filterCharacterInfosByStyle = (
  characterInfos: CharacterInfo[],
  predicate: (styleInfo: StyleInfo) => boolean,
): CharacterInfo[] => {
  return characterInfos
    .map((characterInfo) => ({
      ...characterInfo,
      metas: {
        ...characterInfo.metas,
        styles: characterInfo.metas.styles.filter(predicate),
      },
    }))
    .filter((characterInfo) => characterInfo.metas.styles.length > 0);
};

/**
 * CharacterInfoの配列を、指定されたスタイルタイプでフィルタリングします。
 * singerLikeはソング系スタイルのみを残します。
 * talkはソング系スタイルをすべて除外します。
 */
export const filterCharacterInfosByStyleType = (
  characterInfos: CharacterInfo[],
  styleType: StyleType | "singerLike",
): CharacterInfo[] => {
  return filterCharacterInfosByStyle(characterInfos, (styleInfo) => {
    if (styleType === "singerLike") {
      return (
        styleInfo.styleType === "frame_decode" || styleInfo.styleType === "sing"
      );
    }
    // 過去のエンジンにはstyleTypeが存在しないので、「singerLike以外」をtalkとして扱っている。
    if (styleType === "talk") {
      return (
        styleInfo.styleType !== "frame_decode" &&
        styleInfo.styleType !== "singing_teacher" &&
        styleInfo.styleType !== "sing"
      );
    }
    return styleInfo.styleType === styleType;
  });
};

export type PhonemeTimingLabel = {
  startTime: number;
  endTime: number;
  phoneme: string;
};

export async function generateLabelFileData(labels: PhonemeTimingLabel[]) {
  let labString = "";

  for (const label of labels) {
    // NOTE: 時刻は100ns単位に変換する
    const startTime = label.startTime * 1e7;
    const endTime = label.endTime * 1e7;

    let phoneme = label.phoneme;
    if (isVowel(label.phoneme) && label.phoneme !== "N") {
      phoneme = phoneme.toLowerCase();
    }

    labString += startTime.toFixed() + " ";
    labString += endTime.toFixed() + " ";
    labString += phoneme + "\n";
  }

  return await generateTextFileData({ text: labString });
}
