<template>
  <section class="engine-card">
    <div class="engine-card-head">
      <div class="engine-name">{{ engineState.embeddedInfo.engineName }}</div>
      <div class="engine-status">
        <span
          v-if="engineState.currentInfo.status === 'installed'"
          class="status-pill"
        >
          バージョン {{ engineState.currentInfo.installedVersion }}
        </span>
        <span class="status-pill">
          {{
            engineState.currentInfo.status === "notInstalled"
              ? "未インストール"
              : "インストール済み"
          }}
        </span>
      </div>
    </div>
    <div v-if="engineState.installState.type === 'idle'" class="engine-meta">
      {{ engineMetaMessage }}
    </div>
    <div v-else class="engine-progress">
      <div class="engine-progress-label">
        {{
          engineState.installState.type === "download"
            ? "ダウンロード"
            : "インストール"
        }}
      </div>
      <div class="engine-progress-bar">
        <div
          class="engine-progress-fill"
          :style="{ width: `${engineState.installState.progress}%` }"
        ></div>
      </div>
      <div class="engine-progress-value">
        {{ Math.floor(engineState.installState.progress) }}%
      </div>
    </div>
    <div class="engine-install-section">
      <QRadio
        v-model="selectedInstallType"
        :disable="isBusy"
        class="engine-install-type-radio"
        val="downloadAndInstall"
        label="ダウンロードしてインストールする"
      />
      <template v-if="selectedInstallType === 'downloadAndInstall'">
        インターネットからエンジンをダウンロードしてインストールします。
        安定したインターネット接続環境での利用を推奨します。

        <template v-if="latestInfo.type === 'fetched'">
          <EngineRuntimeTargetSelect
            :engineId="props.engineId"
            :availableRuntimeTargets="latestInfo.info.availableRuntimeTargets"
            :modelValue="latestInfo.selectedRuntimeTarget"
            :disabled="isBusy"
            @update:modelValue="
              store.setSelectedRuntimeTarget(props.engineId, $event)
            "
          />
          <div class="engine-actions">
            <BaseButton
              v-bind="downloadButton"
              :disabled="disableInstallButton"
              @click="handleInstall"
            />
          </div>
        </template>
        <div
          v-else-if="latestInfo.type === 'fetchError'"
          class="engine-actions"
        >
          <div class="engine-fetch-error">最新情報の取得に失敗しました。</div>
          <div class="engine-action-buttons">
            <BaseButton
              label="エラー詳細"
              variant="default"
              @click="showErrorDetailDialog(latestInfo.error)"
            />
            <BaseButton
              label="再試行"
              variant="default"
              @click="store.fetchEngineLatestInfo(props.engineId)"
            />
          </div>
        </div>
      </template>
    </div>
    <div class="engine-install-section">
      <QRadio
        v-model="selectedInstallType"
        :disable="isBusy"
        class="engine-install-type-radio"
        val="installFromVvpp"
        label="ファイルからインストールする"
      />
      <template v-if="selectedInstallType === 'installFromVvpp'">
        このPCにあるVVPPファイルからエンジンをインストールします。
        <div class="engine-actions">
          <BaseButton
            label="VVPPファイルからインストール"
            variant="primary"
            :disabled="disableInstallButton"
            @click="handleInstall"
          /></div
      ></template>
    </div>
  </section>
</template>

<script setup lang="ts">
import semver from "semver";
import { computed, ref, watch } from "vue";
import { QRadio } from "quasar";
import { useStore } from "../store";
import EngineRuntimeTargetSelect from "./EngineRuntimeTargetSelect.vue";
import BaseButton from "@/components/Base/BaseButton.vue";
import { sizeToHumanReadable } from "@/helpers/sizeHelper";
import { assertNonNullable, UnreachableError } from "@/type/utility";
import type { EngineId } from "@/type/preload";
import { showErrorDialog } from "@/components/Dialog/Dialog";

const props = defineProps<{
  engineId: EngineId;
}>();

const store = useStore();

const engineState = computed(() => store.getEngineState(props.engineId));

const selectedInstallType = ref<"downloadAndInstall" | "installFromVvpp">(
  "downloadAndInstall",
);

const latestInfo = computed(() => engineState.value.latestInfo);

// 誤って再インストールしないよう、成功後は選択を変えるまでボタンを無効にする。
const hasJustCompletedInstallation = ref(false);

watch(
  [
    selectedInstallType,
    () =>
      latestInfo.value.type === "fetched"
        ? latestInfo.value.selectedRuntimeTarget
        : undefined,
  ],
  ([installType, target], [previousInstallType, previousTarget]) => {
    if (
      installType !== previousInstallType ||
      (previousTarget != undefined && target !== previousTarget)
    ) {
      hasJustCompletedInstallation.value = false;
    }
  },
);

const isBusy = computed(
  () =>
    store.automaticInstall.value ||
    engineState.value.installState.type !== "idle",
);

