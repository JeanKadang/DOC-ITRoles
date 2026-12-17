const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { buildPages } = require('../../scripts/build-pages');
const { searchRoles } = require('../../server');

test('static project site serves search, comparison and docs without the API', async ({ page }) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'roles-pages-'));
  const base = 'https://example.test/DOC-ITRoles/';
  const unexpected = [];
  try {
    buildPages(out);
    await page.route('**/*', route => {
      const url = route.request().url().split('#')[0];
      const name = url.slice(base.length) || 'index.html';
      if (!url.startsWith(base) || !/^[\w./-]+$/.test(name) || name.includes('..') ||
          !fs.existsSync(path.join(out, name))) {
        unexpected.push(url);
        return route.abort();
      }
      return route.fulfill({ path: path.join(out, name) });
    });
    await page.goto(base);
    await expect(page.locator('#statsCards')).toContainText('Total Roles');
    await page.locator('#searchInput').fill('Terraform');
    await expect(page.locator('#contentMatches .role-item').first()).toBeVisible();
    const results = await page.evaluate(async () =>
      (await window.staticCatalogueFetch('/api/search?q=Terraform')).json());
    expect(results.matches).toEqual(searchRoles('Terraform').slice(0, 50));
    await page.goto(base + '#/compare/kubernetes/kubernetes_architect/kubernetes/kubernetes_engineer');
    await page.reload();
    await expect(page.locator('#roleHeader')).toContainText('Kubernetes Architect');
    await expect(page.locator('#roleHeader2')).toContainText('Kubernetes Engineer');
    await page.goto(base + '#/doc/skills-progression');
    await expect(page.locator('#docBody').getByRole('heading', { name: 'Standard role levels' })).toBeVisible();
    await page.goto(base + '#/doc/matrix-leadership');
    await expect(page.locator('#leadProfile option')).toHaveCount(42);
    expect(unexpected).toEqual([]);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});
