import { afterEach, beforeEach, it, expect, describe, test, vi } from "vitest";
import type { AccentPhrase, Mora } from "@/openapi";
import {
  type CharacterInfo,
  EngineId,
  SpeakerId,
  StyleId,
  type StyleType,
  type ToolbarButtonTagType,
} from "@/type/preload";
import {
  formatCharacterStyleName,
  sanitizeFileName,
  currentDateString,
  DEFAULT_STYLE_NAME,
  extractExportText,
  extractYomiText,
  TuningTranscription,
  isAccentPhrasesTextDifferent,
  buildAudioFileNameFromRawData,
  getToolbarButtonName,
  isOnCommandOrCtrlKeyDown,
  findInitialSinger,
  findInitialSingingTeacher,
  filterCharacterInfosByStyleType,
  generateUniqueFilePath,
} from "@/store/utility";
import { uuid4 } from "@/helpers/random";
import { isMac } from "@/helpers/platform";

describe("generateUniqueFilePath", () => {
  const checkFileExists = vi.fn<(filePath: string) => Promise<boolean>>();

  beforeEach(() => {
    checkFileExists.mockReset();
    vi.stubGlobal("window", { backend: { checkFileExists } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("ファイルが存在しない場合は元のパスを返す", async () => {
    checkFileExists.mockResolvedValue(false);

    await expect(generateUniqueFilePath("audio.wav")).resolves.toBe(
      "audio.wav",
    );
    expect(checkFileExists).toHaveBeenCalledWith("audio.wav");
  });

  test("ファイルが存在する場合は連番を付ける", async () => {
    checkFileExists
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);

    await expect(generateUniqueFilePath("audio.wav")).resolves.toBe(
      "audio[2].wav",
    );
    expect(checkFileExists.mock.calls).toEqual([
      ["audio.wav"],
      ["audio[1].wav"],
      ["audio[2].wav"],
    ]);
  });

  test("拡張子がない場合も連番を付ける", async () => {
    checkFileExists.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

    await expect(generateUniqueFilePath("audio")).resolves.toBe("audio[1]");
  });
});

function createDummyMora(text: string): Mora {
  return {
    text,
    vowel: "dummy",
    vowelLength: Math.random(),
    pitch: Math.random(),
  };
}

function createDummyAccentPhrase(moraTexts: string[]): AccentPhrase {
  return {
    moras: moraTexts.map(createDummyMora),
    accent: Math.random(),
  };
}

// AccentPhrasesから特定のmora textを持つものMoraを返す
function findMora(
  accentPhrases: AccentPhrase[],
  text: string,
): Mora | undefined {
  let candidate: Mora | undefined;
  for (let i = 0; i < accentPhrases.length; i++) {
    for (let j = 0; j < accentPhrases[i].moras.length; j++) {
      if (accentPhrases[i].moras[j].text === text) {
        if (candidate != undefined) {
          throw new Error(`AccentPhraseに${text}が複数見つかりました`);
        }
        candidate = accentPhrases[i].moras[j];
      }
    }
  }
  return candidate;
}

test("formatCharacterStyleName", () => {
  expect(formatCharacterStyleName("四国めたん", DEFAULT_STYLE_NAME)).toEqual(
    "四国めたん（ノーマル）",
  );
});

test("sanitizeFileName", () => {
  expect(sanitizeFileName("テスト\x00ファイル\x1f名.txt")).toBe(
    "テストファイル名.txt",
  );
  expect(sanitizeFileName('テスト"*/:<>?\\|ファイル名.txt')).toBe(
    "テストファイル名.txt",
  );
});

test("currentDateString", () => {
  expect(currentDateString()).toMatch(/\d{4}\d{2}\d{2}/);
});

describe.each([
  // 半角記号
  {
    testName: "半角記号",
    memoText: "ダミー]ダミー[メモ]ダミー[ダミー",
    rubyText: "ダミー|}ダミー{漢字|読み}ダミー{|ダミー",
    expectedSkippedMemoText: "ダミー]ダミーダミー[ダミー",
    expectedSkippedRubyExportText: "ダミー|}ダミー読みダミー{|ダミー",
    expectedSkippedRubyYomiText: "ダミー|}ダミー漢字ダミー{|ダミー",
  },
  // 全角記号
  {
    testName: "全角記号",
    memoText: "ダミー］ダミー［メモ］ダミー［ダミー",
    rubyText: "ダミー｜｝ダミー｛漢字｜読み｝ダミー｛｜ダミー",
    expectedSkippedMemoText: "ダミー］ダミーダミー［ダミー",
    expectedSkippedRubyExportText: "ダミー｜｝ダミー読みダミー｛｜ダミー",
    expectedSkippedRubyYomiText: "ダミー｜｝ダミー漢字ダミー｛｜ダミー",
  },
])(
  "extractExportTextとextractYomiText $testName",
  ({
    memoText,
    rubyText,
    expectedSkippedMemoText,
    expectedSkippedRubyExportText,
    expectedSkippedRubyYomiText,
  }) => {
    const text = memoText + rubyText;

    it("無指定の場合はそのまま", () => {
      const param = {
        enableMemoNotation: false,
        enableRubyNotation: false,
      };
      expect(extractExportText(text, param)).toBe(text);
      expect(extractYomiText(text, param)).toBe(text);
    });

    it("メモをスキップ", () => {
      const param = {
        enableMemoNotation: true,
        enableRubyNotation: false,
      };
      expect(extractExportText(text, param)).toBe(
        expectedSkippedMemoText + rubyText,
      );
      expect(extractYomiText(text, param)).toBe(
        expectedSkippedMemoText + rubyText,
      );
    });

    it("ルビをスキップ", () => {
      const param = {
        enableMemoNotation: false,
        enableRubyNotation: true,
      };
      expect(extractExportText(text, param)).toBe(
        memoText + expectedSkippedRubyYomiText,
      );
      expect(extractYomiText(text, param)).toBe(
        memoText + expectedSkippedRubyExportText,
      );
    });

    it("メモとルビをスキップ", () => {
      const param = {
        enableMemoNotation: true,
        enableRubyNotation: true,
      };
      expect(extractExportText(text, param)).toBe(
        expectedSkippedMemoText + expectedSkippedRubyYomiText,
      );
      expect(extractYomiText(text, param)).toBe(
        expectedSkippedMemoText + expectedSkippedRubyExportText,
      );
    });
  },
);

describe.each([
  { testName: "半角記号", open: "{", separator: "|", close: "}" },
  { testName: "全角記号", open: "｛", separator: "｜", close: "｝" },
])(
  "extractExportTextとextractYomiTextのルビの範囲 $testName",
  ({ open, separator, close }) => {
    const param = { enableMemoNotation: false, enableRubyNotation: true };
    const ruby = (writing: string, reading: string) =>
      `${open}${writing}${separator}${reading}${close}`;

    it("複数のルビをそれぞれスキップ", () => {
      const text = `${ruby("漢字", "かんじ")}と${ruby("東京", "とうきょう")}です`;
      expect(extractExportText(text, param)).toBe("漢字と東京です");
      expect(extractYomiText(text, param)).toBe("かんじととうきょうです");
    });

    it("ルビではない括弧が前にあっても、ルビだけをスキップ", () => {
      const notRuby = `${open}笑${close}今日は`;
      const text = `${notRuby}${ruby("漢字", "かんじ")}です`;
      expect(extractExportText(text, param)).toBe(`${notRuby}漢字です`);
      expect(extractYomiText(text, param)).toBe(`${notRuby}かんじです`);
    });
  },
);

describe("TuningTranscription", () => {
  it("２つ以上のアクセント句でも正しくデータを転写できる", async () => {
    const before: AccentPhrase[] = [
      createDummyAccentPhrase(["い", "え"]),
      createDummyAccentPhrase(["か", "き", "く", "け", "こ"]),
      createDummyAccentPhrase(["さ", "し", "す", "せ", "そ"]),
    ];
    const after: AccentPhrase[] = [
      createDummyAccentPhrase(["あ", "い", "う", "え", "お"]), // 最初・真ん中・最後に追加
      createDummyAccentPhrase(["き", "け"]), // 最初・真ん中・最後を消去
      createDummyAccentPhrase(["た", "ち", "つ", "て", "と"]), // すべて置き換え
    ];
    const tuningTransctiption = new TuningTranscription(before, after);
    const result = tuningTransctiption.transcribe();

    // モーラ数などは変わっていない
    expect(result.length).toEqual(after.length);
    for (let i = 0; i < result.length; i++) {
      expect(result[i].moras.length).toEqual(after[i].moras.length);
    }

    // 転写されている
    ["い", "え", "き", "け"].forEach((moraText) => {
      expect(findMora(result, moraText)).toEqual(findMora(before, moraText));
    });

    // 転写されていない
    ["あ", "う", "お", "た", "ち", "つ", "て", "と"].forEach((moraText) => {
      expect(findMora(result, moraText)).not.toEqual(
        findMora(before, moraText),
      );
    });
  });

  it("拗音のあるモーラも正しくデータを転写できる", async () => {
    const before = [
      createDummyAccentPhrase(["い", "しぃ", "う", "しゅ", "お", "しょ"]),
    ];
    const after = [
      createDummyAccentPhrase(["あ", "しゃ", "き", "きゅ", "お", "しょ"]),
    ];
    const tuningTransctiption = new TuningTranscription(before, after);
    const result = tuningTransctiption.transcribe();

    // モーラ数などは変わっていない
    expect(result.length).toEqual(after.length);
    for (let i = 0; i < result.length; i++) {
      expect(result[i].moras.length).toEqual(after[i].moras.length);
    }

    // 転写されている
    ["お", "しょ"].forEach((moraText) => {
      expect(findMora(result, moraText)).toEqual(findMora(before, moraText));
    });

    // 転写されていない
    ["あ", "しゃ", "き", "きゅ"].forEach((moraText) => {
      expect(findMora(result, moraText)).not.toEqual(
        findMora(before, moraText),
      );
    });
  });
});

describe("isAccentPhrasesTextDifferent", () => {
  it("アクセントフレーズのテキストが異なる場合、trueを返す", () => {
    const accentPhrases1 = [
      createDummyAccentPhrase(["あ", "い", "う"]),
      createDummyAccentPhrase(["え", "お"]),
    ];
    const accentPhrases2 = [
      createDummyAccentPhrase(["か", "き", "く"]),
      createDummyAccentPhrase(["け", "こ"]),
    ];
    const result = isAccentPhrasesTextDifferent(accentPhrases1, accentPhrases2);
    expect(result).toBe(true);
  });

  it("アクセントフレーズのテキストが同じ場合、falseを返す", () => {
    const accentPhrases1 = [
      createDummyAccentPhrase(["あ", "い", "う"]),
      createDummyAccentPhrase(["え", "お"]),
    ];
    const accentPhrases2 = [
      createDummyAccentPhrase(["あ", "い", "う"]),
      createDummyAccentPhrase(["え", "お"]),
    ];
    const result = isAccentPhrasesTextDifferent(accentPhrases1, accentPhrases2);
    expect(result).toBe(false);
  });
});

test("buildAudioFileNameFromRawData", () => {
  const fileNamePattern =
    "index=$連番$ characterName=$キャラ$ text=$テキスト$ styleName=$スタイル$ date=$日付$ projectName=$プロジェクト名$";
  const vars = {
    index: 10,
    characterName: "キャラ１",
    text: "テストテキスト",
    styleName: "スタイル１",
    date: "20210801",
    projectName: "サンプルプロジェクト",
  };
  const result = buildAudioFileNameFromRawData(fileNamePattern, vars);
  expect(result).toBe(
    "index=011 characterName=キャラ１ text=テストテキスト styleName=スタイル１ date=20210801 projectName=サンプルプロジェクト",
  );
});

describe("buildAudioFileNameFromRawData の文字数指定", () => {
  const vars = {
    index: 0,
    characterName: "キャラ１",
    text: "今日の天気は晴れのち曇りです",
    styleName: "スタイル１",
    date: "20210801",
    projectName: "サンプルプロジェクト",
  };

  it("文字数指定がなければテキストを10文字に切り詰める", () => {
    expect(buildAudioFileNameFromRawData("$連番$_$テキスト$", vars)).toBe(
      "001_今日の天気は晴れの…",
    );
  });

  it("文字数指定があればその文字数で切り詰める", () => {
    expect(buildAudioFileNameFromRawData("$連番$_$テキスト[20]$", vars)).toBe(
      "001_今日の天気は晴れのち曇りです",
    );
    expect(buildAudioFileNameFromRawData("$連番$_$テキスト[5]$", vars)).toBe(
      "001_今日の天…",
    );
  });

  it("切り詰めないタグにも文字数を指定できる", () => {
    expect(
      buildAudioFileNameFromRawData("$連番$_$プロジェクト名[4]$", vars),
    ).toBe("001_サンプ…");
  });

  it("不正な文字数指定は置換しない", () => {
    expect(buildAudioFileNameFromRawData("$連番$_$テキスト[0]$", vars)).toBe(
      "001_$テキスト[0]$",
    );
    expect(buildAudioFileNameFromRawData("$連番$_$テキスト[100]$", vars)).toBe(
      "001_$テキスト[100]$",
    );
  });
});

test("getToolbarButtonName", () => {
  expect(getToolbarButtonName("PLAY_CONTINUOUSLY")).toBe("連続再生");
  expect(getToolbarButtonName("STOP")).toBe("停止");
  expect(getToolbarButtonName("EXPORT_AUDIO_SELECTED")).toBe(
    "選択音声を書き出し",
  );
  expect(getToolbarButtonName("EXPORT_AUDIO_ALL")).toBe("全部書き出し");
  expect(getToolbarButtonName("EXPORT_AUDIO_CONNECT_ALL")).toBe(
    "音声を繋げて書き出し",
  );
  expect(getToolbarButtonName("存在しないタグ" as ToolbarButtonTagType)).toBe(
    undefined,
  );
});

test("isOnCommandOrCtrlKeyDown", () => {
  expect(isOnCommandOrCtrlKeyDown({ metaKey: true, ctrlKey: false })).toBe(
    isMac,
  );
  expect(isOnCommandOrCtrlKeyDown({ metaKey: false, ctrlKey: true })).toBe(
    !isMac,
  );
  expect(isOnCommandOrCtrlKeyDown({ metaKey: true, ctrlKey: true })).toBe(true);
  expect(isOnCommandOrCtrlKeyDown({ metaKey: false, ctrlKey: false })).toBe(
    false,
  );
});

describe("filterCharacterInfosByStyleType", () => {
  const createCharacterInfo = (
    styleTypes: (
      undefined | "talk" | "frame_decode" | "singing_teacher" | "sing"
    )[],
  ): CharacterInfo => {
    const engineId = EngineId(uuid4());
    return {
      portraitPath: "path/to/portrait",
      metas: {
        policy: "policy",
        speakerName: "speakerName",
        speakerUuid: SpeakerId(uuid4()),
        styles: styleTypes.map((styleType) => ({
          styleType,
          styleName: "styleName",
          engineId,
          styleId: StyleId(Math.random()),
          iconPath: "path/to/icon",
          portraitPath: "path/to/portrait",
          voiceSamplePaths: [],
        })),
      },
    };
  };
  const characterInfos: CharacterInfo[] = [
    createCharacterInfo(["talk"]),
    createCharacterInfo(["frame_decode"]),
    createCharacterInfo(["singing_teacher"]),
    createCharacterInfo(["sing"]),
    createCharacterInfo(["talk", "frame_decode", "singing_teacher", "sing"]),
    createCharacterInfo([undefined]),
  ];

  for (const styleType of [
    "frame_decode",
    "singing_teacher",
    "sing",
  ] as const) {
    test(`${styleType}のキャラクターが取得できる`, () => {
      const filtered = filterCharacterInfosByStyleType(
        characterInfos,
        styleType,
      );
      // talkしかないキャラクターは除外される
      expect(filtered.length).toBe(2);
      filtered.forEach((c) => {
        // styleTypeが指定したものになっている
        expect(c.metas.styles[0].styleType).toBe(styleType);
        // stylesの数が正しい
        expect(c.metas.styles.length).toBe(1);
      });
    });
  }

  test(`singerLikeを指定するとsingとhummingのキャラクターが取得できる`, () => {
    const filtered = filterCharacterInfosByStyleType(
      characterInfos,
      "singerLike",
    );
    expect(filtered.length).toBe(3);
    expect(filtered[0].metas.styles.length).toBe(1);
    expect(filtered[1].metas.styles.length).toBe(1);
    expect(filtered[2].metas.styles.length).toBe(2);
    expect(
      filtered.flatMap((characterInfo) => characterInfo.metas.styles),
    ).not.toContainEqual(
      expect.objectContaining({ styleType: "singing_teacher" }),
    );
  });

  test(`talkを指定するとsingerLike以外のキャラクターが取得できる`, () => {
    const filtered = filterCharacterInfosByStyleType(characterInfos, "talk");
    expect(filtered.length).toBe(3);
    expect(filtered[0].metas.styles.length).toBe(1);
    expect(filtered[1].metas.styles.length).toBe(1);
    expect(filtered[2].metas.styles.length).toBe(1);
  });
});

const createCharacterInfo = (
  engineId: EngineId,
  speakerUuid: string,
  styles: { styleId: number; styleType: StyleType }[],
): CharacterInfo => ({
  portraitPath: "path/to/portrait",
  metas: {
    policy: "policy",
    speakerName: "speakerName",
    speakerUuid: SpeakerId(speakerUuid),
    styles: styles.map(({ styleId, styleType }) => ({
      styleType,
      styleName: "styleName",
      engineId,
      styleId: StyleId(styleId),
      iconPath: "path/to/icon",
      portraitPath: "path/to/portrait",
      voiceSamplePaths: [],
    })),
  },
});

describe("findInitialSinger", () => {
  const engineIdA = EngineId("00000000-0000-0000-0000-000000000001");
  const engineIdB = EngineId("00000000-0000-0000-0000-000000000002");

  test("ハミングのスタイルが先にあっても、最初のソングのスタイルを選ぶ", () => {
    const characterInfos = [
      createCharacterInfo(engineIdA, uuid4(), [
        { styleId: 1, styleType: "frame_decode" },
      ]),
      createCharacterInfo(engineIdB, uuid4(), [
        { styleId: 2, styleType: "frame_decode" },
        { styleId: 3, styleType: "sing" },
      ]),
      createCharacterInfo(engineIdA, uuid4(), [
        { styleId: 4, styleType: "sing" },
      ]),
    ];

    expect(findInitialSinger(characterInfos)).toEqual({
      engineId: engineIdB,
      styleId: StyleId(3),
    });
  });

  test("ソングのスタイルがなければ最初のハミングのスタイルを選ぶ", () => {
    const characterInfos = [
      createCharacterInfo(engineIdB, uuid4(), [
        { styleId: 1, styleType: "frame_decode" },
        { styleId: 2, styleType: "frame_decode" },
      ]),
      createCharacterInfo(engineIdA, uuid4(), [
        { styleId: 3, styleType: "frame_decode" },
      ]),
    ];

    expect(findInitialSinger(characterInfos)).toEqual({
      engineId: engineIdB,
      styleId: StyleId(1),
    });
  });

  test("歌手がいなければundefinedを返す", () => {
    expect(findInitialSinger([])).toBeUndefined();
  });
});

describe("findInitialSingingTeacher", () => {
  const engineIdA = EngineId("00000000-0000-0000-0000-000000000001");
  test("選択した歌手のスタイルが歌い方に使える場合はそのスタイルを選ぶ", () => {
    const singer = { engineId: engineIdA, styleId: StyleId(1) };
    const characterInfos = [
      createCharacterInfo(engineIdA, uuid4(), [
        { styleId: 2, styleType: "singing_teacher" },
        { styleId: 1, styleType: "sing" },
      ]),
    ];

    expect(findInitialSingingTeacher(singer.styleId, characterInfos)).toEqual({
      styleId: singer.styleId,
    });
  });

  describe("歌い方が設定済みの場合", () => {
    const characterInfos = [
      createCharacterInfo(engineIdA, uuid4(), [
        { styleId: 3, styleType: "singing_teacher" },
      ]),
      createCharacterInfo(engineIdA, uuid4(), [
        { styleId: 1, styleType: "sing" },
        { styleId: 2, styleType: "frame_decode" },
      ]),
    ];
    const current = { styleId: StyleId(3) };

    test("ソングを選択した場合は現在の歌い方より本人の歌い方を優先する", () => {
      expect(
        findInitialSingingTeacher(StyleId(1), characterInfos, current),
      ).toEqual({ styleId: StyleId(1) });
    });

    test("ハミングを選択した場合は現在の歌い方を維持する", () => {
      expect(
        findInitialSingingTeacher(StyleId(2), characterInfos, current),
      ).toEqual(current);
    });

    test("現在の歌い方が利用できない場合は同じキャラクターの歌い方を選ぶ", () => {
      const unavailable = { styleId: StyleId(99) };
      expect(
        findInitialSingingTeacher(StyleId(2), characterInfos, unavailable),
      ).toEqual({ styleId: StyleId(1) });
    });
  });

  test("同じキャラクターの歌い方を他の候補より優先する", () => {
    const singer = { engineId: engineIdA, styleId: StyleId(1) };
    const characterInfos = [
      createCharacterInfo(engineIdA, uuid4(), [
        { styleId: 3, styleType: "singing_teacher" },
      ]),
      createCharacterInfo(engineIdA, uuid4(), [
        { styleId: 1, styleType: "frame_decode" },
        { styleId: 6000, styleType: "singing_teacher" },
      ]),
    ];

    expect(findInitialSingingTeacher(singer.styleId, characterInfos)).toEqual({
      styleId: StyleId(6000),
    });
  });

  test("同じキャラクターに候補がなければ同じエンジンの別キャラクターから選ぶ", () => {
    const singer = { engineId: engineIdA, styleId: StyleId(1) };
    const characterInfos = [
      createCharacterInfo(engineIdA, uuid4(), [
        { styleId: 1, styleType: "frame_decode" },
      ]),
      createCharacterInfo(engineIdA, uuid4(), [
        { styleId: 2, styleType: "singing_teacher" },
      ]),
    ];

    expect(findInitialSingingTeacher(singer.styleId, characterInfos)).toEqual({
      styleId: StyleId(2),
    });
  });

  test("利用可能な歌い方がなければundefinedを返す", () => {
    const singer = { engineId: engineIdA, styleId: StyleId(1) };
    const characterInfos = [
      createCharacterInfo(engineIdA, uuid4(), [
        { styleId: 1, styleType: "frame_decode" },
      ]),
    ];

    expect(
      findInitialSingingTeacher(singer.styleId, characterInfos),
    ).toBeUndefined();
  });
});
