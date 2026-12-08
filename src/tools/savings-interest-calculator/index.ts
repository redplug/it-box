import { ChartBar } from '@vicons/tabler';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.savings-interest-calculator.title'),
  path: '/savings-interest-calculator',
  description: translate('tools.savings-interest-calculator.description'),
  keywords: ['savings-interest-calculator', '계산기'],
  component: () => import('./savings-interest-calculator.vue'),
  icon: ChartBar,
  createdAt: new Date('2026-12-08'),
});
