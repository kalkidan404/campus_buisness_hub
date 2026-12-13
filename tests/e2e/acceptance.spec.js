const { test, expect } = require('@playwright/test');
const path = require('path');

const SCREENSHOT_DIR = path.resolve(
  'C:/Users/hp/.gemini/antigravity/brain/6a3d75f3-44e4-4f44-bc9b-b9bed061f66f/e2e_screenshots'
);

const SAMPLE_PNG = path.join(__dirname, 'fixture_sample.png');

const SUFFIX = Date.now().toString().slice(-6);
const OWNER1_EMAIL = `owner1_${SUFFIX}@aau.edu.et`;
const OWNER2_EMAIL = `owner2_${SUFFIX}@aau.edu.et`;
const STUDENT1_EMAIL = `student1_${SUFFIX}@aau.edu.et`;
const STUDENT2_EMAIL = `student2_${SUFFIX}@aau.edu.et`;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@aau.edu.et';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminPass123!';

function attachErrorListeners(page) {
  const pageErrors = [];
  const server500s = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('response', (res) => {
    if (res.status() >= 500) server500s.push(`${res.status()} ${res.url()}`);
  });
  return { pageErrors, server500s };
}

test.describe.serial('Campus Business Hub — Live Acceptance Suite', () => {
  test('Phase 2: Landing, Themes, 360px Responsive & 404', async ({ page }) => {
    const { pageErrors, server500s } = attachErrorListeners(page);

    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Every student business on campus, in one place/i })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_landing_light.png'), fullPage: true });

    // Toggle to dark mode
    await page.getByRole('button', { name: /Switch to dark mode/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_landing_dark.png'), fullPage: true });

    // Toggle back to light
    await page.getByRole('button', { name: /Switch to light mode/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Mobile 360px no horizontal overflow
    await page.setViewportSize({ width: 360, height: 780 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);

    // 404 page
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/nonexistent-route-check');
    await expect(page.getByRole('heading', { name: /Page not found/i })).toBeVisible();

    // Invalid login form validation / error state
    await page.goto('/login');
    await page.getByLabel('Email').fill('nonexistent@aau.edu.et');
    await page.getByLabel('Password', { exact: true }).fill('WrongPass1');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByText('Invalid email or password.')).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(server500s).toEqual([]);
  });

  test('Phase 3B (Part 1): Owner registration, business submission, gallery upload & reorder, role restriction', async ({ page }) => {
    const { pageErrors, server500s } = attachErrorListeners(page);

    // Register Owner 1
    await page.goto('/register?role=owner');
    await page.getByLabel('Full name').fill('Abay Owner');
    await page.getByLabel('Email').fill(OWNER1_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill('Password1');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page).toHaveURL(/\/owner$/);

    // Verify Owner cannot access Admin
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Not available', exact: true })).toBeVisible();

    // Register Business 1
    await page.goto('/owner/business');
    await page.getByLabel('Business name').fill(`Abay Coffee ${SUFFIX}`);
    await page.getByLabel('Description').fill('Freshly roasted Ethiopian coffee and study tables near 4 Kilo gate.');
    await page.getByLabel('Campus location').fill('Opposite 4 Kilo Main Gate');
    await page.getByLabel('Contact phone').fill('+251911223344');
    await page.getByRole('button', { name: 'Submit for approval' }).click();
    await expect(page.getByText('Pending')).toBeVisible();

    // Upload 2 gallery images & reorder
    const galleryInput = page.getByLabel('Add gallery photo');
    await galleryInput.setInputFiles(SAMPLE_PNG);
    await expect(page.getByText('Gallery (1/8)')).toBeVisible();
    await galleryInput.setInputFiles(SAMPLE_PNG);
    await expect(page.getByText('Gallery (2/8)')).toBeVisible();

    await page.getByRole('button', { name: 'Move image 2 left' }).click();
    await expect(page.getByText('Gallery order updated.')).toBeVisible();

    // Logout Owner 1
    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page.getByRole('link', { name: 'Log in' }).first()).toBeVisible();

    // Register Owner 2 & Business 2 (to test Admin rejection)
    await page.goto('/register?role=owner');
    await page.getByLabel('Full name').fill('Tana Owner');
    await page.getByLabel('Email').fill(OWNER2_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill('Password1');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page).toHaveURL(/\/owner$/);

    await page.goto('/owner/business');
    await page.getByLabel('Business name').fill(`Tana Print ${SUFFIX}`);
    await page.getByLabel('Description').fill('Printing and thesis binding services for AAU students.');
    await page.getByLabel('Campus location').fill('Near Science Library');
    await page.getByLabel('Telegram handle').fill('tanaprint');
    await page.getByRole('button', { name: 'Submit for approval' }).click();
    await expect(page.getByText('Pending')).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(server500s).toEqual([]);
  });

  test('Phase 3C (Part 1): Admin dashboard, approve/reject businesses, categories rename/reorder, activity filters', async ({ page }) => {
    const { pageErrors, server500s } = attachErrorListeners(page);

    await page.goto('/login');
    await page.getByLabel('Email').fill(ADMIN_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/\/admin$/);

    await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_admin_dashboard.png'), fullPage: true });

    // Approve Abay Coffee
    await page.goto('/admin/businesses');
    await page.getByText(`Abay Coffee ${SUFFIX}`).click();
    await page.getByRole('button', { name: 'Approve' }).click();
    await expect(page.getByText('Approved', { exact: true })).toBeVisible();

    // Reject Tana Print
    await page.goto('/admin/businesses');
    await page.getByText(`Tana Print ${SUFFIX}`).click();
    await page.getByRole('button', { name: 'Reject' }).click();
    await page.getByLabel(/Reason/i).fill('Please add your opening hours.');
    await page.getByRole('button', { name: 'Confirm' }).click();
    await expect(page.getByText('Rejected', { exact: true })).toBeVisible();

    // Categories: add, rename, reorder, delete
    await page.goto('/admin/categories');
    const tempCat = `Cat ${SUFFIX}`;
    const renamedCat = `CatRenamed ${SUFFIX}`;
    await page.getByLabel('New category name').fill(tempCat);
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByText(tempCat)).toBeVisible();

    const row = page.locator('.cbh-surface', { hasText: tempCat });
    await row.getByRole('button', { name: 'Rename' }).click();
    await page.getByLabel('Category name', { exact: true }).fill(renamedCat);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText(renamedCat)).toBeVisible();

    // Move up then delete
    const renamedRow = page.locator('.cbh-surface', { hasText: renamedCat });
    await renamedRow.getByRole('button', { name: `Move ${renamedCat} up` }).click();
    await page.locator('.cbh-surface', { hasText: renamedCat }).getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText(renamedCat)).toHaveCount(0);

    // Activity log filters
    await page.goto('/admin/activity');
    await page.getByLabel('Entity type').selectOption('business');
    await page.getByLabel('Action').selectOption('business.approved');
    await expect(page.locator('.cbh-surface').getByText(/business\.approved/).first()).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(server500s).toEqual([]);
  });

  test('Phase 3B (Part 2): Owner creates and edits bookable listings', async ({ page }) => {
    const { pageErrors, server500s } = attachErrorListeners(page);

    await page.goto('/login');
    await page.getByLabel('Email').fill(OWNER1_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill('Password1');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/\/owner$/);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_owner_dashboard.png'), fullPage: true });

    // Create Listing 1 (Service, Bookable)
    await page.goto('/owner/listings/new');
    await page.getByRole('radio', { name: 'Service' }).click();
    await page.getByLabel('Name').fill('Espresso Workshop');
    await page.getByLabel('Price in ETB (optional)').fill('250');
    await page.getByLabel('Price note (optional)').fill('per session');
    await page.getByLabel('Accept booking requests from students').check();
    await page.getByRole('button', { name: 'Create listing' }).click();
    await expect(page.getByRole('heading', { name: 'Edit listing' })).toBeVisible();

    // Edit Listing 1
    await expect(page.getByLabel('Price in ETB (optional)')).toHaveValue('250');
    await page.getByLabel('Price in ETB (optional)').fill('280');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('ETB 280')).toBeVisible();

    // Create Listing 2 (Service, Bookable)
    await page.goto('/owner/listings/new');
    await page.getByRole('radio', { name: 'Service' }).click();
    await page.getByLabel('Name').fill('Quiet Study Table');
    await page.getByLabel('Price in ETB (optional)').fill('100');
    await page.getByLabel('Accept booking requests from students').check();
    await page.getByRole('button', { name: 'Create listing' }).click();
    await expect(page.getByRole('heading', { name: 'Edit listing' })).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(server500s).toEqual([]);
  });

  test('Phase 3A: Student registers, browses, books, cancels, reviews, and checks notifications', async ({ page }) => {
    const { pageErrors, server500s } = attachErrorListeners(page);

    await page.goto('/register?role=student');
    await page.getByLabel('Full name').fill('Selam Student');
    await page.getByLabel('Email').fill(STUDENT1_EMAIL);
    await page.getByLabel('Phone (optional)').fill('+251922334455');
    await page.getByLabel('Password', { exact: true }).fill('Password1');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page).toHaveURL(/\/businesses/);

    // Search & filter marketplace
    await page.getByRole('searchbox').fill(`Abay Coffee ${SUFFIX}`);
    await expect(page.getByRole('heading', { name: `Abay Coffee ${SUFFIX}` })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_marketplace.png'), fullPage: true });

    // Open Business Profile
    await page.getByRole('link', { name: `Abay Coffee ${SUFFIX}` }).click();
    await expect(page.getByRole('heading', { name: `Abay Coffee ${SUFFIX}` })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_business_profile.png'), fullPage: true });

    // Book Espresso Workshop
    await page.getByRole('link', { name: 'Espresso Workshop' }).click();
    await expect(page.getByText('ETB 280')).toBeVisible();
    await page.getByRole('button', { name: 'Request booking' }).click();
    await page.getByLabel('Additional details (optional)').fill('Morning slot please');
    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page.getByText(/Your booking request has been sent/i)).toBeVisible();
    await page.getByRole('button', { name: 'Close', exact: true }).click();

    // Book Quiet Study Table
    await page.getByRole('link', { name: new RegExp(`Back to Abay Coffee ${SUFFIX}`) }).click();
    await page.getByRole('link', { name: 'Quiet Study Table' }).click();
    await page.getByRole('button', { name: 'Request booking' }).click();
    await page.getByRole('button', { name: 'Send request' }).click();
    await page.getByRole('link', { name: 'View my bookings' }).click();

    await expect(page).toHaveURL(/\/my\/bookings/);
    await expect(page.getByText('Espresso Workshop')).toBeVisible();
    await expect(page.getByText('Quiet Study Table')).toBeVisible();

    // Cancel Quiet Study Table booking
    const studyRow = page.locator('article', { hasText: 'Quiet Study Table' });
    await studyRow.getByRole('button', { name: 'Cancel request' }).click();
    await page.locator('.cbh-modal-dialog').getByRole('button', { name: 'Cancel request' }).click();
    await expect(page.locator('article', { hasText: 'Quiet Study Table' }).getByText('Cancelled')).toBeVisible();

    // Submit review on Abay Coffee
    await page.goto('/businesses');
    await page.getByRole('link', { name: `Abay Coffee ${SUFFIX}` }).click();
    await page.getByRole('button', { name: 'Write a review' }).click();
    await page.getByRole('radio', { name: '5 stars' }).click();
    await page.getByLabel('Comment (optional)').fill('Wonderful coffee and friendly service!');
    await page.getByRole('button', { name: 'Submit review' }).click();
    await expect(page.getByText('Wonderful coffee and friendly service!')).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(server500s).toEqual([]);
  });

  test('Phase 3B (Part 3) & 3A (Part 2): Owner accepts booking, Student marks notifications read, Admin moderates review', async ({ page }) => {
    const { pageErrors, server500s } = attachErrorListeners(page);

    // Owner logs in and accepts Espresso Workshop booking
    await page.goto('/login');
    await page.getByLabel('Email').fill(OWNER1_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill('Password1');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/\/owner$/);

    await page.goto('/owner/bookings');
    const bkRow = page.locator('article', { hasText: 'Espresso Workshop' });
    await bkRow.getByRole('button', { name: 'Accept' }).click();
    await expect(bkRow.getByText('Accepted', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Log out' }).click();

    // Student 1 logs in, verifies unread badge, marks all read, verifies badge clears
    await page.goto('/login');
    await page.getByLabel('Email').fill(STUDENT1_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill('Password1');
    await page.getByRole('button', { name: 'Log in' }).click();

    const bell = page.getByRole('link', { name: /Notifications/i });
    await expect(bell).toContainText('1');
    await bell.click();
    await expect(page.getByText('Booking accepted')).toBeVisible();
    await page.getByRole('button', { name: 'Mark all read' }).click();
    await expect(page.getByRole('link', { name: 'Notifications (0 unread)' })).toBeVisible();
    await page.getByRole('button', { name: 'Log out' }).click();

    // Student 2 registers and reports Student 1's review
    await page.goto('/register?role=student');
    await page.getByLabel('Full name').fill('Dawit Reporter');
    await page.getByLabel('Email').fill(STUDENT2_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill('Password1');
    await page.getByRole('button', { name: 'Create account' }).click();
    await page.getByRole('link', { name: `Abay Coffee ${SUFFIX}` }).click();
    await page.getByRole('button', { name: 'Report' }).click();
    await page.getByRole('button', { name: 'Submit report' }).click();
    await expect(page.getByText('Report submitted for moderation.')).toBeVisible();
    await page.getByRole('button', { name: 'Log out' }).click();

    // Admin upholds & hides review, then restores it
    await page.goto('/login');
    await page.getByLabel('Email').fill(ADMIN_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/reviews');
    const repCard = page.locator('.cbh-surface', { hasText: `Abay Coffee ${SUFFIX}` }).first();
    await repCard.getByRole('button', { name: 'Uphold & hide review' }).click();
    await expect(page.getByText('Report upheld and review hidden.')).toBeVisible();

    await page.getByRole('button', { name: 'Upheld' }).click();
    const upheldCard = page.locator('.cbh-surface', { hasText: `Abay Coffee ${SUFFIX}` }).first();
    await upheldCard.getByRole('button', { name: 'Restore review' }).click();
    await expect(page.getByText('Review restored.')).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(server500s).toEqual([]);
  });
});
