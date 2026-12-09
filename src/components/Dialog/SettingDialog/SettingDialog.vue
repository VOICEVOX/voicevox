<template>
  <QDialog
    v-model="dialogOpened"
    maximized
    allowFocusOutside
    transitionShow="jump-up"
    transitionHide="jump-down"
    class="setting-dialog transparent-backdrop"
  >
    <QLayout container view="hHh Lpr fFf" class="bg-background">
      <QPageContainer class="root">
        <QHeader class="q-pa-sm">
          <QToolbar>
            <QToolbarTitle class="text-display">{{
              t("settings.title")
            }}</QToolbarTitle>
            <QSpace />
            <!-- close button -->
            <QBtn
              round
              flat
              icon="close"
              color="display"
              :aria-label="t('settings.close')"
              @click="dialogOpened = false"
            />
          </QToolbar>
        </QHeader>
        <QPage>
          <div class="container">
            <BaseScrollArea>
              <!-- Engine Mode Card -->
              <div class="setting-card">
                <div class="title-row">
                  <h5 class="headline">{{ t("settings.engineHeadline") }}</h5>
                  <template v-if="engineIds.length > 1">
                    <BaseSelect v-model="selectedEngineId">
                      <BaseSelectItem
                        v-for="engineId in engineIds"
                        :key="engineId"
                        :value="engineId"
                        :label="renderEngineNameLabel(engineId)"
                      />
                    </BaseSelect>
                  </template>
                </div>
                <BaseTooltip
                  :label="
                    t('settings.gpuUnavailable', {
                      engine: engineInfos[selectedEngineId].name,
                    })
                  "
                  :disabled="gpuSwitchEnabled(selectedEngineId)"
                >
                  <ButtonToggleCell
                    :title="t('settings.engineModeTitle')"
                    :description="t('settings.engineModeDesc')"
                    :options="engineUseGpuOptions"
                    :disable="!gpuSwitchEnabled(selectedEngineId)"
                    :modelValue="selectedEngineUseGpu ? 'GPU' : 'CPU'"
                    @update:modelValue="
                      (mode) => (selectedEngineUseGpu = mode === 'GPU')
                    "
                  />
                </BaseTooltip>
                <SelectCell
                  :title="t('settings.samplingRateTitle')"
                  :description="t('settings.samplingRateDesc')"
                  :modelValue="outputSamplingRate.toString()"
                  :options="
                    samplingRateOptions.map((option) => {
                      return {
                        value: option.toString(),
                        label: renderSamplingRateLabel(option),
                      };
                    })
                  "
                  @update:modelValue="
                    (value) =>
                      (outputSamplingRate = Number(value) || 'engineDefault')
                  "
                />
              </div>
              <!-- Preservation Setting -->
              <div class="setting-card">
                <h5 class="headline">{{ t("settings.operationHeadline") }}</h5>
                <ToggleCell
                  :title="t('settings.presetTitle')"
                  :description="t('settings.presetDesc')"
                  :modelValue="enablePreset"
                  @update:modelValue="changeEnablePreset"
                />
                <QSlideTransition>
                  <!-- q-slide-transitionはheightだけをアニメーションするのでdivで囲う -->
                  <div v-show="enablePreset" class="transition-container">
                    <ToggleCell
                      :title="t('settings.applyDefaultPresetTitle')"
                      :description="t('settings.applyDefaultPresetDesc')"
                      class="in-slide-transition-workaround"
                      :modelValue="shouldApplyDefaultPresetOnVoiceChanged"
                      @update:modelValue="
                        changeShouldApplyDefaultPresetOnVoiceChanged($event)
                      "
                    />
                  </div>
                </QSlideTransition>
                <ToggleCell
                  :title="t('settings.inheritAudioInfoTitle')"
                  :description="t('settings.inheritAudioInfoDesc')"
                  :modelValue="inheritAudioInfoMode"
                  @update:modelValue="changeinheritAudioInfo"
                />
                <ButtonToggleCell
                  v-model="activePointScrollMode"
                  :title="t('settings.activePointScrollTitle')"
                  :description="t('settings.activePointScrollDesc')"
                  :options="[
                    {
                      label: t('settings.scrollContinuously'),
                      value: 'CONTINUOUSLY',
                      description: t('settings.scrollContinuouslyDesc'),
                    },
                    {
                      label: t('settings.scrollPage'),
                      value: 'PAGE',
                      description: t('settings.scrollPageDesc'),
                    },
                    {
                      label: t('settings.off'),
                      value: 'OFF',
                      description: t('settings.scrollOffDesc'),
                    },
                  ]"
                />
                <ButtonToggleCell
                  :title="t('settings.splitTextTitle')"
                  :description="t('settings.splitTextDesc')"
                  :modelValue="splitTextWhenPaste"
                  :options="[
                    {
                      label: t('settings.splitPeriodAndNewLine'),
                      value: 'PERIOD_AND_NEW_LINE',
                      description: t('settings.splitPeriodAndNewLineDesc'),
                    },
                    {
                      label: t('settings.splitNewLine'),
                      value: 'NEW_LINE',
                      description: t('settings.splitNewLineDesc'),
                    },
                    {
                      label: t('settings.off'),
                      value: 'OFF',
                      description: t('settings.splitOffDesc'),
                    },
                  ]"
                  @update:modelValue="
                    changeSplitTextWhenPaste(
                      $event as RootMiscSettingType['splitTextWhenPaste'],
                    )
                  "
                />
                <ToggleCell
                  :title="t('settings.memoTitle')"
                  :description="t('settings.memoDesc')"
                  :modelValue="enableMemoNotation"
                  @update:modelValue="changeEnableMemoNotation"
                />
                <ToggleCell
                  :title="t('settings.rubyTitle')"
                  :description="t('settings.rubyDesc')"
                  :modelValue="enableRubyNotation"
                  @update:modelValue="changeEnableRubyNotation"
                />
                <BaseRowCard
                  :title="t('settings.resetTipsTitle')"
                  :description="t('settings.resetTipsDesc')"
                >
                  <BaseButton
                    :label="t('settings.resetTipsButton')"
                    :disabled="isDefaultConfirmedTips"
                    @click="
                      () => {
                        store.actions.RESET_CONFIRMED_TIPS();
                        hasResetConfirmedTips = true;
                      }
                    "
                  />
                </BaseRowCard>
              </div>
              <!-- Saving Card -->
              <div class="setting-card">
                <h5 class="headline">{{ t("settings.savingHeadline") }}</h5>
                <ToggleCell
                  :title="t('settings.fixedExportTitle')"
                  :description="t('settings.fixedExportDesc')"
                  :modelValue="savingSetting.fixedExportEnabled"
                  @update:modelValue="
                    handleSavingSettingChange('fixedExportEnabled', $event)
                  "
                >
                </ToggleCell>
                <QSlideTransition>
                  <!-- q-slide-transitionはheightだけをアニメーションするのでdivで囲う -->
                  <div
                    v-show="savingSetting.fixedExportEnabled"
                    class="transition-container"
                  >
                    <BaseRowCard :title="t('settings.fixedExportDirTitle')">
                      {{ savingSetting.fixedExportDir }}
                      <BaseButton
                        icon="folder_open"
                        :label="t('settings.selectFolder')"
                        @click="selectFixedExportDir()"
                      >
                      </BaseButton>
                    </BaseRowCard>
                  </div>
                </QSlideTransition>

                <FileNameTemplateDialog
                  v-model:dialogOpened="showAudioFilePatternEditDialog"
                  :savedTemplate="audioFileNamePattern"
                  :defaultTemplate="DEFAULT_AUDIO_FILE_NAME_TEMPLATE"
                  :availableTags="[
                    'index',
                    'characterName',
                    'styleName',
                    'text',
                    'date',
                    'projectName',
                  ]"
                  :fileNameBuilder="buildAudioFileNameFromRawData"
                  extension=".wav"
                  @update:template="
                    handleSavingSettingChange('fileNamePattern', $event)
                  "
                />
                <FileNameTemplateDialog
                  v-model:dialogOpened="showSongTrackAudioFilePatternEditDialog"
                  :savedTemplate="songTrackFileNamePattern"
                  :defaultTemplate="DEFAULT_SONG_AUDIO_FILE_NAME_TEMPLATE"
                  :availableTags="[
                    'index',
                    'characterName',
                    'styleName',
                    'trackName',
                    'date',
                    'projectName',
                  ]"
                  :fileNameBuilder="buildSongTrackAudioFileNameFromRawData"
                  extension=".wav"
                  @update:template="
                    handleSavingSettingChange(
                      'songTrackFileNamePattern',
                      $event,
                    )
                  "
                />

                <EditButtonCell
                  :title="t('settings.talkFileNamePatternTitle')"
                  :description="t('settings.fileNamePatternDesc')"
                  :currentValue="audioFileNamePatternWithExt"
                  @buttonClick="showAudioFilePatternEditDialog = true"
                />

                <ToggleCell
                  :title="t('settings.avoidOverwriteTitle')"
                  :description="t('settings.avoidOverwriteDesc')"
                  :modelValue="savingSetting.avoidOverwrite"
                  @update:modelValue="
                    handleSavingSettingChange('avoidOverwrite', $event)
                  "
                />
                <ButtonToggleCell
                  :title="t('settings.fileEncodingTitle')"
                  :description="t('settings.fileEncodingDesc')"
                  :modelValue="savingSetting.fileEncoding"
                  :options="[
                    { label: 'UTF-8', value: 'UTF-8' },
                    { label: 'Shift_JIS', value: 'Shift_JIS' },
                  ]"
                  @update:modelValue="
                    handleSavingSettingChange('fileEncoding', $event as string)
                  "
                />
                <ToggleCell
                  :title="t('settings.exportTextTitle')"
                  :description="t('settings.exportTextDesc')"
                  :modelValue="savingSetting.exportText"
                  @update:modelValue="
                    handleSavingSettingChange('exportText', $event)
                  "
                />
                <ToggleCell
                  :title="t('settings.exportLabTitle')"
                  :description="t('settings.exportLabDesc')"
                  :modelValue="savingSetting.exportLab"
                  @update:modelValue="
                    handleSavingSettingChange('exportLab', $event)
                  "
                />

                <EditButtonCell
                  :title="t('settings.songFileNamePatternTitle')"
                  :description="t('settings.fileNamePatternDesc')"
                  :currentValue="songTrackFileNamePatternWithExt"
                  @buttonClick="showSongTrackAudioFilePatternEditDialog = true"
                />
              </div>
              <!-- Theme Card -->
              <div class="setting-card">
                <h5 class="headline">{{ t("settings.appearanceHeadline") }}</h5>
                <!-- Chọn ngôn ngữ UI. Tên ngôn ngữ luôn viết bằng chính ngôn ngữ đó, không dịch -->
                <ButtonToggleCell
                  :title="t('settings.languageTitle')"
                  :description="t('settings.languageDesc')"
                  :modelValue="language"
                  :options="[
                    { label: '日本語', value: 'ja' },
                    { label: 'Tiếng Việt', value: 'vi' },
                  ]"
                  @update:modelValue="changeLanguage($event as LanguageType)"
                />
                <ButtonToggleCell
                  v-model="currentThemeNameComputed"
                  :title="t('settings.themeTitle')"
                  :description="t('settings.themeDesc')"
                  :options="availableThemeNameComputed"
                />
                <ButtonToggleCell
                  :title="t('settings.fontTitle')"
                  :description="t('settings.fontDesc')"
                  :modelValue="editorFont"
                  :options="[
                    { label: t('settings.fontDefault'), value: 'default' },
                    { label: t('settings.fontOs'), value: 'os' },
                  ]"
                  @update:modelValue="
                    changeEditorFont($event as EditorFontType)
                  "
                />
                <ToggleCell
                  :title="t('settings.lineNumberTitle')"
                  :description="t('settings.lineNumberDesc')"
                  :modelValue="showTextLineNumber"
                  @update:modelValue="changeShowTextLineNumber"
                />
                <ToggleCell
                  :title="t('settings.audioLengthTitle')"
                  :description="t('settings.audioLengthDesc')"
                  :modelValue="showAudioLength"
                  @update:modelValue="changeShowAudioLength"
                />
                <ToggleCell
                  :title="t('settings.addAudioItemButtonTitle')"
                  :description="t('settings.addAudioItemButtonDesc')"
                  :modelValue="showAddAudioItemButton"
                  @update:modelValue="changeShowAddAudioItemButton"
                />
              </div>

              <!-- Advanced Card -->
              <div class="setting-card">
                <h5 class="headline">{{ t("settings.advancedHeadline") }}</h5>
                <ButtonToggleCell
                  :title="t('settings.streamingTitle')"
                  :description="t('settings.streamingDesc')"
                  :modelValue="streamingMode"
                  :options="[
                    {
                      label: t('settings.streamingLowLatency'),
                      value: 'LOW_LATENCY',
                    },
                    {
                      label: t('settings.streamingBalanced'),
                      value: 'BALANCED',
                    },
                    { label: t('settings.streamingStable'), value: 'STABLE' },
                  ]"
                  @update:modelValue="
                    changeStreamingMode(
                      $event as RootMiscSettingType['streamingMode'],
                    )
                  "
                />
                <ToggleCell
                  :title="t('settings.multiEngineTitle')"
                  :description="t('settings.multiEngineDesc')"
                  :modelValue="enableMultiEngine"
                  @update:modelValue="setEnableMultiEngine"
                />
                <ToggleCell
                  :title="t('settings.stereoTitle')"
                  :description="t('settings.stereoDesc')"
                  :modelValue="savingSetting.outputStereo"
                  @update:modelValue="
                    handleSavingSettingChange('outputStereo', $event)
                  "
                />
                <BaseTooltip
                  :label="t('settings.unsupportedFeature')"
                  :disabled="canSetAudioOutputDevice"
                >
                  <SelectCell
                    v-model="currentAudioOutputDeviceComputed"
                    :title="t('settings.audioOutputDeviceTitle')"
                    :description="t('settings.audioOutputDeviceDesc')"
                    :disable="!canSetAudioOutputDevice"
                    :options="
                      availableAudioOutputDevices
                        ? availableAudioOutputDevices.map((option) => {
                            return { value: option.key, label: option.label };
                          })
                        : []
                    "
                  >
                  </SelectCell>
                </BaseTooltip>
                <BaseTooltip
                  :label="enableKatakanaEnglish.tooltip.value"
                  :disabled="
                    enableKatakanaEnglish.availableEngines.value === 'all'
                  "
                >
                  <ToggleCell
                    v-model="enableKatakanaEnglish.enabled.value"
                    :title="t('settings.katakanaEnglishTitle')"
                    :description="t('settings.katakanaEnglishDesc')"
                  />
                </BaseTooltip>
                <ButtonToggleCell
                  v-model="defaultLyricModeComputed"
                  :title="t('settings.defaultLyricTitle')"
                  :description="t('settings.defaultLyricDesc')"
                  :options="[
                    {
                      label: t('settings.defaultLyricDoremi'),
                      value: 'doremi',
                    },
                    { label: t('settings.defaultLyricLa'), value: 'la' },
                  ]"
                />
                <BaseRowCard
                  :title="t('settings.undoableTrackTitle')"
                  :description="t('settings.undoableTrackDesc')"
                >
                  <div class="checkbox-list">
                    <BaseCheckbox
                      v-for="(value, key) in undoableTrackOperations"
                      :key
                      :checked="value"
                      :label="
                        t(
                          undoableTrackOperationsLabels[
                            key as keyof typeof undoableTrackOperationsLabels
                          ],
                        )
                      "
                      @update:checked="
                        (newValue) =>
                          (undoableTrackOperations = {
                            ...undoableTrackOperations,
                            [key]: newValue,
                          })
                      "
                    />
                  </div>
                </BaseRowCard>
              </div>

              <!-- Experimental Card -->
              <div class="setting-card">
                <h5 class="headline">
                  {{ t("settings.experimentalHeadline") }}
                </h5>
                <!-- 今後実験的機能を追加する場合はここに追加 -->
                <ToggleCell
                  :title="t('settings.interrogativeUpspeakTitle')"
                  :description="t('settings.interrogativeUpspeakDesc')"
                  :modelValue="experimentalSetting.enableInterrogativeUpspeak"
                  @update:modelValue="
                    changeExperimentalSetting(
                      'enableInterrogativeUpspeak',
                      $event,
                    )
                  "
                />
                <ToggleCell
                  :title="t('settings.morphingTitle')"
                  :description="t('settings.morphingDesc')"
                  :modelValue="experimentalSetting.enableMorphing"
                  @update:modelValue="
                    changeExperimentalSetting('enableMorphing', $event)
                  "
                />
                <ToggleCell
                  v-if="!isProduction"
                  :title="t('settings.keepTuningTitle')"
                  :description="t('settings.keepTuningDesc')"
                  :modelValue="experimentalSetting.shouldKeepTuningOnTextChange"
                  @update:modelValue="
                    changeExperimentalSetting(
                      'shouldKeepTuningOnTextChange',
                      $event,
                    )
                  "
                />
                <ToggleCell
                  :title="t('settings.songParameterPanelTitle')"
                  :description="t('settings.songParameterPanelDesc')"
                  :modelValue="experimentalSetting.showSongParameterPanel"
                  @update:modelValue="
                    changeExperimentalSetting('showSongParameterPanel', $event)
                  "
                />
              </div>
              <div class="setting-card">
                <h5 class="headline">{{ t("settings.telemetryHeadline") }}</h5>
                <ToggleCell
                  :title="t('settings.telemetryTitle')"
                  :description="t('settings.telemetryDesc')"
                  :modelValue="acceptRetrieveTelemetryComputed"
                  @update:modelValue="acceptRetrieveTelemetryComputed = $event"
                />
              </div>
            </BaseScrollArea>
          </div>
        </QPage>
      </QPageContainer>
    </QLayout>
  </QDialog>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from "vue";
