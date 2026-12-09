import { computed } from "vue";
import { useEngineIcons } from "@/composables/useEngineIcons";
import type {
  MaybeComputedMenuBarContent,
  MenuBarContent,
} from "@/components/Menu/MenuBar/menuBarData";
import type { MenuItemData } from "@/components/Menu/type";
import type { Store } from "@/store";
import { removeNullableAndBoolean } from "@/helpers/arrayHelper";
import { t } from "@/i18n";

export const useElectronMenuBarData = (
  store: Store,
): MaybeComputedMenuBarContent => {
  const engineIds = computed(() => store.state.engineIds);
  const engineInfos = computed(() => store.state.engineInfos);
  const engineManifests = computed(() => store.state.engineManifests);
  const engineIcons = useEngineIcons(engineManifests);
  const enableMultiEngine = computed(() => store.state.enableMultiEngine);

  const hasDownloadableDefaultEngine = computed(() => {
    return store.state.downloadableDefaultEngineId != undefined;
  });

  // 「エンジン」メニューのエンジン毎の項目
  const engineSubMenuData = computed<MenuBarContent["engine"]>(() => {
    let singleEngineSubMenuData: MenuItemData[];
    if (Object.values(engineInfos.value).length === 1) {
      singleEngineSubMenuData = [
        {
          type: "button",
          label: t("menu.restart"),
          onClick: () => {
            void store.actions.RESTART_ENGINES({
              engineIds: [engineIds.value[0]],
            });
          },
          disableWhenUiLocked: false,
        },
      ];
    } else {
      singleEngineSubMenuData = store.getters.GET_SORTED_ENGINE_INFOS.map(
        (engineInfo): MenuItemData => ({
          type: "root",
          label: engineInfo.name,
          icon:
            engineManifests.value[engineInfo.uuid] &&
            engineIcons.value[engineInfo.uuid],
          disableWhenUiLocked: false,
          subMenu: removeNullableAndBoolean([
            !engineInfo.isDefault && {
              type: "button",
              label: t("menu.openFolder"),
              onClick: () => {
                void store.actions.OPEN_ENGINE_DIRECTORY({
                  engineId: engineInfo.uuid,
                });
              },
              disableWhenUiLocked: false,
            },
            {
              type: "button",
              label: t("menu.restart"),
              onClick: () => {
                void store.actions.RESTART_ENGINES({
                  engineIds: [engineInfo.uuid],
                });
              },
              disableWhenUiLocked: false,
            },
          ]),
        }),
      );
    }

    const allEnginesSubMenuData = removeNullableAndBoolean<MenuItemData>([
      enableMultiEngine.value && {
        type: "button",
        label: t("menu.restartAllEngines"),
        onClick: () => {
          void store.actions.RESTART_ENGINES({
            engineIds: engineIds.value,
          });
        },
        disableWhenUiLocked: false,
      },
      hasDownloadableDefaultEngine.value && {
        type: "button",
        label: enableMultiEngine.value
          ? t("menu.manageDefaultEngine")
          : t("menu.manageEngine"),
        onClick: () => {
          void store.actions.CHECK_EDITED_AND_NOT_SAVE({
            nextAction: "switchToWelcome",
          });
        },
        disableWhenUiLocked: false,
      },
      enableMultiEngine.value && {
        type: "button",
        label: t("menu.manageMultiEngine"),
        onClick: () => {
          void store.actions.SET_DIALOG_OPEN({
            isEngineManageDialogOpen: true,
          });
        },
        disableWhenUiLocked: false,
      },
      enableMultiEngine.value &&
        store.state.isMultiEngineOffMode && {
          type: "button",
          label: t("menu.reloadWithMultiEngine"),
          onClick() {
            void store.actions.RELOAD_APP({
              isMultiEngineOffMode: false,
            });
          },
          disableWhenUiLocked: false,
          disableWhileReloadingLock: true,
        },
    ]);

    return {
      singleEngine: singleEngineSubMenuData,
      allEngines: allEnginesSubMenuData,
    };
  });

  return {
    engine: engineSubMenuData,
  };
};
