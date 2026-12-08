import { Home } from '@vicons/tabler';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.area-pyeong-converter.title'),
  path: '/area-pyeong-converter',
  description: translate('tools.area-pyeong-converter.description'),
  keywords: ['area-pyeong-converter', '계산기'],
  component: () => import('./area-pyeong-converter.vue'),
  icon: Home,
  createdAt: new Date('2026-12-08'),
});