import SelectCell from "./SelectCell.vue";
import EditButtonCell from "./EditButtonCell.vue";
import ButtonToggleCell from "./ButtonToggleCell.vue";
import ToggleCell from "./ToggleCell.vue";
import FileNameTemplateDialog from "./FileNameTemplateDialog.vue";
import BaseRowCard from "@/components/Base/BaseRowCard.vue";
import BaseButton from "@/components/Base/BaseButton.vue";
import BaseScrollArea from "@/components/Base/BaseScrollArea.vue";
import BaseSelect from "@/components/Base/BaseSelect.vue";
import BaseSelectItem from "@/components/Base/BaseSelectItem.vue";
import BaseCheckbox from "@/components/Base/BaseCheckbox.vue";
import BaseTooltip from "@/components/Base/BaseTooltip.vue";
import { useStore } from "@/store";
import { t, type MessageKey } from "@/i18n";
import {
  DEFAULT_AUDIO_FILE_NAME_TEMPLATE,
  DEFAULT_SONG_AUDIO_FILE_NAME_TEMPLATE,
  buildAudioFileNameFromRawData,
  buildSongTrackAudioFileNameFromRawData,
} from "@/store/utility";
import type {
  SavingSetting,
  EngineSettingType,
  ExperimentalSettingType,
  ActivePointScrollMode,
  RootMiscSettingType,
  EngineId,
  EditorFontType,
  LanguageType,
} from "@/type/preload";
import { createLogger } from "@/helpers/log";
import { useRootMiscSetting } from "@/composables/useRootMiscSetting";
import { isProduction } from "@/helpers/platform";
import { ExhaustiveError } from "@/type/utility";

