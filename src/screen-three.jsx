import { ScreenPlaceholder } from './screen-placeholder.jsx';

export function ScreenThree({ data }) {
  return <ScreenPlaceholder
    title={data?.title || 'SCREEN 3'}
    message={data?.message || 'This screen will be added in a future sprint.'}
    previous={{ href: '/screen/2', label: 'Back to Screen 2' }}
    next={{ href: '/screen/4', label: 'Continue to Screen 4' }}
  />;
}
