import { Page } from '@playwright/test';
import { SelfHealingEngine } from '../../src/healing/self-healing-engine.ts';

export class LoginPage {
  constructor(private page: Page, private healer: SelfHealingEngine) {}

  async goto(uiVersion: 'v1' | 'v2' = 'v1'): Promise<void> {
    await this.page.goto(uiVersion === 'v2' ? '/login?ui_version=v2' : '/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.healer.fill('[data-testid="login-email-input"]', email, {
      label: 'Login Email Input',
      tag: 'input',
      type: 'email',
      name: 'email',
      ariaLabel: 'Correo Electrónico',
      placeholder: 'admin@pulsecrm.io',
      idHint: 'login-email',
    });

    await this.healer.fill('[data-testid="login-password-input"]', password, {
      label: 'Login Password Input',
      tag: 'input',
      type: 'password',
      name: 'password',
      ariaLabel: 'Contraseña',
      placeholder: 'Ingresa tu contraseña',
      idHint: 'login-password',
    });

    await this.healer.click('[data-testid="login-submit-btn"]', {
      label: 'Login Submit Button',
      tag: 'button',
      type: 'submit',
      text: 'Iniciar Sesión',
      ariaLabel: 'Iniciar Sesión',
      idHint: 'btn-login',
    });
  }
}
