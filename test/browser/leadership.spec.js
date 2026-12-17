const { test, expect } = require('@playwright/test');

test('matrix assigns each decision to the expected catalogue role', async ({ page }) => {
  await page.goto('/#/doc/matrix-leadership');
  await expect(page.locator('#leadProfile option')).toHaveCount(42);
  await expect(page.locator('.lead-controls button')).toHaveText([
    'People', 'Backlog', 'Funding', 'Technical direction', 'Delivery',
  ]);
  const errors = await page.locator('#leadProfile').evaluate(select => {
    const errors = [];
    const panel = select.closest('.lead-map');
    for (const option of select.options) {
      select.value = option.value;
      select.dispatchEvent(new Event('change'));
      const po = option.text;
      const chapter = panel.querySelector('#leadChapter').textContent.replace('Chapter: ', '');
      const owners = [chapter + ' Chapter Lead', po, 'Product Area Lead', 'Technical Area Lead', 'Product Area Lead'];
      panel.querySelectorAll('button').forEach((button, i) => {
        button.click();
        const owner = panel.querySelector('.owner a')?.textContent;
        const links = [...panel.querySelectorAll('.lead-flow a')];
        if (owner !== owners[i] || links.length !== (button.textContent === 'Delivery' ? 4 : 3) || links.some(a => !a.hash.startsWith('#/role/'))) {
          errors.push([po, button.textContent, owners[i], owner, links.map(a => a.hash)]);
        }
      });
    }
    return errors;
  });
  expect(errors.slice(0, 3)).toEqual([]);
});

test('matrix supports a narrow viewport, keyboard selection and role navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/doc/matrix-leadership');
  await page.getByRole('button', { name: 'Backlog', exact: true }).press('Enter');
  await expect(page.locator('.lead-node.owner a')).toContainText('Product Owner');
  expect(await page.locator('#mainArea').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  const title = await page.locator('.lead-node.owner a').innerText();
  await page.locator('.lead-node.owner a').click();
  await expect(page.locator('#roleHeader')).toContainText(title);
  await page.goto('/#/doc/skills-progression');
  await expect(page.locator('.lead-map')).toHaveCount(0);
});
