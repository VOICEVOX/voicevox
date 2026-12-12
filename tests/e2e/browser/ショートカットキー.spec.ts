import { test, expect } from "@playwright/test";

import { gotoHome, navigateToMain, navigateToSong } from "../navigators";
import { getNewestQuasarDialog, getQuasarMenu } from "../locators";

test.beforeEach(gotoHome);

test("ソング：ボタンをクリックした後もSpaceキーで再生・停止できる", async ({
  page,
}) => {
  await navigateToSong(page);

  const sequencer = page.getByLabel("シーケンサ");
  await sequencer.click({ position: { x: 100, y: 171 } }); // ノートを追加

  await page.getByText("skip_previous", { exact: true }).click();
  await page.keyboard.press("Space");
  await expect(page.getByText("stop", { exact: true })).toBeVisible();
  await page.keyboard.press("Space");
  await expect(page.getByText("play_arrow", { exact: true })).toBeVisible();
});

test("ソング：キーボードでフォーカスしたボタンでも、Spaceキーではボタンを押さずに再生・停止する", async ({
  page,
}) => {
  await navigateToSong(page);

  const sequencer = page.getByLabel("シーケンサ");
  await sequencer.click({ position: { x: 100, y: 171 } }); // ノートを追加

  const loopButton = page.locator(".song-playback-loop");
  await loopButton.focus();
  await page.keyboard.press("Space");
  await expect(page.getByText("stop", { exact: true })).toBeVisible();
  await expect(loopButton).not.toHaveClass(/song-playback-loop-enabled/);
  await page.keyboard.press("Space");
  await expect(page.getByText("play_arrow", { exact: true })).toBeVisible();
});

test("ソング：キーボードでフォーカスしたボタンをEnterキーで押した後も、Spaceキーで再生・停止できる", async ({
  page,
}) => {
  await navigateToSong(page);

  const sequencer = page.getByLabel("シーケンサ");
  await sequencer.click({ position: { x: 100, y: 171 } }); // ノートを追加

  // QBtnはキーボードで押されたときのkeyupの伝播を止めるので、Enterで押したあともSpaceのショートカットキーが作動することを確かめる
  const loopButton = page.locator(".song-playback-loop");
  await loopButton.focus();
  await page.keyboard.press("Enter");
  await expect(loopButton).toHaveClass(/song-playback-loop-enabled/);

  await page.keyboard.press("Space");
  await expect(page.getByText("stop", { exact: true })).toBeVisible();
  await page.keyboard.press("Space");
  await expect(page.getByText("play_arrow", { exact: true })).toBeVisible();
});

test("ソング：ダイアログ内では、フォーカス中のチェックボックスをSpaceキーで操作できる", async ({
  page,
}) => {
  await navigateToSong(page);

  await page.getByRole("button", { name: "設定" }).click();
  await getQuasarMenu(page, "オプション").click();
  const dialog = getNewestQuasarDialog(page);
  // Spaceのkeydownの伝播を止めないreka-uiのチェックボックスで確かめる
  const checkbox = dialog.getByRole("checkbox", { name: "ミュート・ソロ" });
  await expect(checkbox).toHaveAttribute("aria-checked", "true");

  await checkbox.focus();
  await page.keyboard.press("Space");
  await expect(checkbox).toHaveAttribute("aria-checked", "false");
});

test("トーク：キーボードでフォーカスしたボタンはEnterキーで押せる", async ({
  page,
}) => {
  await navigateToMain(page);

  const addAudioButton = page.getByLabel("テキストを追加");
  const audioCells = page.locator(".audio-cell");
  // 起動時のデータ準備が終わり、最初のテキスト欄が表示されるまで待つ
  await audioCells.first().waitFor();
  await expect(audioCells).toHaveCount(1);
  await expect(addAudioButton).toBeEnabled();

  // Enterには「テキスト欄にフォーカスを戻す」が割り当てられているが、QBtnはEnterのkeydownの伝播を止めるので、ボタンが押される
  await addAudioButton.focus();
  await page.keyboard.press("Enter");
  await expect(audioCells).toHaveCount(2);
});
