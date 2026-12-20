import { expect, test } from '@playwright/test';

test('publishes a showcase, reloads it and discovers it by its open skills', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/profile?publish=1');
  await expect(page.getByRole('heading', { name: 'Publish a project showcase' })).toBeVisible();
  await page.getByPlaceholder('e.g. Campus Energy Telemetry').fill('Student Weather Dashboard');
  await page.getByPlaceholder('e.g. Real-time telemetry and student rewards for campus recycling').fill('A frontend dashboard for campus weather');
  await page.getByPlaceholder('React, TypeScript, PostgreSQL').fill('React');
  await page.getByRole('button', { name: 'Analyze skill gaps' }).click();
  await expect(page.getByText('Rule-based suggestions')).toBeVisible();
  await page.getByRole('button', { name: '+ Add role', exact: true }).first().click();
  await page.getByRole('button', { name: 'Publish showcase →' }).click();
  await expect(page).toHaveURL(/\/projects\/student-weather-dashboard-/);
  await expect(page.getByRole('heading', { name: 'Student Weather Dashboard' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Student Weather Dashboard' })).toBeVisible();
  await page.goto('/explore?filter=Open%20Gaps&q=Student%20Weather');
  await expect(page.getByText('Student Weather Dashboard', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('submits and reviews a collaboration request and manages a claimed task', async ({ page }) => {
  await page.goto('/projects/campus-recycling');
  await page.getByRole('button', { name: /apply for role/i }).click();
  await page.getByPlaceholder('Share what you want to help build or ship...').fill('I can contribute an accessible interface.');
  await page.getByRole('button', { name: 'Submit application →' }).click();
  await expect(page.getByText(/Collaboration request submitted/)).toBeVisible();
  await page.goto('/dashboard');
  const request = page.locator('div.space-y-4.rounded-3xl').filter({ hasText: 'I can contribute an accessible interface.' });
  await request.getByRole('button', { name: /Approve/ }).click();
  await expect(request.getByText('approved', { exact: true })).toBeVisible();
  await page.goto('/projects/campus-recycling');
  await page.getByRole('button', { name: /Starter Tasks/ }).click();
  await page.getByRole('button', { name: 'Claim task' }).first().click();
  await expect(page.getByText(/✓ claimed/i)).toBeVisible();
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Mark merged' }).click();
  await expect(page.getByText('No claimed tasks to review.')).toBeVisible();
});
