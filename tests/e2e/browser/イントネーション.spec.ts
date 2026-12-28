import { test, expect } from "@playwright/test";

import { gotoHome, navigateToMain } from "../navigators";
import { locateQSplitterHandle, undo } from "./utils";
import { ensureNotNullish } from "@/type/utility";

test.beforeEach(gotoHome);

test("イントネーション調整欄を縦に広げられる", async ({ page }) => {
  await navigateToMain(page);

  const separatorHandle = locateQSplitterHandle(
    page.getByTestId("audio-detail-pane-splitter"),
  );
  const detailPane = page.getByTestId("audio-detail");

  await test.step("イントネーション調整欄を表示する", async () => {
    const input = page.getByRole("textbox", { name: "1行目" });
    await input.fill("こんにちは");
    await input.press("Enter");
    await page.getByText("ｲﾝﾄﾈｰｼｮﾝ", { exact: true }).click();
    await expect(detailPane.locator(".pitch-cell").first()).toBeVisible();
  });

  const initialHeight = await test.step("調整欄の高さを取得する", async () => {
    const box = ensureNotNullish(await detailPane.boundingBox());
    return box.height;
  });

  await test.step("境界を上へドラッグすると調整欄が広がる", async () => {
    const box = ensureNotNullish(await separatorHandle.boundingBox());

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y - 100, { steps: 10 });
    await page.mouse.up();

    const resizedBox = ensureNotNullish(await detailPane.boundingBox());
    expect(resizedBox.height).toBeGreaterThan(initialHeight);
  });
});

test("キーを押している間はイントネーションの値が表示される", async ({
  page,
}) => {
  await navigateToMain(page);

  const pitchCell = page.locator(".pitch-cell").first();
  const valueLabel = pitchCell.locator(".value-label");

  await test.step("イントネーション調整欄を表示する", async () => {
    const input = page.getByRole("textbox", { name: "1行目" });
    await input.fill("こんにちは");
    await input.press("Enter");
    await page.getByText("ｲﾝﾄﾈｰｼｮﾝ", { exact: true }).click();
    await expect(pitchCell).toBeVisible();
    await expect(valueLabel).toBeHidden();
  });

  await test.step("キーを押している間だけ、変更後の値が表示される", async () => {
    await pitchCell.getByRole("slider").focus();
    await page.keyboard.down("End");
    await expect(valueLabel).toHaveText("6.50");
    await page.keyboard.up("End");
    await expect(valueLabel).toBeHidden();
  });

  await test.step("元に戻した後は、元に戻した値からキー操作が始まる", async () => {
    await pitchCell.getByRole("slider").press("Home");
    await pitchCell.getByRole("slider").press("End");
    await undo(page);
    // メニューが完全に閉じるときにフォーカスが移るため、それを待つ
    await expect(page.locator('[id^="q-portal--menu"]')).toHaveCount(0);
    await pitchCell.getByRole("slider").focus();
    await page.keyboard.down("ArrowUp");
    await expect(valueLabel).toHaveText("3.01");
    await page.keyboard.up("ArrowUp");
  });
});
