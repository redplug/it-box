import { Typography } from '@vicons/tabler';
import { defineTool } from '../tool';
import { textUtilities } from './utilities';
import { translate } from '@/plugins/i18n.plugin';

export const textUtilityTools = Object.keys(textUtilities).map(slug => defineTool({
  name: translate(`tools.${slug}.title`),
  description: translate(`tools.${slug}.description`),
  path: `/${slug}`,
  keywords: slug.split('-'),
  component: () => import('./TextUtility.vue'),
  icon: Typography,
}));
