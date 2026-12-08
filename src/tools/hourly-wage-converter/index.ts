import { Clock } from '@vicons/tabler';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.hourly-wage-converter.title'),
  path: '/hourly-wage-converter',
  description: translate('tools.hourly-wage-converter.description'),
  keywords: ['hourly-wage-converter', '계산기'],
  component: () => import('./hourly-wage-converter.vue'),
  icon: Clock,
  createdAt: new Date('2026-12-08'),
});