type SamplingRateOption = EngineSettingType["outputSamplingRate"];

const dialogOpened = defineModel<boolean>("dialogOpened");

const store = useStore();
const { warn } = createLogger("SettingDialog");

const engineIds = computed(() => store.state.engineIds);
const engineInfos = computed(() => store.state.engineInfos);
const engineManifests = computed(() => store.state.engineManifests);
const inheritAudioInfoMode = computed(() => store.state.inheritAudioInfo);
const activePointScrollMode = computed({
  get: () => store.state.activePointScrollMode,
  set: (activePointScrollMode: ActivePointScrollMode) => {
    void store.actions.SET_ACTIVE_POINT_SCROLL_MODE({
      activePointScrollMode,
    });
  },
});
const experimentalSetting = computed(() => store.state.experimentalSetting);

const handleSavingSettingChange = (
  key: keyof SavingSetting,
  data: string | boolean | number,
) => {
  void store.actions.SET_SAVING_SETTING({
    data: { ...savingSetting.value, [key]: data },
  });
};

// エンジン：エンジンモード
const selectedEngineUseGpu = computed({
  get: () => {
    return store.state.engineSettings[selectedEngineId.value].useGpu;
  },
  set: (mode: boolean) => {
    void changeUseGpu(mode);
  },
});

