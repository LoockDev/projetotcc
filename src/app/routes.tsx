import { createBrowserRouter } from 'react-router';
import { Root } from './components/Root';
import { ConnectBluetooth } from './components/ConnectBluetooth';
import { ModuleStatus } from './components/ModuleStatus';
import { Dashboard } from './components/Dashboard';
import { RoutesList } from './components/RoutesList';
import { RouteDetails } from './components/RouteDetails';
import { Sync } from './components/Sync';
import { NikoProvider } from './context/NikoContext';

function RootWithProvider() {
  return (
    <NikoProvider>
      <Root />
    </NikoProvider>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootWithProvider,
    children: [
      { index: true, Component: ConnectBluetooth },
      { path: 'status', Component: ModuleStatus },
      { path: 'dashboard', Component: Dashboard },
      { path: 'routes', Component: RoutesList },
      { path: 'routes/:id', Component: RouteDetails },
      { path: 'sync', Component: Sync },
    ],
  },
]);