const disableInstallButton = computed(
  () => isBusy.value || hasJustCompletedInstallation.value,
);

const installationAction = computed(() => {
  const latest = latestInfo.value;
  if (latest.type !== "fetched") return latest;

  const selected = latest.info.availableRuntimeTargets.find(
    (info) => info.target === latest.selectedRuntimeTarget,
  );
  assertNonNullable(selected);
  const { packageInfo } = selected;
  const { currentInfo } = engineState.value;
  if (currentInfo.status === "notInstalled") {
    return { type: "install", packageInfo } as const;
  }
  const { installedVersion } = currentInfo;
  const comparison = semver.compare(installedVersion, packageInfo.version);
  if (comparison < 0) {
    return { type: "update", packageInfo } as const;
  }
  if (comparison > 0) {
    return { type: "downgrade", packageInfo, installedVersion } as const;
  }
  return { type: "reinstall", packageInfo } as const;
});

const engineMetaMessage = computed(() => {
  const action = installationAction.value;
  if (action.type === "loading") return "最新情報を取得中...";
  if (action.type === "fetchError") {
    const { currentInfo } = engineState.value;
    return currentInfo.status === "notInstalled"
      ? "このエンジンは未インストールです。"
      : `バージョン ${currentInfo.installedVersion} がインストール済みです。`;
  }
  const latestVersion = action.packageInfo.version;
  switch (action.type) {
    case "install":
      return `最新バージョン ${latestVersion} をインストールしてください。`;
    case "update":
      return `最新バージョン ${latestVersion} にアップデートできます。`;
    case "downgrade":
      return `最新バージョン ${latestVersion} よりも新しいバージョン ${action.installedVersion} がインストールされています。`;
    case "reinstall":
      return `最新バージョン ${latestVersion} がインストール済みです。`;
  }
});

const downloadButton = computed(() => {
  const action = installationAction.value;
  if (action.type === "loading" || action.type === "fetchError") {
    throw new UnreachableError();
  }
  const size = sizeToHumanReadable(
    action.packageInfo.files.reduce((sum, file) => sum + file.size, 0),
  );
  switch (action.type) {
    case "install":
      return { label: `インストール（${size}）`, variant: "primary" } as const;
    case "update":
      return { label: `アップデート（${size}）`, variant: "primary" } as const;
    case "downgrade":
      return {
        label: `ダウングレード（${size}）`,
        variant: "default",
      } as const;
    case "reinstall":
      return {
        label: hasJustCompletedInstallation.value
          ? "インストール済み"
          : `再インストール（${size}）`,
        variant: "default",
      } as const;
  }
});

function showErrorDetailDialog(error: unknown) {
  void showErrorDialog("最新情報の取得に失敗しました", error);
}

const handleInstall = async () => {
  const result =
    selectedInstallType.value === "downloadAndInstall"
      ? await store.downloadAndInstallEngine(props.engineId)
      : await store.installEngineFromLocalVvpp(props.engineId);
  hasJustCompletedInstallation.value = result === "succeeded";
};
</script>

<style scoped lang="scss">
@use "@/styles/v2/colors" as colors;
@use "@/styles/v2/mixin" as mixin;
@use "@/styles/v2/variables" as vars;
@use "@/styles/colors" as colors_v1;

.engine-card {
  display: flex;
  flex-direction: column;
  gap: vars.$gap-1;
  padding: vars.$padding-2;
  border-radius: vars.$radius-2;
  border: 1px solid colors.$border;
  background-color: colors.$surface;
}

.engine-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: vars.$gap-1;
}

.engine-name {
  @include mixin.headline-3;
}

.engine-status {
  display: flex;
  gap: vars.$gap-1;
}

.status-pill {
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
  border: 1px solid colors.$border;
  background-color: colors.$control;
  color: colors.$display-sub;
}

.engine-meta {
  color: colors.$display;
}

.engine-progress {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: vars.$gap-1;
  color: colors.$display;
}

.engine-progress-bar {
  position: relative;
  height: 0.5em;
  border-radius: 999px;
  background-color: colors_v1.$surface;
  overflow: hidden;
}

.engine-progress-fill {
  position: absolute;
  inset: 0;
  background-color: colors.$primary;
  transition: width 180ms ease;
}

.engine-progress-value {
  font-weight: 600;
}

.engine-progress-label {
  font-size: 0.75rem;
  color: colors.$display-sub;
}

.engine-install-section {
  display: flex;
  flex-direction: column;
  gap: vars.$gap-1;
  padding: vars.$padding-2;
  border-radius: vars.$radius-1;
  border: 1px solid colors.$border;
  background-color: colors.$control;
}

.engine-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: vars.$gap-1;
  flex-wrap: wrap;
}

.engine-action-buttons {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: vars.$gap-1;
}

.engine-install-type-radio {
  font-weight: bold;
}

.engine-fetch-error {
  font-size: 0.75rem;
  color: colors.$display-warning;
}
</style>