// エンジン：音声のサンプリングレート
const samplingRateOptions: SamplingRateOption[] = [
  "engineDefault",
  24000,
  44100,
  48000,
  88200,
  96000,
];
const renderSamplingRateLabel = (value: SamplingRateOption): string => {
  if (value === "engineDefault") {
    return t("settings.samplingRateDefault");
  } else {
    return `${value / 1000} kHz`;
  }
};
const outputSamplingRate = computed({
  get: () => {
    return store.state.engineSettings[selectedEngineId.value]
      .outputSamplingRate;
  },
  set: async (outputSamplingRate: SamplingRateOption) => {
    if (outputSamplingRate !== "engineDefault") {
      const result = await store.actions.SHOW_CONFIRM_DIALOG({
        title: t("settings.samplingRateConfirmTitle"),
        message: t("settings.samplingRateConfirmMessage"),
        actionName: t("settings.change"),
      });
      if (result !== "OK") {
        return;
      }
    }

    void store.actions.SET_ENGINE_SETTING({
      engineId: selectedEngineId.value,
      engineSetting: {
        ...store.state.engineSettings[selectedEngineId.value],
        outputSamplingRate,
      },
    });
  },
});

// 非表示にしたヒントの再表示
const hasResetConfirmedTips = ref(false);
const isDefaultConfirmedTips = computed(() => {
  const confirmedTips = store.state.confirmedTips;
  // すべて false (= 初期値) かどうか確認
  return Object.values(confirmedTips).every((v) => !v);
});

