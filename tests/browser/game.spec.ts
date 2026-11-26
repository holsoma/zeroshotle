import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-11-26T12:00:00+08:00") });
});
test("a guest solves by alias, reloads, bookmarks, reads and shares", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/?round=1");
  const input = page.getByRole("combobox");
  await input.fill("Transfomer");
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Attention Is All You Need" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Bookmark to reading tab" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Bookmarked" })).toBeVisible();
  await page.getByRole("button", { name: "Share round" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "Solved in 0 shots",
  );
  await page.getByRole("link", { name: "Bar tab", exact: true }).click();
  await page.getByRole("button", { name: "Mark as read" }).click();
  await expect(
    page.getByRole("button", { name: "Read", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});
test("wrong guess, duplicate, fifth clue and sixth attempt", async ({
  page,
}) => {
  await page.goto("/");
  const input = page.getByRole("combobox");
  await input.fill("resnet");
  await input.press("Enter");
  await expect(page.getByText("1 / 6 poured")).toBeVisible();
  await input.fill("resnet");
  await input.press("Enter");
  await expect(
    page.getByText("You have already guessed that paper."),
  ).toBeVisible();
  for (let i = 0; i < 4; i++)
    await page
      .getByRole("button", { name: "Take a shot", exact: true })
      .click();
  await input.fill("Transformer");
  await input.press("Enter");
  await expect(page.getByText("Few-Shot Scholar · 5 shots")).toBeVisible();
});
test("six skips on a phone reveal a usable dossier", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (let i = 0; i < 5; i++)
    await page
      .getByRole("button", { name: "Take a shot", exact: true })
      .click();
  await page.getByRole("button", { name: "Take the last shot" }).click();
  await expect(page.getByText("Closing Time · 6 shots")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open PDF" })).toHaveAttribute(
    "href",
    /1706.03762/,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("midnight GMT+8 switches an open tab and old links become practice", async ({
  page,
}) => {
  await page.clock.setSystemTime(new Date("2026-11-26T23:59:59+08:00"));
  await page.goto("/");
  await expect(page.getByText("Daily round #01")).toBeVisible();
  await page.clock.fastForward(1500);
  await expect(page.getByText("Daily round #02")).toBeVisible();
  await page.goto("/?round=1");
  await expect(page.getByText("Practice round #01")).toBeVisible();
});

test("round 61 has a fresh score and keeps round 1 on the shelf", async ({
  page,
}) => {
  await page.goto("/?round=1");
  await page.getByRole("combobox").fill("Transformer");
  await page.getByRole("combobox").press("Enter");
  await page.getByRole("button", { name: "Bookmark to reading tab" }).click();
  await page.clock.setSystemTime(new Date("2027-01-25T00:00:01+08:00"));
  await page.goto("/");
  await expect(page.getByText("Daily round #61")).toBeVisible();
  await expect(page.getByText("0 / 6 poured")).toBeVisible();
  await page.getByRole("combobox").fill("Transformer");
  await page.getByRole("combobox").press("Enter");
  await expect(page.getByRole("button", { name: "Bookmarked" })).toBeVisible();
  await page.getByRole("link", { name: "Bar tab", exact: true }).click();
  await expect(page.locator(".shelf li")).toHaveCount(1);
  await expect(page.locator(".shelf a[href='/?round=1']")).toBeVisible();
  await expect(page.locator(".shelf a[href='/?round=61']")).toBeVisible();
});

test("the phone search places a long list inside the visible screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("combobox").fill("learning");
  const menu = page.getByRole("listbox");
  await expect(menu).toBeVisible();
  expect(await menu.getByRole("option").count()).toBeGreaterThan(1);
  const rect = await menu.boundingBox();
  expect(rect!.y).toBeGreaterThanOrEqual(0);
  expect(rect!.y + rect!.height).toBeLessThanOrEqual(844);
  await menu.getByRole("option").first().click();
  await expect(page.getByRole("listbox")).toBeHidden();
});
