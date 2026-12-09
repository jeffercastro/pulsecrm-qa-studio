import { Page } from '@playwright/test';
import { SelfHealingEngine } from '../../src/healing/self-healing-engine.ts';

export interface ClientFormData {
  name: string;
  email: string;
  phone: string;
  company: string;
  industry: string;
  status: 'lead' | 'active' | 'vip' | 'inactive';
  dealValue: string;
}

export class CrmDashboardPage {
  constructor(private page: Page, private healer: SelfHealingEngine) {}

  async searchClients(query: string): Promise<void> {
    await this.healer.fill('[data-testid="search-clients-input"]', query, {
      label: 'Clients Search Input',
      tag: 'input',
      type: 'search',
      ariaLabel: 'Buscar clientes',
      placeholder: 'Buscar cliente, empresa o correo...',
      idHint: 'search-clients',
    });
  }

  async filterByStatus(status: string): Promise<void> {
    await this.healer.selectOption('[data-testid="filter-status-select"]', status, {
      label: 'Status Filter Select',
      tag: 'select',
      ariaLabel: 'Filtrar por estado',
      idHint: 'filter-status',
    });
  }

  async openNewClientModal(): Promise<void> {
    await this.healer.click('[data-testid="btn-new-client"]', {
      label: 'New Client Button',
      tag: 'button',
      text: '+ Nuevo Cliente',
      ariaLabel: 'Nuevo Cliente',
      idHint: 'btn-new-client',
    });
  }

  async fillAndSaveClient(data: ClientFormData): Promise<void> {
    await this.healer.fill('[data-testid="client-name-input"]', data.name, {
      label: 'Client Name Input',
      tag: 'input',
      type: 'text',
      name: 'name',
      ariaLabel: 'Nombre Completo',
      placeholder: 'Ej: Elena Vargas',
      idHint: 'client-name',
    });

    await this.healer.fill('[data-testid="client-email-input"]', data.email, {
      label: 'Client Email Input',
      tag: 'input',
      type: 'email',
      name: 'email',
      ariaLabel: 'Correo del Cliente',
      placeholder: 'elena@empresa.com',
      idHint: 'client-email',
    });

    await this.healer.fill('[data-testid="client-phone-input"]', data.phone, {
      label: 'Client Phone Input',
      tag: 'input',
      type: 'text',
      name: 'phone',
      ariaLabel: 'Teléfono',
      placeholder: '+57 300 000 0000',
      idHint: 'client-phone',
    });

    await this.healer.fill('[data-testid="client-company-input"]', data.company, {
      label: 'Client Company Input',
      tag: 'input',
      type: 'text',
      name: 'company',
      ariaLabel: 'Empresa',
      placeholder: 'Ej: CloudCore S.A.S.',
      idHint: 'client-company',
    });

    await this.healer.fill('[data-testid="client-industry-input"]', data.industry, {
      label: 'Client Industry Input',
      tag: 'input',
      type: 'text',
      name: 'industry',
      ariaLabel: 'Sector',
      placeholder: 'Tecnología, Fintech...',
      idHint: 'client-industry',
    });

    await this.healer.selectOption('[data-testid="client-status-select"]', data.status, {
      label: 'Client Status Select',
      tag: 'select',
      name: 'status',
      ariaLabel: 'Estado del Cliente',
      idHint: 'client-status',
    });

    await this.healer.fill('[data-testid="client-deal-input"]', data.dealValue, {
      label: 'Client Deal Value Input',
      tag: 'input',
      type: 'number',
      name: 'dealValue',
      ariaLabel: 'Valor Deal',
      idHint: 'client-deal',
    });

    await this.healer.click('[data-testid="btn-save-client"]', {
      label: 'Save Client Button',
      tag: 'button',
      type: 'submit',
      text: 'Guardar Cliente',
      ariaLabel: 'Guardar Cliente',
      idHint: 'btn-save-client',
    });
  }

  async logout(): Promise<void> {
    await this.healer.click('[data-testid="btn-logout"]', {
      label: 'Logout Button',
      tag: 'button',
      text: 'Cerrar Sesión',
      ariaLabel: 'Cerrar Sesión',
      idHint: 'btn-logout',
    });
  }
}
