import { Outlet } from 'react-router-dom';
import { AppHeader } from './AppHeader';
import { NavigationProvider } from '@/navigation/navigation-context';
import { RouteScrollManager } from '@/navigation/scroll-manager';
import { RouteFocusManager } from '@/navigation/focus-manager';
import { UnsavedChangesGuard } from '@/navigation/unsaved-changes-guard';
import { RouteTransition } from '@/navigation/route-transitions';
import { NavigationProgress } from '@/navigation/NavigationProgress';
import { NavigationDebugPanel } from '@/navigation/navigation-debug';

function ShellInner() {
  return (
    <div className="min-h-screen overflow-x-clip bg-white">
      <div className="relative">
        <AppHeader />
        <NavigationProgress />
      </div>
      <RouteScrollManager />
      <RouteFocusManager />
      <UnsavedChangesGuard />
      <NavigationDebugPanel />
      <main>
        <RouteTransition>
          <Outlet />
        </RouteTransition>
      </main>
    </div>
  );
}

export function WorkspaceShell() {
  return (
    <NavigationProvider>
      <ShellInner />
    </NavigationProvider>
  );
}

/** @deprecated use WorkspaceShell */
export const AppShell = WorkspaceShell;
