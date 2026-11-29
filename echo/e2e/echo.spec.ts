import { expect, test, type Page } from "@playwright/test";

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/Download the React DevTools/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

test("landing page: hero, About, India statistics with sources, how it works", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Track your choices Rethink your impact");
  // Exactly two lines: each phrase stays on one line.
  const lineHeights = await page.locator("h1 span").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)));
  for (const h of lineHeights) expect(Math.round(h)).toBe(1);
  await expect(page.getByText("About this estimate")).toHaveCount(0);
  const cardHeights = await page.locator("#india article").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  expect(new Set(cardHeights).size).toBe(1);
  await expect(page.getByRole("link", { name: "Discover My ECHO Score" })).toBeVisible();
  await page.getByRole("button", { name: "Pause slideshow" }).click();
  await expect(page.getByRole("button", { name: "Play slideshow" })).toBeVisible();
  await page.getByRole("button", { name: "Next slide" }).click();
  await expect(page.getByRole("heading", { name: "Every choice has an impact" })).toBeVisible();
  await expect(page.getByText(/survey/i)).toHaveCount(0);

  // India section sits directly after About.
  const order = await page.evaluate(() => [...document.querySelectorAll("main > section")].map((s) => s.getAttribute("aria-labelledby") ?? s.getAttribute("aria-label")));
  expect(order.indexOf("india-h")).toBe(order.indexOf("about-h") + 1);

  const india = page.locator("#india");
  for (const v of ["55", "4.14", "7.07"]) await expect(india.getByText(v, { exact: true })).toBeVisible();
  const hrefs = await india.locator("a[href^='http']").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs).toEqual(
    expect.arrayContaining([
      "https://wedocs.unep.org/handle/20.500.11822/45230",
      "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2083801",
      "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2237779",
    ]),
  );
  await expect(page.getByRole("heading", { name: "Ready to see your ECHO?" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("guest journey: profile, resumable questionnaire, score, logging, check-in", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/start");
  await page.getByRole("radio", { name: /Continue as guest/ }).click();
  await page.getByLabel("Name or nickname").fill("Test");
  await page.getByRole("radio", { name: "18–24" }).click();
  await page.getByLabel("City").fill("Pune");
  await page.getByRole("button", { name: "Increase Household size" }).click(); // 4 → 5
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("switch", { name: /anonymous community comparisons/ })).toHaveAttribute("aria-checked", "false");
  await page.getByRole("button", { name: "Start the questionnaire" }).click();
  await page.waitForURL("**/assess");

  // Skipping the very first question must still advance.
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await expect(page.getByRole("heading", { name: /restaurant or as takeaway/ })).toBeVisible();
  await page.getByRole("button", { name: /Back/ }).click();
  // Diet
  await page.getByRole("radiogroup", { name: "Vegetarian meals", exact: true }).getByRole("radio", { name: "Daily" }).click();
  await page.getByRole("radiogroup", { name: "Non-vegetarian meals" }).getByRole("radio", { name: "Rarely / never" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  // Meals out: 2
  await page.getByRole("button", { name: "Increase Restaurant or takeaway meals per week" }).click();
  await page.getByRole("button", { name: "Increase Restaurant or takeaway meals per week" }).click();
  await page.getByRole("button", { name: "Increase Restaurant or takeaway meals per week" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  // Deliveries: skip
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  // Processed
  await page.getByRole("radio", { name: "1–2× a week" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  // Food waste 250–500
  await page.getByRole("button", { name: "250–500 g" }).click();
  await expect(page.getByText("Household food waste, per week")).toBeVisible();

  // Answers and position survive a reload.
  await page.reload();
  await expect(page.getByRole("heading", { name: /How much food does your household throw away/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "250–500 g" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Next", exact: true }).click();

  await page.getByRole("radio", { name: "Once or twice a week" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("radio", { name: /Eaten later/ }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("radio", { name: "Sometimes" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();

  // Plastic items
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Increase Water bottles" }).click();
  await page.getByRole("button", { name: /Set the rest to zero/ }).click();
  await expect(page.getByText(/items a week/)).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  for (const k of ["Water bottle", "Cloth bag", "Container", "Cup", "Own spoon"]) {
    await page.getByRole("radiogroup", { name: new RegExp(k) }).getByRole("radio", { name: "Sometimes" }).click();
  }
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("radio", { name: /Separated from wet waste/ }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("radio", { name: /Everything collected together/ }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();

  // Clothing: 3 new, 0 second-hand
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Increase New garments in 90 days" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Increase Second-hand garments in 90 days" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("heading", { name: /essential replacements/ })).toBeVisible();
  await page.getByRole("button", { name: "Increase Essential replacements" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  // Remaining clothing questions: skip two, answer two
  await page.getByRole("radio", { name: "Rarely" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("radio", { name: "Sometimes" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("radio", { name: /Donate, pass on or resell/ }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await page.getByRole("checkbox", { name: "Convenience and time" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();

  await expect(page.getByRole("heading", { name: "Ready for your ECHO Score." })).toBeVisible();
  await expect(page.getByText(/were skipped or partly answered/)).toBeVisible();
  await page.getByRole("button", { name: "See my ECHO Score" }).click();
  await page.waitForURL("**/results");
  await expect(page.getByRole("heading", { name: "Your ECHO Score" })).toBeVisible();
  await expect(page.getByText(/your starting point/i).first()).toBeVisible();
  const label = await page.getByRole("img", { name: /Overall ECHO Score: \d+ out of 100/ }).getAttribute("aria-label");
  const score = Number(label!.match(/(\d+) out of/)![1]);
  expect(score).toBeGreaterThan(0);
  expect(score).toBeLessThanOrEqual(100);

  // Dashboard
  await page.goto("/impact");
  await expect(page.getByRole("heading", { name: "Hello, Test" })).toBeVisible();
  await expect(page.getByText("Starting point").first()).toBeVisible();

  // Daily log form: one carry bag; a double click on Save still saves once.
  await page.goto("/log");
  await page.getByRole("button", { name: "Increase Carry bags" }).click();
  await page.getByRole("button", { name: "Save Today's Log" }).dblclick();
  await expect(page.getByText(/Saved 1 entry/)).toBeVisible();
  const singleUse = page.locator("dt", { hasText: "Single-use items" }).locator("xpath=following-sibling::dd");
  await expect(singleUse).toHaveText("1");
  await page.reload();
  await expect(singleUse).toHaveText("1");

  // Check-in, twice for the same week: one record, points once.
  await page.getByRole("tab", { name: /Weekly check-in/ }).click();
  await expect(page.getByText(/\(1 entry\)/)).toBeVisible();
  await page.getByRole("button", { name: "Confirm This Week" }).click();
  await expect(page.getByText(/Check-in saved/)).toBeVisible();
  await page.goto("/rewards");
  const balance = page.locator("p.font-display.text-7xl");
  await expect(balance).toHaveText("35"); // 25 assessment + 10 check-in
  await page.goto("/log?tab=checkin");
  await expect(page.getByText(/already checked in for this week/)).toBeVisible();
  await page.getByRole("button", { name: "Update This Week" }).click();
  await page.goto("/rewards");
  await expect(balance).toHaveText("35");

  // Persisted after reload; recommendations reflect answers (4 bottles → refill suggestion).
  await page.goto("/actions");
  await expect(page.getByRole("heading", { name: "Carry and refill a bottle you already own" })).toBeVisible();
  // Collection is mixed but this person segregates: no blame.
  await expect(page.getByRole("heading", { name: "Keep dry plastic clean and separate" })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("demo mode: labelled, and every main page renders without errors", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/start?demo=1");
  await page.waitForURL("**/impact");
  await expect(page.getByText(/Demo mode\./)).toBeVisible();
  await expect(page.getByText(/fictional/).first()).toBeVisible();
  for (const [path, heading] of [
    ["/impact", "Hello, Ria"],
    ["/log", "Daily log"],
    ["/insights", "What your data says"],
    ["/actions", "Your personalised suggestions"],
    ["/goals", "Small, measurable, yours"],
    ["/rewards", "Ripple Points and Badges"],
    ["/community", "See how your community is making an impact"],
    ["/explore", "India's Consumption Story"],
    ["/about", "Making everyday consumption visible"],
    ["/methodology", "How ECHO works"],
    ["/profile", "Ria"],
    ["/account", "Sign up or log in"],
    ["/settings", "Settings"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(page.getByText(/Demo mode\./)).toBeVisible();
  }
  // Scenario planner recalculates.
  await page.goto("/insights");
  const sim = page.getByRole("img", { name: /Simulated score: \d+/ });
  const before = await sim.getAttribute("aria-label");
  await page.getByRole("button", { name: "Increase Water bottles" }).last().click();
  for (let i = 0; i < 6; i++) await page.getByRole("button", { name: "Increase Takeaway and food packaging" }).last().click();
  await expect(sim).not.toHaveAttribute("aria-label", before!);
  await expect(page.getByText("Simulation", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("empty states: app pages without data point to the start", async ({ page }) => {
  await page.goto("/impact");
  await expect(page.getByRole("heading", { name: /Your ECHO starts with five minutes/ })).toBeVisible();
  await page.goto("/community");
  await expect(page.getByText(/not enough participants yet/)).toBeVisible();
});

test("navigation: header tabs in order, menu holds only Profile and Settings, score area has side tabs", async ({ page, isMobile }) => {
  await page.goto("/start?demo=1");
  await page.waitForURL("**/impact");
  const tabs = page.getByRole("navigation", { name: "Primary" }).locator("visible=true").first().getByRole("link");
  await expect(tabs).toHaveText(["About Us", "My ECHO Score", "Community", "Explore India", "Methodology"]);
  await page.getByRole("button", { name: "Profile and settings" }).click();
  await expect(page.getByRole("navigation", { name: "Account" }).getByRole("link")).toHaveText(["Profile", "Settings"]);
  await page.keyboard.press("Escape");
  const side = page.getByRole("navigation", { name: "My ECHO Score" });
  await expect(side.getByRole("link")).toHaveText(["Overview", "Log", "Insights", "Take Action", "My Goals", "Rewards"]);
  await side.getByRole("link", { name: "Insights" }).click();
  await expect(page.getByRole("heading", { name: "Your progress at a glance" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  void isMobile;
});

test("Explore India: the daily grid fills when scrolled into view", async ({ page }) => {
  await page.goto("/explore");
  const plastic = page.locator("#plastic");
  await plastic.getByText("In perspective").scrollIntoViewIfNeeded();
  await expect(plastic.getByText(/^11,300$/)).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("heading", { name: "Ready to see your ECHO?" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Explore The Demo/ })).toBeVisible();
});
