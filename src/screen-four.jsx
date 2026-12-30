import { ScreenPlaceholder } from './screen-placeholder.jsx';

export function ScreenFour({ data }) {
  return <ScreenPlaceholder
    title={data?.title || 'SCREEN 4'}
    message={data?.message || 'This screen will be added in a future sprint.'}
    previous={{ href: '/screen/3', label: 'Back to Screen 3' }}
    next={{ href: '/', label: 'Back to the cover' }}
  />;
}
