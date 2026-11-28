import { expect, test, type Locator } from "@playwright/test";
import sharp from "sharp";
import { getPanel, getSliceCanvas } from "../e2e/helpers";
import { analyticsConsentStorageKey } from "../../src/lib/analytics-consent";

async function expectChoicesInViewport(banner: Locator) {
  const reject = await banner
    .getByRole("button", { name: "同意しない", exact: true })
    .boundingBox();
  const accept = await banner.getByRole("button", { name: "同意する", exact: true }).boundingBox();
  expect(reject!.x + reject!.width).toBeLessThan(accept!.x);
  expect(reject!.y).toBe(accept!.y);
  for (const name of ["同意しない", "同意する"]) {
    const button = banner.getByRole("button", { name, exact: true });
    await expect(button).toBeInViewport({ ratio: 1 });
    await button.click({ trial: true });
    const box = await button.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
}

test("consent stays compact and choices stay reachable while reading details", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const banner = page.locator("#analytics-consent");
  const details = banner.locator("details");
  const toggle = details.locator("summary");
  await expect(
    banner.getByRole("heading", { name: "サービス改善のためのお願い", exact: true })
  ).toBeVisible();
  await expect(banner).toContainText("Cookieを使い、操作情報を送信します。");
  await expect(banner).toContainText("取得した情報は、サービス改善にのみ利用します。");
  await expect(banner).toContainText("同意しなくても全機能を利用できます。");
  await expect(details).not.toHaveAttribute("open", "");
  await expect(details.getByText("利用目的とサービス", { exact: true })).toBeHidden();
  expect((await banner.boundingBox())!.height).toBeLessThanOrEqual(280);
  await expectChoicesInViewport(banner);
  await page.screenshot({ path: testInfo.outputPath("consent-compact.png") });
  await toggle.click();
  await expect(details).toHaveAttribute("open", "");
  await expect(details.getByText("利用目的とサービス", { exact: true })).toBeVisible();
  await expectChoicesInViewport(banner);
  await details.getByRole("link", { name: "公開リポジトリ（GitHub）" }).scrollIntoViewIfNeeded();
  await expectChoicesInViewport(banner);
  await page.screenshot({ path: testInfo.outputPath("consent-details.png") });
  expect(
    await page.evaluate((key) => localStorage.getItem(key), analyticsConsentStorageKey)
  ).toBeNull();
  await expect(page.locator('script[src*="googletagmanager.com"]')).toHaveCount(0);
  await toggle.click();
  await expect(details).not.toHaveAttribute("open", "");
  await banner.getByRole("button", { name: "同意しない", exact: true }).click();
  await expect(banner).toHaveCount(0);
  await page.getByRole("button", { name: "Cookie設定", exact: true }).click();
  await expect(page.locator("#analytics-consent details")).not.toHaveAttribute("open", "");
  await expectChoicesInViewport(page.locator("#analytics-consent"));
  await page.getByRole("button", { name: "閉じる", exact: true }).click();
  await expect(page.getByRole("button", { name: "Cookie設定", exact: true })).toBeFocused();
});

test("upload, analysis, color-space switching, slice selection and copy work", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await page.getByRole("button", { name: "同意しない", exact: true }).click();
  await page.getByLabel("画像をアップロード").setInputFiles({
    name: "neutral.png",
    mimeType: "image/png",
    buffer: await sharp({
      create: { width: 4, height: 4, channels: 3, background: { r: 128, g: 128, b: 128 } },
    })
      .png()
      .toBuffer(),
  });
  await expect(
    getPanel(page, "選択画像").getByRole("img", { name: "分析対象画像: neutral.png" })
  ).toBeVisible();
  await expect(
    getPanel(page, "写真分析").getByRole("heading", { name: "Lab a-b 散布図" })
  ).toBeVisible();
  for (const name of ["HSL", "Lab", "RGB"]) {
    await page.getByRole("tab", { name, exact: true }).click();
    await expect(page.getByRole("tab", { name, exact: true })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  }
  await getPanel(page, "スライス").getByRole("combobox").selectOption("g");
  await expect(page.getByText("G 固定 = 128")).toBeVisible();
  await getPanel(page, "スライス").getByRole("slider").fill("64");
  await expect(page.getByText("G 固定 = 64", { exact: true })).toBeVisible();
  await getPanel(page, "スライス").getByRole("slider").fill("128");
  // The fixture's mapped color is at the center of the G=128 plane.
  const slice = getSliceCanvas(page);
  const sliceBox = await slice.boundingBox();
  await slice.click({ position: { x: sliceBox!.width / 2, y: sliceBox!.height / 2 } });
  await page.locator('[data-analytics-id="inspector-open"]').click();
  await expect(
    getPanel(page, "インスペクタ").locator(".inspectorCard").nth(1).locator("code").first()
  ).toHaveText(/^#[0-9a-f]{6}$/i);
  // Exercise the copy operation without relying on OS clipboard permissions.
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          Reflect.set(window, "deviceTestClipboard", value);
        },
      },
    });
  });
  await page.locator('[data-analytics-id="metrics-copy"]').click();
  await expect
    .poll(() => page.evaluate(() => Reflect.get(window, "deviceTestClipboard")))
    .toEqual(expect.any(String));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
  await page.screenshot({ path: testInfo.outputPath("workbench-after-analysis.png") });
});
