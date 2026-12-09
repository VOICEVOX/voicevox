/**
 * Bản gốc tiếng Nhật (file định nghĩa key).
 * Thêm key mới: thêm ở đây trước, rồi thêm bản dịch tương ứng vào `vi.ts`.
 * Kiểu MessageSchema được suy ra từ object này.
 */
export const ja = {
  // ===== Thanh menu =====
  menu: {
    file: "ファイル",
    edit: "編集",
    view: "表示",
    engine: "エンジン",
    setting: "設定",
    help: "ヘルプ",
    multiEngineOff: "マルチエンジンオフ",

    // ファイル
    newProject: "新規プロジェクト",
    saveProject: "プロジェクトを上書き保存",
    saveProjectAs: "プロジェクトを名前を付けて保存",
    saveProjectCopy: "プロジェクトの複製を保存",
    loadProject: "プロジェクトを読み込む",
    recentProjects: "最近使ったプロジェクト",
    noRecentProjects: "最近使ったプロジェクトはありません",
    exportAudio: "音声書き出し",
    exportSelectedAudio: "選択音声を書き出し",
    exportConnectedAudio: "音声を繋げて書き出し",
    exportConnectedText: "テキストを繋げて書き出し",
    importText: "テキスト読み込み",
    exportLab: "labファイルを書き出し",
    importSongProject: "プロジェクトをインポート",
    exportSongProject: "プロジェクトをエクスポート",

    // 編集
    undo: "元に戻す",
    redo: "やり直す",
    selectAll: "すべて選択",
    copy: "コピー",
    cut: "切り取り",
    paste: "貼り付け",
    deselect: "選択解除",
    quantize: "クオンタイズ",

    // 表示
    showLineNumber: "行番号を表示",
    hideLineNumber: "行番号を非表示",
    showPortrait: "立ち絵を表示",
    hidePortrait: "立ち絵を非表示",
    toggleFullScreen: "全画面表示を切り替え",
    zoomIn: "拡大",
    zoomOut: "縮小",
    zoomReset: "拡大率のリセット",

    // エンジン
    restart: "再起動",
    openFolder: "フォルダを開く",
    restartAllEngines: "全てのエンジンを再起動",
    manageDefaultEngine: "デフォルトエンジンの管理",
    manageEngine: "エンジンの管理",
    manageMultiEngine: "マルチエンジンの管理",
    reloadWithMultiEngine: "マルチエンジンをオンにして再読み込み",

    // 設定
    hotkeySetting: "キー割り当て",
    toolbarSetting: "ツールバーのカスタマイズ",
    characterList: "キャラクター＆スタイルの管理",
    characterOrder: "キャラクター並び替え・試聴",
    defaultStyle: "デフォルトスタイル",
    dictionary: "読み方＆アクセント辞書",
    options: "オプション",
  },

  // ===== Thanh tiêu đề (các nút góc trên) =====
  titleBar: {
    talk: "トーク",
    song: "ソング",
    pin: "最前面に固定",
    unpin: "最前面固定を解除",
    minimize: "最小化",
    maximize: "最大化",
    close: "閉じる",
  },

  // ===== Hộp thoại Cài đặt / Tùy chọn =====
  settings: {
    title: "設定 / オプション",
    close: "設定を閉じる",
    engineHeadline: "エンジン",
    gpuUnavailable: "{engine}はCPU版のためGPUモードを利用できません。",
    engineModeTitle: "エンジンモード",
    engineModeDesc:
      "GPU モードの利用には GPU が必要です。Linux は NVIDIA™ 製 GPU のみ対応しています。",
    samplingRateTitle: "音声のサンプリングレート",
    samplingRateDesc:
      "再生・保存時の音声のサンプリングレートを変更できます（サンプリングレートを上げても音声の品質は上がりません）。",
    samplingRateDefault: "デフォルト",
    samplingRateConfirmTitle: "出力サンプリングレートを変更しますか？",
    samplingRateConfirmMessage:
      "出力サンプリングレートを変更しても、音質は変化しません。また、音声の生成処理に若干時間がかかる場合があります。",
    change: "変更する",
    operationHeadline: "操作",
    presetTitle: "プリセット機能",
    presetDesc:
      "ONの場合、プリセット機能を有効にします。パラメータを登録したり適用したりできます。",
    applyDefaultPresetTitle: "スタイル変更時にデフォルトプリセットを適用",
    applyDefaultPresetDesc:
      "ONの場合、キャラやスタイルの変更時にデフォルトプリセットが自動的に適用されます。",
    inheritAudioInfoTitle: "パラメータの引き継ぎ",
    inheritAudioInfoDesc:
      "ONの場合、テキスト欄追加の際に、現在の話速等のパラメータが引き継がれます。",
    activePointScrollTitle: "再生位置を追従",
    activePointScrollDesc:
      "音声再生中の、詳細調整欄の自動スクロールのモードを選べます。",
    scrollContinuously: "連続",
    scrollContinuouslyDesc: "現在の再生位置を真ん中に表示します。",
    scrollPage: "ページめくり",
    scrollPageDesc: "現在の再生位置が表示範囲外にある場合にスクロールします。",
    off: "オフ",
    scrollOffDesc: "自動でスクロールしません。",
    splitTextTitle: "テキスト自動分割",
    splitTextDesc: "テキスト貼り付けの際のテキストの分割箇所を選べます。",
    splitPeriodAndNewLine: "句点と改行",
    splitPeriodAndNewLineDesc: "句点と改行を基にテキストを分割します。",
    splitNewLine: "改行",
    splitNewLineDesc: "改行のみを基にテキストを分割します。",
    splitOffDesc: "分割を行いません。",
    memoTitle: "メモ機能",
    memoDesc:
      "ONの場合、テキストを [] で囲むことで、テキスト中にメモを書けます。",
    rubyTitle: "ルビ機能",
    rubyDesc:
      "ONの場合、テキストに {'{'}ルビ対象{'|'}よみかた{'}'} と書くことで、テキストの読み方を変えられます。",
    resetTipsTitle: "非表示にしたヒントを全て再表示",
    resetTipsDesc: "過去に非表示にしたヒントを全て再表示できます。",
    resetTipsButton: "再表示する",
    savingHeadline: "保存",
    fixedExportTitle: "書き出し先を固定",
    fixedExportDesc: "ONの場合、書き出す際のフォルダをあらかじめ指定できます。",
    fixedExportDirTitle: "書き出し先のフォルダ",
    selectFolder: "フォルダ選択",
    selectExportFolderDialog: "書き出し先のフォルダを選択",
    talkFileNamePatternTitle: "トーク：書き出しファイル名パターン",
    fileNamePatternDesc:
      "書き出す際のファイル名のパターンをカスタマイズできます。",
    edit: "編集する",
    avoidOverwriteTitle: "上書き防止",
    avoidOverwriteDesc:
      "ONの場合、書き出す際に同名ファイルが既にあったとき、ファイル名に連番を付けて別名で保存されます。",
    fileEncodingTitle: "文字コード",
    fileEncodingDesc: "テキストファイルを書き出す際の文字コードを選べます。",
    exportTextTitle: "txtファイルを書き出し",
    exportTextDesc:
      "ONの場合、音声書き出しの際にテキストがtxtファイルとして書き出されます。",
    exportLabTitle: "labファイルを書き出し",
    exportLabDesc:
      "ONの場合、音声書き出しの際にリップシンク用のlabファイルが書き出されます。",
    songFileNamePatternTitle: "ソング：トラックファイル名パターン",
    appearanceHeadline: "外観",
    languageTitle: "言語",
    languageDesc: "エディタの表示言語を選べます。",
    themeTitle: "テーマ",
    themeDesc: "エディタの色を選べます。",
    fontTitle: "フォント",
    fontDesc: "エディタのフォントを選べます。",
    fontDefault: "デフォルト",
    fontOs: "OS標準",
    lineNumberTitle: "行番号の表示",
    lineNumberDesc: "ONの場合、テキスト欄の左側に行番号が表示されます。",
    audioLengthTitle: "音声の長さの表示",
    audioLengthDesc: "ONの場合、テキスト欄の右側に音声の長さが表示されます。",
    addAudioItemButtonTitle: "テキスト追加ボタンの表示",
    addAudioItemButtonDesc:
      "OFFの場合、右下にテキスト追加ボタンが表示されません。（テキスト欄は Shift + Enter で追加できます）",
    advancedHeadline: "高度な設定",
    streamingTitle: "ストリーミング再生",
    streamingDesc:
      "対応エンジンで音声を生成しながら再生するときの動作を選べます。音声が途切れる場合は「バランス」や「安定」をお試しください。",
    streamingLowLatency: "低遅延",
    streamingBalanced: "バランス",
    streamingStable: "安定",
    multiEngineTitle: "マルチエンジン機能",
    multiEngineDesc: "ONの場合、複数のVOICEVOX準拠エンジンを利用可能にします。",
    stereoTitle: "音声をステレオ化",
    stereoDesc:
      "ONの場合、音声データがモノラルからステレオに変換されてから再生・保存が行われます。",
    unsupportedFeature:
      "この機能はお使いの環境でサポートされていないため、使用できません。",
    audioOutputDeviceTitle: "再生デバイス",
    audioOutputDeviceDesc: "音声の再生デバイスを変更できます。",
    katakanaEnglishTitle: "未知の英単語をカタカナ読みに変換",
    katakanaEnglishDesc:
      "ONの場合、エンジンが対応している場合は、未知の英単語をカタカナ読みに変換します。",
    katakanaEnglishNone: "この機能を利用できるエンジンがありません。",
    katakanaEnglishSome: "一部のエンジンではこの機能を利用できません。",
    defaultLyricTitle: "ソング：デフォルト歌詞",
    defaultLyricDesc:
      "歌詞が未設定の音符に対してデフォルトで設定される歌詞を設定できます。",
    defaultLyricDoremi: "ドレミ（階名）",
    defaultLyricLa: "ら（固定）",
    undoableTrackTitle: "ソング：元に戻すトラック操作",
    undoableTrackDesc: "「元に戻す」機能の対象とするトラック操作を指定します。",
    undoableSoloAndMute: "ミュート・ソロ",
    undoablePanAndGain: "パン・音量",
    experimentalHeadline: "実験的機能",
    interrogativeUpspeakTitle: "疑問文を自動調整",
    interrogativeUpspeakDesc:
      "ONの場合、疑問文の語尾の音高が自動的に上げられます。",
    morphingTitle: "モーフィング機能",
    morphingDesc:
      "ONの場合、モーフィング機能を有効にします。2つの音声混ぜられるようになります。",
    keepTuningTitle: "[開発時のみ機能] 調整結果の保持",
    keepTuningDesc:
      "ONの場合、テキスト変更時、同じ読みのアクセント区間内の調整結果を保持します。",
    songParameterPanelTitle: "ソング：パラメーターパネルの表示",
    songParameterPanelDesc:
      "ONの場合、ソングエディタでパラメーターパネルが表示されます。",
    telemetryHeadline: "データ収集",
    telemetryTitle: "ソフトウェア利用状況のデータ収集を許可",
    telemetryDesc:
      "ONの場合、各UIの利用率などのデータが送信され、VOICEVOXの改善に役立てられます。テキストデータや音声データは送信されません。",
    telemetryDisableTitle: "ソフトウェア利用状況のデータ収集の無効化",
    telemetryDisableMessage:
      "ソフトウェア利用状況のデータ収集を完全に無効にするには、VOICEVOXを再起動する必要があります",
  },

  // ===== Màn hình Nói (Talk) =====
  talk: {
    addText: "テキストを追加",
    altPortNotify:
      "{defaultPort}番ポートが使用中であるため {engineName} は、{altPort}番ポートで起動しました",
    unsupportedFileTitle: "対応していないファイルです",
    unsupportedFileMessage:
      "テキストファイル (.txt) とVOICEVOXプロジェクトファイル (.vvproj) に対応しています。",
    playFailedTitle: "再生に失敗しました",
    playFailedMessage: "エンジンの再起動をお試しください。",
    lineLabel: "{line}行目",
    deleteLine: "{line}行目を削除",
    textTooLong:
      "文章が長いと正常に動作しない可能性があります。 句読点の位置で文章を分割してください。",
    selectAllText: "全選択",
    applyWithoutReading: "読みを変えずに適用",
    devoicedNoPitch:
      "無声化した音にイントネーションは存在しません。<br />テキストをクリックすることで無声化を解けます。",
    cannotDevoice: "イ段とウ段以外の音は無声化できません",
    readingAndDevoiceHint:
      "読みの変更はアクセント項目でのみ、<br />無声化はイントネーション項目でのみ操作できます",
    accentPhraseReading: "{index}番目のアクセント区間の読み",
    resetPitch: "イントネーションをリセット",
    resetLength: "長さをリセット",
    resetPitchAndLength: "イントネーションと長さをリセット",
    delete: "削除",
    displayError: "（表示エラー）",
    tabAccent: "ｱｸｾﾝﾄ",
    tabPitch: "ｲﾝﾄﾈｰｼｮﾝ",
    tabLength: "長さ",
    wheelTip: "マウスホイールを使って<br />スライダーを微調整できます。",
    wheel: "ホイール",
    bulkAdjust: "一括調整",
    preset: "プリセット",
    presetNew: "プリセット新規登録",
    presetManage: "プリセット管理",
    noPreset: "プリセットはありません",
    reRegister: "再登録",
    register: "登録",
    presetRegisterTitle: "プリセット登録",
    presetTitleLabel: "タイトル",
    cancel: "キャンセル",
    confirm: "確定",
    presetRewriteTitle: "プリセットの再登録",
    presetRewriteAndApply:
      "プリセットを再登録し、このプリセットが設定されたテキスト欄全てに再適用する",
    presetRewriteOnly: "プリセットの再登録のみ行う",
    presetUnset: "プリセット解除",
    presetSelect: "プリセット選択",
    morphing: "モーフィング",
    notSet: "未設定",
    unsupportedEngine: "非対応エンジンです",
    invalidSetting: "無効な設定です",
    ratio: "割合",
    speedScale: "話速",
    pitchScale: "音高",
    intonationScale: "抑揚",
    volumeScale: "音量",
    pauseLengthScale: "間の長さ",
    prePhonemeLength: "開始無音",
    postPhonemeLength: "終了無音",
  },

  // ===== Tên nút trên thanh công cụ (key = ToolbarButtonTagType) =====
  toolbar: {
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
  },
};

export type MessageSchema = typeof ja;
