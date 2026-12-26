import { test, expect } from "@playwright/test";
import { gotoHome, navigateToSong } from "../../navigators";

test.beforeEach(gotoHome);

const singerButtonName = / (ソング|ハミング)・/;

test("シンガーと歌い方を個別に変更できる", async ({ page }) => {
  await navigateToSong(page);
  const singer = page.getByRole("button", { name: singerButtonName });

  await test.step("ハミングのスタイルを選ぶ", async () => {
    await page.getByRole("button", { name: "dummy2 ソング" }).click();
    await page.getByRole("menuitem", { name: "dummy1", exact: true }).hover();
    await page.getByRole("menuitem", { name: "style3", exact: true }).click();
    await expect(singer).toHaveAccessibleName("dummy1 ハミング・style3");
  });

  await test.step("歌い方と声量、音域を変更する", async () => {
    const settings = page.getByRole("button", { name: /^歌い方/ });
    await settings.click();

    const teacher = page.getByRole("combobox", { name: "歌い方" });
    await teacher.click();
    await page
      .getByRole("option", { name: "dummy4・style0", exact: true })
      .click();
    await expect(teacher).toContainText("dummy4・style0");

    await page.getByRole("button", { name: "声量を増やす" }).click();
    await page.getByRole("button", { name: "音域を減らす" }).click();
    await page.keyboard.press("Escape");

    await expect(settings).toHaveAccessibleName(
      "歌い方 dummy4 声量 +1 音域 -1",
    );
    await expect(singer).toHaveAccessibleName("dummy1 ハミング・style3");
  });

  await test.step("サイドバーからソングのシンガーを選ぶ", async () => {
    await page.getByRole("button", { name: "トラック一覧" }).click();
    const trackList = page.getByRole("list");
    await trackList
      .getByRole("button", { name: "dummy1", exact: true })
      .click();
    await page.getByRole("menuitem", { name: "dummy4" }).click();
    await expect(
      trackList.getByRole("button", { name: "dummy4", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "dummy4 ソング・style0" }),
    ).toBeVisible();
  });
});

test("シンガーの変更に応じて歌い方が決まる", async ({ page }) => {
  await navigateToSong(page);
  const settings = page.getByRole("button", { name: /^歌い方/ });
  await expect(settings).toHaveAccessibleName(/^歌い方 dummy2 /);

  await test.step("ソングに変更すると本人の歌い方になる", async () => {
    await page.getByRole("button", { name: singerButtonName }).click();
    await page.getByRole("menuitem", { name: "dummy4" }).click();
    await expect(settings).toHaveAccessibleName(/^歌い方 dummy4 /);
  });

  await test.step("ハミングに変更すると現在の歌い方を維持する", async () => {
    await page.getByRole("button", { name: "dummy4 ソング" }).click();
    await page.getByRole("menuitem", { name: "dummy1", exact: true }).hover();
    await page.getByRole("menuitem", { name: "style3", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "dummy1 ハミング・style3" }),
    ).toBeVisible();
    await expect(settings).toHaveAccessibleName(/^歌い方 dummy4 /);
  });
});

test("声量・音域の手入力を外側クリックで確定し、Escで取り消せる", async ({
  page,
}) => {
  await navigateToSong(page);
  const settings = page.getByRole("button", { name: /^歌い方/ });

  for (const name of ["声量", "音域"]) {
    const input = page.getByRole("spinbutton", { name, exact: true });

    await test.step(`${name}を手入力して外側をクリックすると変更が確定する`, async () => {
      await settings.click();
      await input.fill("7");
      await page.getByRole("button", { name: "先頭へ", exact: true }).click();
      await expect(input).toBeHidden();
      await settings.click();
      await expect(input).toHaveValue("7");
    });

    await test.step(`${name}を再入力してEscを押すと元の値に戻る`, async () => {
      await input.fill("3");
      await input.press("Escape");
      await expect(input).toBeHidden();
      await settings.click();
      await expect(input).toHaveValue("7");
      await input.press("Escape");
      await expect(input).toBeHidden();
    });
  }
});
