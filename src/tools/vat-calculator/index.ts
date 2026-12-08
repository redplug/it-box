import { ReceiptTax } from '@vicons/tabler';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.vat-calculator.title'),
  path: '/vat-calculator',
  description: translate('tools.vat-calculator.description'),
  keywords: ['vat-calculator', '계산기'],
  component: () => import('./vat-calculator.vue'),
  icon: ReceiptTax,
  createdAt: new Date('2026-12-08'),
});
