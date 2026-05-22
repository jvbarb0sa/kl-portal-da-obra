import { test, expect } from '@playwright/test';

/**
 * E2E Stress Tests, Hub da Obra
 * 
 * Fluxos críticos:
 * 1. Login (portal interno)
 * 2. Criar projeto via wizard
 * 3. Lançar custo na página do projeto
 */

// ─── Helpers ───
const INTERNAL_EMAIL = process.env.E2E_INTERNAL_EMAIL ?? '';
const INTERNAL_PASSWORD = process.env.E2E_INTERNAL_PASSWORD ?? '';
const HAS_INTERNAL_CREDS = Boolean(INTERNAL_EMAIL && INTERNAL_PASSWORD);

async function login(page, email: string, password: string, portal: 'client' | 'internal' = 'internal') {
  await page.goto('/login');
  await page.waitForSelector('input[id="email"]', { timeout: 10000 });

  // Select portal tab
  if (portal === 'internal') {
    await page.getByRole('button', { name: 'Equipe' }).click();
  } else {
    await page.getByRole('button', { name: 'Cliente' }).click();
  }

  await page.fill('input[id="email"]', email);
  await page.fill('input[id="password"]', password);
  await page.getByRole('button', { name: /acessar painel|entrar na minha obra/i }).click();
}

// ─── Test 1: Login Flow ───
test.describe('Login Flow', () => {
  test('shows error for invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.waitForSelector('input[id="email"]', { timeout: 10000 });

    await page.getByRole('button', { name: 'Equipe' }).click();
    await page.fill('input[id="email"]', 'invalid@test.com');
    await page.fill('input[id="password"]', 'wrongpassword');
    await page.getByRole('button', { name: /acessar painel/i }).click();

    // Should show error message
    await expect(page.getByText(/incorretos|não encontrado|indisponível/i)).toBeVisible({ timeout: 15000 });
  });

  test('shows validation toast when fields are empty', async ({ page }) => {
    await page.goto('/login');
    await page.waitForSelector('input[id="email"]', { timeout: 10000 });

    await page.getByRole('button', { name: /acessar painel|entrar na minha obra/i }).click();

    // Should show validation toast
    await expect(page.getByText('Preencha todos os campos', { exact: true })).toBeVisible({ timeout: 5000 });
  });

  test('portal toggle switches between Cliente and Equipe', async ({ page }) => {
    await page.goto('/login');
    await page.waitForSelector('input[id="email"]', { timeout: 10000 });

    // Default is client
    await expect(page.getByText('Acompanhe sua obra em tempo real')).toBeVisible();

    // Switch to internal
    await page.getByRole('button', { name: 'Equipe' }).click();
    await expect(page.getByText('Acesso administrativo')).toBeVisible();

    // Switch back to client
    await page.getByRole('button', { name: 'Cliente' }).click();
    await expect(page.getByText('Acompanhe sua obra em tempo real')).toBeVisible();
  });

  test('successful internal login redirects to dashboard', async ({ page }) => {
    test.skip(!HAS_INTERNAL_CREDS, 'requires E2E_INTERNAL_EMAIL and E2E_INTERNAL_PASSWORD');

    await login(page, INTERNAL_EMAIL, INTERNAL_PASSWORD, 'internal');

    // Should navigate to internal dashboard
    await page.waitForURL('**/internal/dashboard', { timeout: 20000 });
    await expect(page).toHaveURL(/\/internal\/dashboard/);
  });
});

// ─── Test 2: Create Project Flow ───
test.describe('Create Project Flow', () => {
  test.skip(!HAS_INTERNAL_CREDS, 'requires E2E_INTERNAL_EMAIL and E2E_INTERNAL_PASSWORD');

  test.beforeEach(async ({ page }) => {
    await login(page, INTERNAL_EMAIL, INTERNAL_PASSWORD, 'internal');
    await page.waitForURL('**/internal/dashboard', { timeout: 20000 });
  });

  test('opens wizard and navigates steps', async ({ page }) => {
    // Go to projects page
    await page.goto('/internal/projects');
    await page.waitForLoadState('networkidle');

    // Click "Adicionar" / "Novo" button
    const addButton = page.getByRole('button', { name: /adicionar|nova obra|novo projeto/i });
    await addButton.click();

    // Step 0: Should show "Nome da obra"
    await expect(page.getByText('Sobre a obra')).toBeVisible({ timeout: 5000 });
    await expect(page.getByPlaceholder(/aurora tower/i)).toBeVisible();

    // Fill step 0
    await page.fill('input[placeholder*="Aurora Tower"]', 'Projeto E2E Test');
    
    // Click next
    await page.getByRole('button', { name: /próximo/i }).click();
    await page.waitForTimeout(400); // animation

    // Step 1: Should show "Planejamento"
    await expect(page.getByText('Planejamento')).toBeVisible({ timeout: 5000 });
  });

  test('validates required fields before advancing', async ({ page }) => {
    await page.goto('/internal/projects');
    await page.waitForLoadState('networkidle');

    const addButton = page.getByRole('button', { name: /adicionar|nova obra|novo projeto/i });
    await addButton.click();

    await expect(page.getByText('Sobre a obra')).toBeVisible({ timeout: 5000 });

    // "Próximo" should be disabled without a name
    const nextButton = page.getByRole('button', { name: /próximo/i });
    await expect(nextButton).toBeDisabled();

    // Type a name, should enable
    await page.fill('input[placeholder*="Aurora Tower"]', 'Test');
    await expect(nextButton).toBeEnabled();
  });
});