// ソング：元に戻すトラック操作
// Lưu key bản dịch (không lưu chữ) để khi đổi ngôn ngữ thì nhãn tự đổi theo
const undoableTrackOperationsLabels = {
  soloAndMute: "settings.undoableSoloAndMute",
  panAndGain: "settings.undoablePanAndGain",
} as const satisfies Record<string, MessageKey>;
const undoableTrackOperations = computed({
  get: () => store.state.undoableTrackOperations,
  set: (undoableTrackOperations) => {
    void store.actions.SET_ROOT_MISC_SETTING({
      key: "undoableTrackOperations",
      value: undoableTrackOperations,
    });
  },
});

// 外観
const currentThemeNameComputed = computed({
  get: () => store.state.currentTheme,
  set: (currentTheme: string) => {
    void store.actions.SET_CURRENT_THEME_SETTING({ currentTheme });
  },
});

const availableThemeNameComputed = computed(() => {
  return [...store.state.availableThemes]
    .sort((a, b) => a.order - b.order)
    .map((theme) => {
      return { label: theme.displayName, value: theme.name };
    });
});

const [editorFont, changeEditorFont] = useRootMiscSetting(store, "editorFont");
const [language, changeLanguage] = useRootMiscSetting(store, "language");

const [streamingMode, changeStreamingMode] = useRootMiscSetting(
  store,
  "streamingMode",
);

