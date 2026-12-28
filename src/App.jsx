import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Building2,
  Package,
  FileSpreadsheet,
  RotateCcw,
} from 'lucide-react';
import { InventoryProvider, useInventory } from './context/InventoryContext';
import DashboardView from './components/DashboardView';
import DepartmentsView from './components/DepartmentsView';
import InventoryView from './components/InventoryView';
import ImportExportView from './components/ImportExportView';
import { FAST_EASE } from './components/shared/ui';

const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'import-export', label: 'Import / Export', icon: FileSpreadsheet },
];

function AppShell() {
  const { resetDemo } = useInventory();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState('All');

  const handleNavigateInventory = (status = 'All') => {
    setInventoryStatusFilter(status);
    setActiveTab('inventory');
  };

  const handleReset = () => {
    resetDemo();
    setInventoryStatusFilter('All');
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      {/* Glassmorphic Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E7E5E0]/80 bg-[#F8F6F1]/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="flex shrink-0 items-center gap-2.5 text-left focus-visible:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-badge bg-ink font-mono text-xs font-semibold text-white">
              SL
            </span>
            <span className="text-sm font-semibold tracking-tight text-ink sm:text-base">
              Support Logs
            </span>
          </button>

          {/* Tablet / Desktop Navigation Tabs */}
          <nav
            aria-label="Primary"
            className="hidden h-full items-center gap-1 sm:flex"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex h-full shrink-0 items-center gap-2 px-3.5 text-sm font-medium transition-colors ${
                    isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="whitespace-nowrap">{tab.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="activeNavTab"
                      transition={{ duration: 0.18, ease: FAST_EASE }}
                      className="absolute inset-x-2 bottom-0 h-[2px] rounded-t-full bg-ink"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Utility action */}
          <button
            type="button"
            onClick={handleReset}
            className="btn-outline shrink-0 px-2.5 py-1.5 text-xs sm:px-3 sm:text-sm"
            title="Restore initial demo dataset"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
            <span className="hidden md:inline"> Demo</span>
          </button>
        </div>

        {/* Mobile Scrollable Compact Tab Strip (< 640px) */}
        <nav
          aria-label="Mobile Navigation"
          className="flex items-center gap-1 overflow-x-auto border-t border-[#E7E5E0]/70 px-3 sm:hidden"
        >
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'text-ink' : 'text-ink-muted'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="activeNavTabMobile"
                    transition={{ duration: 0.18, ease: FAST_EASE }}
                    className="absolute inset-x-2 bottom-0 h-[2px] rounded-t-full bg-ink"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: FAST_EASE }}
          >
            {activeTab === 'dashboard' && (
              <DashboardView onNavigateInventory={handleNavigateInventory} />
            )}
            {activeTab === 'departments' && <DepartmentsView />}
            {activeTab === 'inventory' && (
              <InventoryView
                statusFilter={inventoryStatusFilter}
                onStatusFilterChange={setInventoryStatusFilter}
              />
            )}
            {activeTab === 'import-export' && <ImportExportView />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <InventoryProvider>
      <AppShell />
    </InventoryProvider>
  );
}
