/**
 * ショートカットキーを管理するプラグイン。
 *
 * HotkeyAction: 実行する処理の名前とコールバックのペア
 * HotkeySetting: ユーザーが設定できるもの。ActionとCombinationのペア
 * Combination: ショートカットキーを文字列で表したもの
 * binding: hotkeys-js に登録したコールバック
 * bindingKey: hotkeys-js で使う、キーの文字列表記
 */
import { type Plugin, inject, onMounted, onUnmounted } from "vue";
import hotkeys from "hotkeys-js";
import {
  type HotkeyActionNameType,
  HotkeyCombination,
  type HotkeySettingType,
} from "@/domain/hotkeyAction";
import { createLogger } from "@/helpers/log";
import type { Brand } from "@/type/utility";

const hotkeyManagerKey = "hotkeyManager";
export const useHotkeyManager = () => {
  const hotkeyManager = inject<HotkeyManager>(hotkeyManagerKey);
  if (!hotkeyManager) {
    throw new Error("hotkeyManager not found");
  }
  const registerHotkeyWithCleanup = (action: HotkeyAction) => {
    onMounted(() => {
      hotkeyManager.register(action);
    });
    onUnmounted(() => {
      hotkeyManager.unregister(action);
    });
  };
  return { hotkeyManager, registerHotkeyWithCleanup };
};

type Editor = "talk" | "song";

type BindingKey = Brand<string, "BindingKey">;

/**
 * ショートカットキーの処理を登録するための型。
 */
export type HotkeyAction = {
  /** どちらのエディタで有効か */
  editor: Editor;
  /** テキストボックス内で有効か。デフォルトはfalse。 */
  enableInTextbox?: boolean;
  /** 名前。 */
  name: HotkeyActionNameType;
  /** ショートカットキーが押されたときの処理。 */
  callback: (e: KeyboardEvent) => void;
};

export type HotkeysJs = {
  (
    key: BindingKey,
    options: {
      scope: string;
      element: HTMLElement | Document;
      capture: boolean;
    },
    callback: (e: KeyboardEvent) => void,
  ): void;
  unbind: (key: BindingKey, scope: string) => void;
  setScope: (scope: string) => void;
};

// デフォルトはテキストボックス内でショートカットキー無効なので有効にする
hotkeys.filter = () => {
  return true;
};
type Log = (message: string, ...args: unknown[]) => void;

type RegisteredCombination = {
  editor: Editor;
  name: HotkeyActionNameType;
  combination: HotkeyCombination;
};

interface HotkeyTarget {
  name: HotkeyActionNameType;
  editor: Editor;
}
const isSameHotkeyTarget = (a: HotkeyTarget) => (b: HotkeyTarget) => {
  return a.name === b.name && a.editor === b.editor;
};
const isNotSameHotkeyTarget = (a: HotkeyTarget) => (b: HotkeyTarget) => {
  return a.name !== b.name || a.editor !== b.editor;
};

/**
 * ショートカットキーの管理を行うクラス。
 */
export class HotkeyManager {
  /** 登録されたHotkeyAction */
  private actions: HotkeyAction[] = [];
  /** ユーザーのショートカットキー設定 */
  private settings: HotkeySettingType[] | undefined; // ユーザーのショートカットキー設定
  /** hotkeys-jsに登録されたショートカットキーの組み合わせ */
  private registeredCombinations: RegisteredCombination[] = [];
  /** 次のkeyupの伝播を止めるキー（KeyboardEvent.code） */
  private keyupCodesToStop = new Set<string>();

  private hotkeys: HotkeysJs;
  private log: Log;

  constructor(
    hotkeys_: HotkeysJs = hotkeys,
    log: Log = createLogger("HotkeyManager").info,
  ) {
    this.log = log;
    this.hotkeys = hotkeys_;
  }

  /**
   * ショートカットキーの設定を読み込む。
   */
  load(data: HotkeySettingType[]): void {
    this.settings = data;
    this.refreshBinding();
  }

  private getSetting(action: HotkeyAction): HotkeySettingType {
    if (!this.settings) {
      throw new Error("assert: this.settings != undefined");
    }
    const setting = this.settings.find((s) => s.action === action.name);
    if (!setting) {
      throw new Error("assert: setting != undefined");
    }
    return setting;
  }

  private getRegisteredCombination(
    action: HotkeyAction,
  ): HotkeyCombination | undefined {
    return this.registeredCombinations.find(isSameHotkeyTarget(action))
      ?.combination;
  }

  private refreshBinding(): void {
    if (!this.settings) {
      return;
    }

    const changedActions = this.actions.filter((a) => {
      const setting = this.getSetting(a);
      return this.getRegisteredCombination(a) !== setting.combination;
    });

    // 不要なBindingを削除
    const unbindedCombinations = changedActions.flatMap((a) => {
      const combination = this.registeredCombinations.find(
        isSameHotkeyTarget(a),
      );
      // 空じゃないCombinationを探す
      return combination?.combination ? [combination] : [];
    });
    const unregisteredCombinations = this.registeredCombinations.filter(
      (c) => !this.actions.some(isSameHotkeyTarget(c)),
    );
    this.unbindActions([...unbindedCombinations, ...unregisteredCombinations]);

    // 新しいBindingを登録
    const actionsToBind = changedActions.filter((a) => {
      const setting = this.getSetting(a);
      // 未割り当て（空文字列）のものを弾く
      return !!setting.combination;
    });
    this.bindActions(actionsToBind);
  }

