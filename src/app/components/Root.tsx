import { Outlet, useNavigate, useLocation } from 'react-router';
import { useNiko } from '../context/NikoContext';
import { Button } from './ui/button';
import { 
  Bluetooth, 
  Activity, 
  LayoutDashboard, 
  MapPin, 
  Cloud,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';

export function Root() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isConnected } = useNiko();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Conectar', icon: Bluetooth },
    { path: '/status', label: 'Status', icon: Activity, requiresConnection: true },
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, requiresConnection: true },
    { path: '/routes', label: 'Rotas', icon: MapPin },
    { path: '/sync', label: 'Sincronizar', icon: Cloud },
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 text-white p-2 rounded-lg">
                <Activity className="size-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold">Monitoramento Veicular</h1>
                <p className="text-xs text-muted-foreground">
                  {isConnected ? 'Conectado' : 'Desconectado'}
                </p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                const isDisabled = item.requiresConnection && !isConnected;

                return (
                  <Button
                    key={item.path}
                    variant={isActive ? 'default' : 'ghost'}
                    onClick={() => handleNavigation(item.path)}
                    disabled={isDisabled}
                    className="gap-2"
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </Button>
                );
              })}
            </nav>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-white">
            <nav className="px-4 py-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                const isDisabled = item.requiresConnection && !isConnected;

                return (
                  <Button
                    key={item.path}
                    variant={isActive ? 'default' : 'ghost'}
                    onClick={() => handleNavigation(item.path)}
                    disabled={isDisabled}
                    className="w-full justify-start gap-2"
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </Button>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main>
        <Outlet />
      </main>
    </div>
  );
}
