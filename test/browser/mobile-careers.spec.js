const { test, expect } = require('@playwright/test');

test('career paths stay inside the reading pane on narrow screens', async ({ page }) => {
  const cases = [
    [390, 'leadership/engineering_practices_champion', 'Engineering Practices Champion'],
    [390, 'security_identity/identity_governance_specialist', 'Identity and Access Governance Specialist'],
    [320, 'itsm_configuration/application_configuration_management_senior_engineer',
      'Application Configuration Management Senior Engineer'],
  ];
  for (const [width, route, title] of cases) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/#/role/' + route);
    const current = page.locator('#mainArea .cs-current').filter({ hasText: title });
    await expect(current).toBeVisible();
    await expect(page.locator('#mainArea .cs-chip').first()).toBeVisible();
    const overflow = await page.locator('#mainArea').evaluate(el => el.scrollWidth - el.clientWidth);
    expect(overflow, title).toBeLessThanOrEqual(0);
  }
});
