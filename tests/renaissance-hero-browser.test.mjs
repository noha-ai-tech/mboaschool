import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";

// Run against an isolated local server; no production data or credentials.
const baseURL = process.env.RENAISSANCE_TEST_URL;

test("hero controls preserve navigation and respect reduced motion on mobile", { skip: !baseURL }, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    await page.route("**/api/**", (route) => route.fulfill({ json: { featured: [], stats: { establishments: 0, regions: 0, cities: 0, categories: 0 }, categoryCounts: {} } }));
    await page.goto(baseURL);
    const carousel = page.getByRole("region", { name: "Photos de la communauté éducative" });
    await carousel.getByRole("button", { name: "Photo suivante", exact: true }).waitFor();
    await carousel.getByRole("button", { name: "Photo suivante", exact: true }).click();
    assert.equal(await carousel.getByRole("button", { name: "Photo 2", exact: true }).getAttribute("aria-current"), "true");
    await page.mouse.move(0, 0);
    await page.getByRole("textbox", { name: "Rechercher par nom, ville ou niveau" }).focus();
    await page.waitForTimeout(6500);
    assert.equal(await carousel.getByRole("button", { name: "Photo 2", exact: true }).getAttribute("aria-current"), "true");
    assert.equal(await carousel.getByRole("button", { name: "Mettre les photos en pause" }).count(), 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    const search = page.getByRole("textbox", { name: "Rechercher par nom, ville ou niveau" });
    assert.equal(await search.evaluate((element) => getComputedStyle(element).outlineStyle), "solid");
    await page.route("**/recherche**", (route) => route.fulfill({ contentType: "text/html", body: "<p>Résultats de test</p>" }));
    await search.fill("Douala");
    await search.press("Enter");
    await page.waitForURL(/\/recherche\?.*q=Douala/);
  } finally {
    await browser.close();
  }
});

test("desktop carousel can pause, resume and stop during keyboard navigation", { skip: !baseURL }, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "no-preference" });
    await page.route("**/api/**", (route) => route.fulfill({ json: { featured: [], stats: { establishments: 0, regions: 0, cities: 0, categories: 0 }, categoryCounts: {} } }));
    await page.goto(baseURL);
    const carousel = page.getByRole("region", { name: "Photos de la communauté éducative" });
    const pause = carousel.getByRole("button", { name: "Mettre les photos en pause" });
    await pause.click();
    const current = () => carousel.locator('button[aria-current="true"]').getAttribute("aria-label");
    const before = await current();
    await page.mouse.move(0, 0);
    await page.getByRole("textbox", { name: "Rechercher par nom, ville ou niveau" }).focus();
    await page.waitForTimeout(6500);
    assert.equal(await current(), before);
    await carousel.getByRole("button", { name: "Reprendre le défilement des photos" }).click();
    await page.mouse.move(0, 0);
    await page.getByRole("textbox", { name: "Rechercher par nom, ville ou niveau" }).focus();
    await page.waitForTimeout(6500);
    assert.notEqual(await current(), before);
    await carousel.getByRole("button", { name: "Photo suivante", exact: true }).focus();
    const focused = await current();
    await page.waitForTimeout(6500);
    assert.equal(await current(), focused);
  } finally {
    await browser.close();
  }
});
