import { computed } from "vue";
import { notifyResult } from "@/components/Dialog/Dialog";
import type {
  MaybeComputedMenuBarContent,
  MenuBarContent,
} from "@/components/Menu/MenuBar/menuBarData";
import type { Store } from "@/store";
import { useRootMiscSetting } from "@/composables/useRootMiscSetting";
import type { ExportSongProjectFileType } from "@/store/type";
import { t } from "@/i18n";

export const useMenuBarData = (store: Store): MaybeComputedMenuBarContent => {
  const uiLocked = computed(() => store.getters.UI_LOCKED);
  const isNotesSelected = computed(
    () => store.getters.SELECTED_NOTE_IDS.size > 0,
  );

  const importExternalSongProject = async () => {
    if (uiLocked.value) return;
    await store.actions.SET_DIALOG_OPEN({
      isImportSongProjectDialogOpen: true,
    });
  };

  const exportAudioFile = async () => {
    if (uiLocked.value) return;
    await store.actions.SET_DIALOG_OPEN({
      isExportSongAudioDialogOpen: true,
    });
  };

  const exportSongProject = async (
    fileType: ExportSongProjectFileType,
    fileTypeLabel: string,
  ) => {
    if (uiLocked.value) return;
    const result = await store.actions.EXPORT_SONG_PROJECT({
      fileType,
      fileTypeLabel,
    });
    notifyResult(
      result,
      "project",
      store.actions,
      store.state.confirmedTips.notifyOnGenerate,
    );
  };

  const exportLabelFile = async () => {
    const results = await store.actions.EXPORT_LABEL_FILES({});

    if (results.length === 0) {
      throw new Error("results.length is 0.");
    }
    notifyResult(
      results[0], // TODO: SaveResultObject[] に対応する
      "label",
      store.actions,
      store.state.confirmedTips.notifyOnGenerate,
    );
  };

  // 「ファイル」メニュー
  const fileSubMenuData = computed<MenuBarContent["file"]>(() => ({
    audioExport: [
      {
        type: "button",
        label: t("menu.exportAudio"),
        onClick: () => {
          void exportAudioFile();
        },
        disableWhenUiLocked: true,
      },
      {
        type: "button",
        label: t("menu.exportLab"),
        onClick: () => {
          void exportLabelFile();
        },
        disableWhenUiLocked: true,
      },
    ],
    externalProject: [
      {
        type: "button",
        label: t("menu.importSongProject"),
        onClick: () => {
          void importExternalSongProject();
        },
        disableWhenUiLocked: true,
      },
      {
        type: "root",
        label: t("menu.exportSongProject"),
        subMenu: (
          [
            ["smf", "MIDI (SMF)"],
            ["musicxml", "MusicXML"],
            ["ufdata", "Utaformatix"],
            ["ust", "UTAU"],
          ] satisfies [fileType: ExportSongProjectFileType, label: string][]
        ).map(([fileType, label]) => ({
          type: "button",
          label,
          onClick: () => {
            void exportSongProject(fileType, label);
          },
          disableWhenUiLocked: true,
        })),
        disableWhenUiLocked: true,
      },
    ],
  }));

  // 「編集」メニュー
  const editSubMenuData = computed<MenuBarContent["edit"]>(() => ({
    copyPaste: [
      {
        type: "button",
        label: t("menu.copy"),
        onClick: () => {
          if (uiLocked.value) return;
          void store.actions.COPY_NOTES_TO_CLIPBOARD();
        },
        disableWhenUiLocked: true,
        disabled: !isNotesSelected.value,
      },
      {
        type: "button",
        label: t("menu.cut"),
        onClick: () => {
          if (uiLocked.value) return;
          void store.actions.COMMAND_CUT_NOTES_TO_CLIPBOARD();
        },
        disableWhenUiLocked: true,
        disabled: !isNotesSelected.value,
      },
      {
        type: "button",
        label: t("menu.paste"),
        onClick: () => {
          if (uiLocked.value) return;
          void store.actions.COMMAND_PASTE_NOTES_FROM_CLIPBOARD();
        },
        disableWhenUiLocked: true,
      },
    ],
    select: [
      {
        type: "button",
        label: t("menu.selectAll"),
        onClick: () => {
          if (uiLocked.value) return;
          void store.actions.SELECT_ALL_NOTES_IN_TRACK({
            trackId: store.getters.SELECTED_TRACK_ID,
          });
        },
        disableWhenUiLocked: true,
      },
      {
        type: "button",
        label: t("menu.deselect"),
        onClick: () => {
          if (uiLocked.value) return;
          void store.actions.DESELECT_ALL_NOTES();
        },
        disableWhenUiLocked: true,
      },
    ],
    misc: [
      {
        type: "button",
        label: t("menu.quantize"),
        onClick: () => {
          if (uiLocked.value) return;
          void store.actions.COMMAND_QUANTIZE_SELECTED_NOTES();
        },
        disableWhenUiLocked: true,
      },
    ],
  }));

  // 「表示」メニュー
  const [showSongCharacterPortrait, setShowSongCharacterPortrait] =
    useRootMiscSetting(store, "showSongCharacterPortrait");
  const viewSubMenuData = computed<MenuBarContent["view"]>(() => ({
    portrait: [
      {
        type: "button",
        label: showSongCharacterPortrait.value
          ? t("menu.hidePortrait")
          : t("menu.showPortrait"),
        onClick: () => {
          setShowSongCharacterPortrait(!showSongCharacterPortrait.value);
        },
        disableWhenUiLocked: true,
      },
    ],
  }));

  return {
    file: fileSubMenuData,
    edit: editSubMenuData,
    view: viewSubMenuData,
  };
};
