<!-- 現在の値+編集ボタンの設定項目 -->

<template>
  <BaseRowCard :title :description>
    {{ props.currentValue }}
    <BaseButton
      :label="t('settings.edit')"
      icon="edit"
      @click="emit('buttonClick')"
    />
  </BaseRowCard>
</template>

<script setup lang="ts">
import BaseRowCard from "@/components/Base/BaseRowCard.vue";
import BaseButton from "@/components/Base/BaseButton.vue";
import { t } from "@/i18n";

const props = defineProps<{
  title: string;
  description: string;
  currentValue: string;
  disable?: boolean;
}>();

const emit = defineEmits<{
  buttonClick: [];
}>();
</script>
