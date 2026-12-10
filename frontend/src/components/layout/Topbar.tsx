import React, { useState } from 'react';
import { Bell, Menu, User, Radio } from 'lucide-react';
import { SIMULATED_NOTIFICATIONS } from '../../data/simulatedData';

interface TopbarProps {
  pageTitle: string;
  onOpenMobileMenu: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ pageTitle, onOpenMobileMenu }) => {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-lg font-semibold text-slate-900">{pageTitle}</h1>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200 sm:inline-flex">
          <Radio className="h-3.5 w-3.5 text-amber-600" />
          Simulated Data
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            aria-label="Notifications"
            aria-expanded={showNotifications}
          >
            <Bell className="h-4 w-4" />
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
              {SIMULATED_NOTIFICATIONS.length}
            </span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
              <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Alerts (Simulated)
                </span>
                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs font-medium text-blue-800 hover:underline"
                >
                  Close
                </button>
              </div>
              <div className="space-y-2">
                {SIMULATED_NOTIFICATIONS.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-lg border border-slate-100 bg-slate-50 p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900">
                        {n.title}
                      </span>
                      <span className="text-[11px] text-slate-400">{n.time}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{n.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-900 text-white">
            <User className="h-4 w-4" />
          </div>
          <div className="hidden text-left sm:block">
            <div className="text-xs font-semibold text-slate-900">Ops Coordinator</div>
            <div className="text-[11px] text-slate-500">Central Command</div>
          </div>
        </div>
      </div>
    </header>
  );
};