const [enableMultiEngine, setEnableMultiEngine] = useRootMiscSetting(
  store,
  "enableMultiEngine",
);

const [showTextLineNumber, changeShowTextLineNumber] = useRootMiscSetting(
  store,
  "showTextLineNumber",
);

const [showAudioLength, changeShowAudioLength] = useRootMiscSetting(
  store,
  "showAudioLength",
);

const [_enableKatakanaEnglish, setEnableKatakanaEnglish] = useRootMiscSetting(
  store,
  "enableKatakanaEnglish",
);
const enableKatakanaEnglish = {
  enabled: computed({
    get: () => _enableKatakanaEnglish.value,
    set: (enableKatakanaEnglish: boolean) => {
      setEnableKatakanaEnglish(enableKatakanaEnglish);
    },
  }),
  availableEngines: computed(() => {
    const supportedEngines = engineIds.value.filter(
      (engineId) =>
        engineManifests.value[engineId].supportedFeatures.applyKatakanaEnglish,
    );
    if (supportedEngines.length === 0) {
      return "none";
    }
    if (supportedEngines.length === store.state.engineIds.length) {
      return "all";
    }

    return "some";
  }),
  tooltip: computed(() => {
    switch (enableKatakanaEnglish.availableEngines.value) {
      case "none":
        return t("settings.katakanaEnglishNone");
      case "some":
        return t("settings.katakanaEnglishSome");
      case "all":
        // この場合はツールチップを表示しない
        return "";
      default:
        throw new ExhaustiveError(enableKatakanaEnglish.availableEngines.value);
    }
  }),
};

