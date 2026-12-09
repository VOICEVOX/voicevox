/**
 * Thiết lập đa ngôn ngữ (i18n) cho UI.
 *
 * - Bản dịch đặt trong `locales/`, mỗi ngôn ngữ một file.
 * - `ja.ts` là file gốc định nghĩa các key. Ngôn ngữ khác phải khớp kiểu MessageSchema
 *   → bản dịch thiếu key sẽ bị `pnpm typecheck` báo lỗi.
 * - Cách dùng: `import { t } from "@/i18n";` rồi gọi `t("menu.file")`
 *   (dùng được cả trong <script setup>, template và file .ts).
 *   Hàm `t` chỉ nhận key có trong `ja.ts` → gõ sai key cũng bị typecheck báo lỗi.
 * - Dùng chế độ Composition API nên `i18n.global.locale` là một ref:
 *   gọi `t()` trong template/computed thì khi đổi ngôn ngữ sẽ tự cập nhật.
 */
import { createI18n } from "vue-i18n";
import { ja, type MessageSchema } from "./locales/ja";
import { vi } from "./locales/vi";
import type { LanguageType } from "@/type/preload";

export const i18n = createI18n<[MessageSchema], LanguageType, false>({
  legacy: false, // chế độ Composition API
  locale: "ja",
  fallbackLocale: "ja", // key chưa có bản dịch thì hiển thị tiếng Nhật
  messages: { ja, vi },
});

/** Tất cả key dạng "nhóm.tên", ví dụ "menu.file" */
type DotKeys<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${DotKeys<T[K]>}`;
}[keyof T & string];
export type MessageKey = DotKeys<MessageSchema>;

/**
 * Hàm dịch có kiểm tra key.
 * `named` dùng cho chuỗi có tham số, ví dụ "Xin chào {name}" → t("key", { name: "A" })
 */
export function t(
  key: MessageKey,
  named?: Record<string, string | number>,
): string {
  return named == undefined ? i18n.global.t(key) : i18n.global.t(key, named);
}

/** Đổi ngôn ngữ hiển thị */
export function setLanguage(language: LanguageType) {
  i18n.global.locale.value = language;
  document.documentElement.lang = language;
}