  private unbindActions(combinations: RegisteredCombination[]): void {
    for (const combination of combinations) {
      const bindingKey = combinationToBindingKey(combination.combination);
      this.log("Unbind:", bindingKey, "in", combination.editor);
      this.hotkeys.unbind(bindingKey, combination.editor);
      this.registeredCombinations = this.registeredCombinations.filter(
        isNotSameHotkeyTarget(combination),
      );
    }
  }

  private bindActions(actions: HotkeyAction[]): void {
    for (const action of actions) {
      const setting = this.getSetting(action);
      this.log(
        "Bind:",
        combinationToBindingKey(setting.combination),
        "to",
        action.name,
        "in",
        action.editor,
      );
      const precedes = precedesFocusedElement(
        action.editor,
        setting.combination,
      );
      this.hotkeys(
        combinationToBindingKey(setting.combination),
        {
          scope: action.editor,
          // QBtnは、キーボードで押されたときのkeyupの伝播をdocumentのcaptureフェーズで止めるので、
          // captureフェーズで処理するショートカットキーはdocumentに登録する。
          // documentより内側の要素に登録すると、keyupの伝播がQBtnに止められてhotkeys-jsがkeyupを受け取れなくなり、
          // 「キーが押されている」という記録を消せないので、以降のショートカットキーの組み合わせが一致しなくなる。
          //
          // hotkeys-jsは1つの要素につきcaptureフェーズとバブリングフェーズのどちらか一方でしかイベントを受け取れない。
          // （READMEには書かれていない、hotkeys-js 4.0.8の実装の挙動）
          // また、elementオプションの型にはwindowが含まれない。
          // この2つの制約があるので、バブリングフェーズで処理するショートカットキーは、
          // documentやwindowではなくdocument.documentElementに登録する。
          element: precedes ? document : document.documentElement,
          capture: precedes,
        },
        (e) => {
          const element = e.target;
          // メニュー項目などのQItemではショートカットキーを無効化
          // ただしQItemの中の要素をマウスで押すとQItem本体にフォーカスが残ることがあるので、
          // 「フォーカスされている要素より先に処理するショートカットキー」は、メニューの外のQItemでは無効化しない
          if (
            element instanceof HTMLElement &&
            element.classList.contains("q-item") &&
            (!precedes || element.closest(".q-menu") != undefined)
          ) {
            return;
          }
          // ダイアログ内でキーを押すのは、エディタではなくダイアログ内のUIを操作するためであることが多いので、
          // ダイアログ内では、「フォーカスされている要素より先に処理するショートカットキー」を実行しない
          if (
            precedes &&
            element instanceof HTMLElement &&
            element.closest('[role="dialog"]') != undefined
          ) {
            return;
          }
          if (!action.enableInTextbox) {
            if (
              element instanceof HTMLElement &&
              (element.tagName === "INPUT" ||
                element.tagName === "SELECT" ||
                element.tagName === "TEXTAREA" ||
                element.contentEditable === "true" ||
                element.contentEditable === "plaintext-only")
            ) {
              return;
            }
          }
          e.preventDefault();
          if (precedes) {
            // reka-uiのメニュー項目はdefaultPreventedを確かめずにkeydownを処理し、
            // QItemはkeydownを受け取らなくてもkeyupでクリックを発火するので、
            // keydownと、同じキーの次のkeyupの伝播を止める
            e.stopPropagation();
            this.stopNextKeyupPropagation(e.code);
          }
          action.callback(e);
        },
      );
      this.registeredCombinations = this.registeredCombinations.filter(
        isNotSameHotkeyTarget(action),
      );
      this.registeredCombinations.push({
        editor: action.editor,
        name: action.name,
        combination: setting.combination,
      });
    }
  }

  /**
   * 指定したキーの次のkeyupの伝播を、documentのcaptureフェーズで止める。
   */
  private stopNextKeyupPropagation(code: string): void {
    if (this.keyupCodesToStop.size === 0) {
      document.addEventListener(
        "keyup",
        this.stopKeyupPropagationIfRequested,
        true,
      );
      // ウィンドウからフォーカスが外れている間にキーが離されるとkeyupが届かないので、
      // ウィンドウからフォーカスが外れたときにもkeyupCodesToStopを空にする
      window.addEventListener("blur", this.clearKeyupCodesToStop);
    }
    this.keyupCodesToStop.add(code);
  }

  private stopKeyupPropagationIfRequested = (e: KeyboardEvent): void => {
    if (!this.keyupCodesToStop.has(e.code)) {
      return;
    }
    e.stopPropagation();
    this.keyupCodesToStop.delete(e.code);
    if (this.keyupCodesToStop.size === 0) {
      this.clearKeyupCodesToStop();
    }
  };