const [showAddAudioItemButton, changeShowAddAudioItemButton] =
  useRootMiscSetting(store, "showAddAudioItemButton");

const [enableMemoNotation, changeEnableMemoNotation] = useRootMiscSetting(
  store,
  "enableMemoNotation",
);

const [enableRubyNotation, changeEnableRubyNotation] = useRootMiscSetting(
  store,
  "enableRubyNotation",
);

const [enablePreset, _changeEnablePreset] = useRootMiscSetting(
  store,
  "enablePreset",
);

const [
  shouldApplyDefaultPresetOnVoiceChanged,
  changeShouldApplyDefaultPresetOnVoiceChanged,
] = useRootMiscSetting(store, "shouldApplyDefaultPresetOnVoiceChanged");

const [defaultLyricMode, setDefaultLyricMode] = useRootMiscSetting(
  store,
  "defaultLyricMode",
);

const defaultLyricModeComputed = computed({
  get: () => defaultLyricMode.value,
  set: (value: "doremi" | "la") => {
    setDefaultLyricMode(value);
  },
});

const canSetAudioOutputDevice = computed(() => {
  return !!HTMLAudioElement.prototype.setSinkId;
});
const currentAudioOutputDeviceComputed = computed<string | undefined>({
  get: () => {
    // 再生デバイスが見つからなかったらデフォルト値に戻す
    // FIXME: watchなどにしてgetter内で操作しないようにする
    const device = availableAudioOutputDevices.value?.find(
      (device) => device.key === store.state.savingSetting.audioOutputDevice,
    );
    if (device) {
      return device.key;
    } else if (store.state.savingSetting.audioOutputDevice !== "default") {
      handleSavingSettingChange("audioOutputDevice", "default");
    }
    return undefined;
  },
  set: (device) => {
    if (device) {
      handleSavingSettingChange("audioOutputDevice", device);
    }
  },
});

const availableAudioOutputDevices = ref<{ key: string; label: string }[]>();
const updateAudioOutputDevices = async () => {
  const devices = await navigator.mediaDevices.enumerateDevices();
  availableAudioOutputDevices.value = devices
    .filter((device) => device.kind === "audiooutput")
    .map((device) => {
      return { label: device.label, key: device.deviceId };
    });
};
if (navigator.mediaDevices) {
  navigator.mediaDevices.addEventListener(
    "devicechange",
    updateAudioOutputDevices,
  );
  void updateAudioOutputDevices();
} else {
  warn("navigator.mediaDevices is not available.");
}

const acceptRetrieveTelemetryComputed = computed({
  get: () => store.state.acceptRetrieveTelemetry == "Accepted",
  set: (acceptRetrieveTelemetry: boolean) => {
    void store.actions.SET_ACCEPT_RETRIEVE_TELEMETRY({
      acceptRetrieveTelemetry: acceptRetrieveTelemetry ? "Accepted" : "Refused",
    });

    if (acceptRetrieveTelemetry) {
      return;
    }

    void store.actions.SHOW_ALERT_DIALOG({
      title: t("settings.telemetryDisableTitle"),
      message: t("settings.telemetryDisableMessage"),
      ok: "OK",
    });
  },
});

const changeUseGpu = async (useGpu: boolean) => {
  await store.actions.CHANGE_USE_GPU({
    useGpu,
    engineId: selectedEngineId.value,
  });
};

const changeinheritAudioInfo = async (inheritAudioInfo: boolean) => {
  if (store.state.inheritAudioInfo === inheritAudioInfo) return;
  void store.actions.SET_INHERIT_AUDIOINFO({ inheritAudioInfo });
};

