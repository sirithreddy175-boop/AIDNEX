import React from 'react';
import {
  LayoutDashboard,
  AlertTriangle,
  ClipboardList,
  Warehouse,
  Truck,
  Route,
  Bot,
  PackageCheck,
  ShieldAlert,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from '../../data/simulatedData';
import type { NavRouteId } from '../../types/dashboard';

interface SidebarProps {
  activeRoute: NavRouteId;
  onSelectRoute: (route: NavRouteId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const ROUTE_ICONS: Record<NavRouteId, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  incidents: AlertTriangle,
  'relief-requests': ClipboardList,
  'supply-network': Warehouse,
  fleet: Truck,
  routes: Route,
  'ai-swarm': Bot,
  'delivery-tracking': PackageCheck,
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onSelectRoute,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (id: NavRouteId) => {
    onSelectRoute(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-950 text-slate-100 transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-900 text-white ring-1 ring-blue-700/60">
              <ShieldAlert className="h-5 w-5 text-red-400" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-wider text-white">AIDNEX</div>
              <div className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
                Command Centre
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary Navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Operations
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = ROUTE_ICONS[item.id];
            const isActive = activeRoute === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-900/80 text-white ring-1 ring-blue-700/70'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-red-400' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      item.id === 'incidents'
                        ? 'bg-red-600/20 text-red-300 ring-1 ring-red-500/30'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Status */}
        <div className="border-t border-slate-800 p-4">
          <div className="rounded-lg bg-slate-900/90 p-3 ring-1 ring-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">System Mode</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Foundation
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Simulated data active. Firebase, Gemini &amp; Maps pending.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
