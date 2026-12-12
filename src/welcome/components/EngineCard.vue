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

        <template v-if="fetchedDownloadState != undefined">
          <EngineRuntimeTargetSelect
            :engineId="props.engineId"
            :availableRuntimeTargets="
              fetchedDownloadState.availableRuntimeTargets
            "
            :modelValue="fetchedDownloadState.selectedRuntimeTarget"
            :disabled="isBusy"
            @update:modelValue="handleRuntimeTargetChange"
          />
          <div class="engine-actions">
            <BaseButton
              :label="fetchedDownloadState.installationButton.label"
              :disabled="disableInstallButton"
              :variant="fetchedDownloadState.installationButton.variant"
              @click="handleDownloadAndInstallEngine"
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
            @click="handleInstallFromVvpp"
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
import type {
  PackageInfo,
  RuntimeTarget,
} from "@/domain/defaultEngine/latestDefaultEngine";
import { sizeToHumanReadable } from "@/helpers/sizeHelper";
import { assertNonNullable } from "@/type/utility";
import type { EngineId } from "@/type/preload";
import type { EnginePackageCurrentInfo } from "@/domain/enginePackage";
import { showErrorDialog } from "@/components/Dialog/Dialog";

type InstallationButton = {
  label: string;
  variant: "primary" | "default";
};

const props = defineProps<{
  engineId: EngineId;
}>();

const store = useStore();

const engineState = computed(() => store.getEngineState(props.engineId));
const latestInfo = computed(() => engineState.value.latestInfo);

const selectedInstallType = ref<"downloadAndInstall" | "installFromVvpp">(
  "downloadAndInstall",
);

/**
 * インストール直後かどうか。
 * インストール直後に再インストールを誤って押さないよう、ボタンを無効にするために使う。
 * インストールが成功してからエンジン選択を変えるまでの間だけtrueになる。
 */
const hasJustCompletedInstallation = ref(false);

const isBusy = computed(() => engineState.value.installState.type !== "idle");

/**
 * インストールボタンを無効化するかどうか。
 *
 * インストール中やインストール直後はボタンを無効化する。
 */
const disableInstallButton = computed(() => {
  return isBusy.value || hasJustCompletedInstallation.value;
});

const fetchedDownloadState = computed(() => {
  if (latestInfo.value.type !== "fetched") {
    return undefined;
  }
  const { availableRuntimeTargets } = latestInfo.value.info;
  const { selectedRuntimeTarget } = latestInfo.value;
  const selectedRuntimeTargetInfo = availableRuntimeTargets.find(
    (info) => info.target === selectedRuntimeTarget,
  );
  assertNonNullable(selectedRuntimeTargetInfo);

  const display = createInstallationCardDisplay(
    engineState.value.currentInfo,
    selectedRuntimeTargetInfo.packageInfo,
    hasJustCompletedInstallation.value,
  );
  return {
    availableRuntimeTargets,
    selectedRuntimeTarget,
    ...display,
  };
});

const engineMetaMessage = computed(() => {
  if (latestInfo.value.type === "loading") {
    return "最新情報を取得中...";
  }
  if (fetchedDownloadState.value != undefined) {
    return fetchedDownloadState.value.latestInfoMessage;
  }
  if (engineState.value.currentInfo.status === "notInstalled") {
    return "このエンジンは未インストールです。";
  }
  return `バージョン ${engineState.value.currentInfo.installedVersion} がインストール済みです。`;
});

function createInstallationCardDisplay(
  currentInfo: EnginePackageCurrentInfo,
  packageInfo: PackageInfo,
  hasJustCompletedInstallation: boolean,
): { installationButton: InstallationButton; latestInfoMessage: string } {
  const latestVersion = packageInfo.version;
  const humanReadableSize = sizeToHumanReadable(
    packageInfo.files.reduce((acc, file) => acc + file.size, 0),
  );
  if (currentInfo.status === "notInstalled") {
    return {
      installationButton: {
        label: `インストール（${humanReadableSize}）`,
        variant: "primary",
      },
      latestInfoMessage: `最新バージョン ${latestVersion} をインストールしてください。`,
    };
  }
  if (semver.lt(currentInfo.installedVersion, latestVersion)) {
    return {
      installationButton: {
        label: `アップデート（${humanReadableSize}）`,
        variant: "primary",
      },
      latestInfoMessage: `最新バージョン ${latestVersion} にアップデートできます。`,
    };
  }
  if (semver.gt(currentInfo.installedVersion, latestVersion)) {
    return {
      installationButton: {
        label: `ダウングレード（${humanReadableSize}）`,
        variant: "default",
      },
      latestInfoMessage: `最新バージョン ${latestVersion} よりも新しいバージョン ${currentInfo.installedVersion} がインストールされています。`,
    };
  }
  if (hasJustCompletedInstallation) {
    return {
      installationButton: {
        label: "インストール済み",
        variant: "default",
      },
      latestInfoMessage: `最新バージョン ${latestVersion} がインストール済みです。`,
    };
  }
  return {
    installationButton: {
      label: `再インストール（${humanReadableSize}）`,
      variant: "default",
    },
    latestInfoMessage: `最新バージョン ${latestVersion} がインストール済みです。`,
  };
}

function showErrorDetailDialog(error: unknown) {
  void showErrorDialog("最新情報の取得に失敗しました", error);
}

watch(selectedInstallType, () => {
  hasJustCompletedInstallation.value = false;
});

const handleRuntimeTargetChange = (value: RuntimeTarget) => {
  store.setSelectedRuntimeTarget(props.engineId, value);
  hasJustCompletedInstallation.value = false;
};

const handleDownloadAndInstallEngine = async () => {
  const result = await store.downloadAndInstallEngine(props.engineId);
  hasJustCompletedInstallation.value = result === "succeeded";
};

const handleInstallFromVvpp = async () => {
  const result = await store.installEngineFromLocalVvpp(props.engineId);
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
