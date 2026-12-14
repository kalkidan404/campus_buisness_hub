const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const ROUTES = ['/', '/businesses', '/login', '/register'];

test.describe('Accessibility (WCAG 2.1 AA via axe-core)', () => {
  for (const theme of ['light', 'dark']) {
    for (const route of ROUTES) {
      test(`${route} has zero serious/critical axe violations in ${theme} mode`, async ({ page }) => {
        await page.addInitScript((t) => {
          localStorage.setItem('cbh-theme', t);
        }, theme);
        await page.goto(route);
        await page.waitForLoadState('networkidle');

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa'])
          .analyze();

        const severe = results.violations.filter(
          (v) => v.impact === 'serious' || v.impact === 'critical'
        );
        expect(severe, JSON.stringify(severe, null, 2)).toEqual([]);
      });
    }
  }
});