  private clearKeyupCodesToStop = (): void => {
    this.keyupCodesToStop.clear();
    document.removeEventListener(
      "keyup",
      this.stopKeyupPropagationIfRequested,
      true,
    );
    window.removeEventListener("blur", this.clearKeyupCodesToStop);
  };

  /**
   * ショートカットキーの設定を変更する。
   */
  replace(data: HotkeySettingType): void {
    if (!this.settings) {
      throw new Error("assert: this.settings != undefined");
    }
    const index = this.settings.findIndex((s) => s.action === data.action);
    if (index === -1) {
      throw new Error("assert: index !== -1");
    }
    this.settings[index] = data;
    this.refreshBinding();
  }

  /**
   * ショートカットキーの処理を登録する。
   */
  register(data: HotkeyAction): void {
    if (
      this.actions.some((a) => a.name === data.name && a.editor === data.editor)
    ) {
      throw new Error(`Action ${data.name} in ${data.editor} already exists`);
    }
    this.actions.push(data);
    this.refreshBinding();
  }

  /**
   * ショートカットキーの処理の登録を解除する。
   */
  unregister(data: HotkeyAction): void {
    this.actions = this.actions.filter(isNotSameHotkeyTarget(data));
    this.refreshBinding();
  }

  /**
   * エディタが変更されたときに呼び出される。
   */
  onEditorChange(editor: "talk" | "song"): void {
    this.hotkeys.setScope(editor);
    this.log("Editor changed to", editor);
  }
}

/** hotkeys-js用のキーに変換する */
const combinationToBindingKey = (
  combination: HotkeyCombination,
): BindingKey => {
  // MetaキーはCommandキーとして扱う
  // NOTE: hotkeys-jsにはWinキーが無く、Commandキーとして扱われている
  // NOTE: Metaキーは以前採用していたmousetrapがそうだった名残り
  // NOTE: hotkeys-jsでは方向キーのarrowプレフィックスが不要
  const bindingKey = combination
    .toLowerCase()
    .split(" ")
    .map((key) => (key === "meta" ? "command" : key))
    .map((key) => key.replace("arrow", ""))
    .join("+");
  return bindingKey as BindingKey;
};

/**
 * ショートカットキーを、フォーカスされている要素より先に処理するかどうかを決める。
 *
 * QBtnなどのコンポーネントは、マウスで押されたあともフォーカスを持ち続け、
 * Spaceのkeydownの伝播を止めることがあるので、
 * ソングでは、メインキーがSpaceのショートカットキーを、フォーカスされている要素より先に処理する。
 */
const precedesFocusedElement = (
  editor: Editor,
  combination: HotkeyCombination,
): boolean => {
  const mainKey = combination.split(" ").at(-1);
  return editor === "song" && mainKey === "Space";
};

export const hotkeyPlugin: Plugin = {
  install: (app) => {
    const hotkeyManager = new HotkeyManager();

    app.provide(hotkeyManagerKey, hotkeyManager);

    // QBtnはマウスやタッチで押されると、ボタン内のフォーカス用要素にフォーカスを移す。
    // フォーカスが残っているとQBtnがSpaceやEnterを処理してしまい、Spaceでの再生などのショートカットキーが効かない。
    // キーボードで移動したときはボタン本体にフォーカスが当たるので、この要素のフォーカスだけ外す。
    document.addEventListener("focusin", (event) => {
      const element = event.target;
      if (
        element instanceof HTMLElement &&
        element.matches(".q-btn > .q-focus-helper")
      ) {
        element.blur();
      }
    });
  },
};

/** キーボードイベントをショートカットキーの文字列に変換する */
export const eventToCombination = (event: KeyboardEvent): HotkeyCombination => {
  let recordedCombination = "";
  if (event.ctrlKey) {
    recordedCombination += "Ctrl ";
  }
  if (event.altKey) {
    recordedCombination += "Alt ";
  }
  if (event.shiftKey) {
    recordedCombination += "Shift ";
  }
  // event.metaKey は Mac キーボードでは Cmd キー、Windows キーボードでは Windows キーの押下で true になる
  if (event.metaKey) {
    recordedCombination += "Meta ";
  }
  // event.codeからevent.key形式へと変換
  // TODO: 主要なキーも使えるようにする
  const eventKey = event.code.replace(/Key|Digit|Numpad/, "");
  // 英字 数字 上下左右 Enter Space Backspace Delete Escape F1~ - /のみ認める
  if (
    /^([A-Z]|\d|Arrow(Up|Down|Left|Right)|Enter|Space|Backspace|Delete|Escape|F\d+|-|\/)$/.test(
      eventKey,
    )
  ) {
    recordedCombination += eventKey;
  }
  // 修飾キーのみだった場合末尾がスペースになるので削除
  recordedCombination = recordedCombination.replace(/\s$/, "");
  return HotkeyCombination(recordedCombination);
};