const changeEnablePreset = (value: boolean) => {
  if (value) {
    // プリセット機能をONにしたときは「デフォルトプリセットを自動で適用」もONにする
    _changeEnablePreset(true);
    changeShouldApplyDefaultPresetOnVoiceChanged(true);
  } else {
    _changeEnablePreset(false);
    changeShouldApplyDefaultPresetOnVoiceChanged(false);
  }
};

const changeExperimentalSetting = async (
  key: keyof ExperimentalSettingType,
  data: boolean,
) => {
  void store.actions.SET_EXPERIMENTAL_SETTING({
    experimentalSetting: { ...experimentalSetting.value, [key]: data },
  });
};

const savingSetting = computed(() => store.state.savingSetting);

const engineUseGpuOptions = [
  { label: "CPU", value: "CPU" },
  { label: "GPU", value: "GPU" },
];

const audioFileNamePattern = computed(
  () => store.state.savingSetting.fileNamePattern,
);
const songTrackFileNamePattern = computed(
  () => store.state.savingSetting.songTrackFileNamePattern,
);
const audioFileNamePatternWithExt = computed(() =>
  audioFileNamePattern.value ? audioFileNamePattern.value + ".wav" : "",
);
const songTrackFileNamePatternWithExt = computed(() =>
  songTrackFileNamePattern.value ? songTrackFileNamePattern.value + ".wav" : "",
);

const gpuSwitchEnabled = (engineId: EngineId) => {
  // CPU版でもGPUモードからCPUモードに変更できるようにする
  return (
    store.getters.ENGINE_CAN_USE_GPU(engineId) || selectedEngineUseGpu.value
  );
};

const openFileExplore = () => {
  return window.backend.showSaveDirectoryDialog({
    title: t("settings.selectExportFolderDialog"),
  });
};

const selectFixedExportDir = async () => {
  const path = await openFileExplore();
  if (path != undefined) {
    handleSavingSettingChange("fixedExportDir", path);
  }
};

// 書き出し先を固定を有効にしたときに書き出し先が未選択の場合は自動的にダイアログを表示する
watchEffect(async () => {
  if (
    savingSetting.value.fixedExportEnabled &&
    savingSetting.value.fixedExportDir === ""
  ) {
    const path = await openFileExplore();
    if (path != undefined) {
      handleSavingSettingChange("fixedExportDir", path);
    } else {
      // キャンセルした場合書き出し先の固定を無効化する
      handleSavingSettingChange("fixedExportEnabled", false);
    }
  }
});

const [splitTextWhenPaste, changeSplitTextWhenPaste] = useRootMiscSetting(
  store,
  "splitTextWhenPaste",
);

const showAudioFilePatternEditDialog = ref(false);
const showSongTrackAudioFilePatternEditDialog = ref(false);

const selectedEngineIdRaw = ref<EngineId | undefined>(undefined);
const selectedEngineId = computed({
  get: () => {
    return selectedEngineIdRaw.value || engineIds.value[0];
  },
  set: (engineId: EngineId) => {
    selectedEngineIdRaw.value = engineId;
  },
});
const renderEngineNameLabel = (engineId: EngineId) => {
  return engineInfos.value[engineId].name;
};
</script>

<style scoped lang="scss">
@use "@/styles/visually-hidden" as visually-hidden;
@use "@/styles/colors" as colors;
@use "@/styles/v2/colors" as colors-v2;
@use "@/styles/v2/variables" as vars;
@use "@/styles/v2/mixin" as mixin;

.container {
  position: absolute;
  left: 0;
  right: 0;
  height: 100%;
  background-color: colors-v2.$background;
}

.headline {
  @include mixin.headline-2;
}

// NOTE: なぜか:globalしないと効かない
:global(.setting-dialog) {
  z-index: vars.$z-index-fullscreen-dialog !important;
}

.setting-card {
  margin: auto;
  max-width: 960px;
  padding: vars.$padding-2;
  display: flex;
  flex-direction: column;
  gap: vars.$gap-1;
}

.setting-dialog .q-layout-container :deep(.absolute-full) {
  right: 0 !important;
  .scroll {
    left: unset !important;
    right: unset !important;
    width: unset !important;
    max-height: unset;
  }
}

.transition-container {
  display: flex;
  flex-direction: column;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: vars.$gap-1;
}

.checkbox-list {
  display: flex;
  gap: vars.$gap-2;
}
</style>
