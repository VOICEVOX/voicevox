import { test, expect, type Page } from "@playwright/test";

import {
  gotoHome,
  navigateToMain,
  navigateToSong,
  toggleSetting,
} from "../../navigators";
import { ensureNotNullish } from "@/type/utility";

test.beforeEach(gotoHome);

async function getCurrentPlayhead(page: Page) {
  const boundingBox = await page
    .getByTestId("sequencer-playhead")
    .boundingBox();
  if (boundingBox == null) throw new Error("再生バーが見つかりません");
  return boundingBox;
}

test("パラメーターパネルを表示して起動したときにC4が上から2/3付近にある", async ({
  page,
}) => {
  await navigateToMain(page);
  await toggleSetting(page, "ソング：パラメーターパネルの表示");
  await page.reload();
  await page.getByRole("button", { name: "ソング", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "ボリューム", exact: true }),
  ).toBeVisible();

  const sequencer = page.getByLabel("シーケンサ");
  const c4 = page.getByTitle("C4", { exact: true });
  await expect
    .poll(async () => {
      const body = ensureNotNullish(await sequencer.boundingBox());
      const key = ensureNotNullish(await c4.boundingBox());
      return (key.y + key.height / 2 - body.y) / body.height;
    })
    .toBeCloseTo(2 / 3, 1);
});

test("再生ボタンを押して再生できる", async ({ page }) => {
  await navigateToSong(page);
  // TODO: ページ内のオーディオを検出するテストを追加する

  const sequencer = page.getByLabel("シーケンサ");

  await sequencer.click({ position: { x: 100, y: 171 } }); // ノートを追加
  const beforePosition = await getCurrentPlayhead(page); // 再生ヘッドの初期位置
  await page.getByText("play_arrow").click(); // 再生ボタンを押す
  await page.waitForTimeout(3000);
  await page.getByText("stop").click(); // 停止ボタンを押す
  const afterPosition = await getCurrentPlayhead(page); // 再生ヘッドの再生後の位置
  expect(afterPosition.x).not.toEqual(beforePosition.x);
  expect(afterPosition.y).toEqual(beforePosition.y);
});

test("ノートを追加・削除できる", async ({ page }) => {
  await navigateToSong(page);

  const sequencer = page.getByLabel("シーケンサ");

  const notes = sequencer.locator(".note");

  await test.step("ノートの追加", async () => {
    await expect(notes).toHaveCount(0);
    await sequencer.click({ position: { x: 100, y: 171 } });
    await expect(notes).toHaveCount(1);
    await sequencer.click({ position: { x: 200, y: 171 } });
    await expect(notes).toHaveCount(2);
  });

  await test.step("ノートの削除", async () => {
    await expect(notes).toHaveCount(2);
    await sequencer.click({ position: { x: 100, y: 171 } });
    await page.keyboard.press("Delete");
    await expect(notes).toHaveCount(1);
    await sequencer.click({ position: { x: 200, y: 171 } });
    await page.keyboard.press("Delete");
    await expect(notes).toHaveCount(0);
  });
});

test("ドラッグで長いノートを追加できる", async ({ page }) => {
  await navigateToSong(page);

  const sequencer = page.getByLabel("シーケンサ");

  await test.step("クリックで短いノートを追加", async () => {
    await sequencer.click({ position: { x: 100, y: 171 } });
  });

  await test.step("ドラッグで長いノートを追加", async () => {
    const startPos = { x: 200, y: 171 };
    const endPos = { x: 400, y: 171 };
    await sequencer.hover({ position: startPos });
    await page.mouse.down();
    await page.mouse.move(endPos.x, endPos.y);
    await page.mouse.up();
  });

  await test.step("ノートが２つ表示されるのを待ち、２つ目のノートが長いことを確認", async () => {
    const notes = sequencer.locator(".note");
    await expect(notes).toHaveCount(2);

    const firstNoteBox = ensureNotNullish(await notes.nth(0).boundingBox());
    const secondNoteBox = ensureNotNullish(await notes.nth(1).boundingBox());
    expect(secondNoteBox.width).toBeGreaterThanOrEqual(firstNoteBox.width * 2);
  });
});

test("シーケンサーにフォーカスがあるときだけノートをキー操作できる", async ({
  page,
}) => {
  await navigateToSong(page);

  const sequencer = page.getByLabel("シーケンサ");
  const notes = sequencer.locator(".note");

  await test.step("ノートを追加するとシーケンサーにフォーカスが移る", async () => {
    await sequencer.click({ position: { x: 100, y: 171 } });
    await expect(notes).toHaveCount(1);
    await expect(notes).toContainClass("selected");
    await expect(sequencer).toBeFocused();
  });

  await test.step("スナップの候補を移動しても音程と選択状態が変わらない", async () => {
    const beforeY = ensureNotNullish(await notes.boundingBox()).y;
    const snap = page.getByLabel("スナップ");
    await snap.click();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(snap).toBeFocused();
    await page.keyboard.press("Delete");
    await expect(notes).toContainClass("selected");
    const afterY = ensureNotNullish(await notes.boundingBox()).y;
    expect(afterY).toBe(beforeY);
  });

  await test.step("全選択してそのままノートを削除する", async () => {
    await page.keyboard.press("ControlOrMeta+a");
    await expect(sequencer).toBeFocused();
    await page.keyboard.press("Delete");
    await expect(notes).toHaveCount(0);
  });
});
