import fs from "node:fs/promises";
import { test, expect } from "@playwright/test";

import { gotoHome, navigateToSong } from "../../navigators";
import { getNewestQuasarDialog, getQuasarMenu } from "../../locators";
import { collectAllAudioCellContents } from "../utils";

test.beforeEach(gotoHome);

const ustContent = `[#VERSION]
UST Version1.2
[#SETTING]
Tempo=120.00
Tracks=1
ProjectName=test
[#0000]
Length=480
Lyric=ら
NoteNum=60
[#0001]
Length=480
Lyric=ら
NoteNum=62
[#TRACKEND]
`;

test("対応しているファイルをドロップするとインポート画面が開く", async ({
  page,
}) => {
  await navigateToSong(page);

  const sequencer = page.getByLabel("シーケンサ");
  const notes = sequencer.locator(".note");

  await test.step("大文字の拡張子のファイルをドロップすると読み込まれた状態で開く", async () => {
    await sequencer.drop({
      files: {
        name: "test.UST",
        mimeType: "application/octet-stream",
        buffer: Buffer.from(ustContent, "utf-8"),
      },
    });

    const dialog = getNewestQuasarDialog(page);
    await expect(dialog.getByText("test.UST")).toBeVisible();
    await expect(dialog.getByText("ノート数：2")).toBeVisible();
  });

  await test.step("インポートするとノートが増える", async () => {
    await expect(notes).toHaveCount(0);
    await getNewestQuasarDialog(page)
      .getByRole("button", { name: "インポート", exact: true })
      .click();
    await expect(notes).toHaveCount(2);
  });

  await test.step("メニューから開くと空の状態になっている", async () => {
    await page.getByRole("button", { name: "ファイル", exact: true }).click();
    await getQuasarMenu(page, "プロジェクトをインポート").click();

    const dialog = getNewestQuasarDialog(page);
    await expect(dialog.getByText("対応しているファイル形式")).toBeVisible();
    await expect(dialog.getByText("test.UST")).toBeHidden();
  });
});

test("vvprojファイルをドロップするとプロジェクトとして読み込まれる", async ({
  page,
}) => {
  await navigateToSong(page);
  const textContent = await fs.readFile(
    `${import.meta.dirname}/../vvproj/0.14.11.txt`,
    "utf-8",
  );
  const expectedTexts = textContent.split("\n").filter((line) => line !== "");

  await test.step("ファイルをドロップする", async () => {
    await page
      .getByLabel("シーケンサ")
      .drop({ files: `${import.meta.dirname}/../vvproj/0.14.11.vvproj` });
  });

  await test.step("トーク画面にプロジェクトの内容が表示される", async () => {
    await page.getByRole("button", { name: "トーク", exact: true }).click();
    await expect(page.locator(".audio-cell")).toHaveCount(expectedTexts.length);
    expect(await collectAllAudioCellContents(page)).toEqual(expectedTexts);
  });
});

test("対応していないファイルをドロップするとダイアログを表示する", async ({
  page,
}) => {
  await navigateToSong(page);

  await test.step("ファイルをドロップする", async () => {
    await page.getByLabel("シーケンサ").drop({
      files: {
        name: "test.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("test", "utf-8"),
      },
    });
  });

  await test.step("対応している形式を伝えてインポート画面は開かない", async () => {
    const dialog = page.getByRole("dialog", {
      name: "対応していないファイルです",
    });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(".ust")).toBeVisible();
    await expect(page.getByText("インポートするファイル")).toBeHidden();
  });
});