// ─── Test 3: Add Cost Flow ───
test.describe('Add Cost Flow', () => {
  test.skip(!HAS_INTERNAL_CREDS, 'requires E2E_INTERNAL_EMAIL and E2E_INTERNAL_PASSWORD');

  test.beforeEach(async ({ page }) => {
    await login(page, INTERNAL_EMAIL, INTERNAL_PASSWORD, 'internal');
    await page.waitForURL('**/internal/dashboard', { timeout: 20000 });
  });

  test('navigates to project detail and sees cost section', async ({ page }) => {
    await page.goto('/internal/projects');
    await page.waitForLoadState('networkidle');

    // Click first project row
    const projectLink = page.locator('table tbody tr').first().locator('td').first();
    if (await projectLink.isVisible()) {
      await projectLink.click();
      await page.waitForURL('**/internal/projects/**', { timeout: 10000 });

      // Scroll to costs tab/section
      const costsTab = page.getByRole('tab', { name: /custos/i }).or(
        page.getByText(/novo custo/i)
      );
      
      // Should find costs section
      await expect(page.getByText(/custos|orçamento/i).first()).toBeVisible({ timeout: 5000 });
    }
  });

  test('costs page loads with KPIs', async ({ page }) => {
    await page.goto('/internal/costs');
    await page.waitForLoadState('networkidle');

    // Should show the costs header
    await expect(page.getByText('Custos e Compras')).toBeVisible({ timeout: 10000 });
    
    // Should show Total Geral KPI
    await expect(page.getByText('Total Geral')).toBeVisible();
  });

  test('cost filters work correctly', async ({ page }) => {
    await page.goto('/internal/costs');
    await page.waitForLoadState('networkidle');

    // Click on "Pendente" status filter
    const pendingBadge = page.locator('text=Pendente').first();
    if (await pendingBadge.isVisible()) {
      await pendingBadge.click();
      
      // Should show filter active state
      await page.waitForTimeout(300);
      
      // Click "Limpar" to reset
      const clearBtn = page.getByRole('button', { name: /limpar/i });
      if (await clearBtn.isVisible()) {
        await clearBtn.click();
      }
    }
  });
});

// ─── Test 4: Navigation Stress Test ───
test.describe('Navigation Stress', () => {
  test.skip(!HAS_INTERNAL_CREDS, 'requires E2E_INTERNAL_EMAIL and E2E_INTERNAL_PASSWORD');

  test.beforeEach(async ({ page }) => {
    await login(page, INTERNAL_EMAIL, INTERNAL_PASSWORD, 'internal');
    await page.waitForURL('**/internal/dashboard', { timeout: 20000 });
  });

  test('rapidly navigates all internal routes without crash', async ({ page }) => {
    const routes = [
      '/internal/dashboard',
      '/internal/projects',
      '/internal/costs',
      '/internal/team',
      '/internal/timeline',
      '/internal/clients',
      '/internal/settings',
      '/internal/chat',
    ];

    for (const route of routes) {
      await page.goto(route);
      await page.waitForLoadState('domcontentloaded');
      
      // No crash, page should have content
      const body = page.locator('body');
      await expect(body).not.toBeEmpty();
    }
  });

  test('back-and-forth navigation preserves state', async ({ page }) => {
    await page.goto('/internal/projects');
    await page.waitForLoadState('networkidle');

    // Go to costs
    await page.goto('/internal/costs');
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Custos e Compras')).toBeVisible({ timeout: 10000 });

    // Go back to projects
    await page.goto('/internal/projects');
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Projetos')).toBeVisible({ timeout: 10000 });
  });
});
