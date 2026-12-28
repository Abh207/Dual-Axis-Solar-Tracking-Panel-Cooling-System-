import { AppFooter } from './AppFooter';
import { AppHeader } from './AppHeader';
import { DemoModeBanner } from '../common/DemoModeBanner';

export function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-solar-bg text-solar-white">
      <AppHeader />
      <DemoModeBanner />
      <main className="flex-1">{children}</main>
      <AppFooter />
    </div>
  );
}
