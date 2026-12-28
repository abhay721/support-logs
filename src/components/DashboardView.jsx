import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Box,
  CheckCircle2,
  PackageOpen,
  AlertTriangle,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import { ASSET_CATEGORIES, DEPARTMENTS } from '../data/mockData';
import { useInventory } from '../context/InventoryContext';
import { FAST_EASE, LogActionBadge, formatDateTime } from './shared/ui';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-control border border-border bg-surface px-3 py-2 shadow-popover">
      <p className="mb-1.5 text-xs font-semibold text-ink">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-ink-muted">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-medium text-ink">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardView({ onNavigateInventory }) {
  const { assets, holders, assignmentLogs } = useInventory();

  const kpis = useMemo(() => {
    const total = assets.length;
    const assigned = assets.filter((a) => a.status === 'Assigned').length;
    const inStock = assets.filter((a) => a.status === 'In Stock').length;
    const faulty = assets.filter((a) => a.status === 'Faulty').length;

    const categoryNames = Object.keys(ASSET_CATEGORIES);
    const lowStockCategories = categoryNames.filter(
      (cat) => assets.filter((a) => a.category === cat && a.status === 'In Stock').length < 2
    );

    return { total, assigned, inStock, faulty, lowStockCategories };
  }, [assets]);

  const categoryChartData = useMemo(() => {
    return Object.keys(ASSET_CATEGORIES).map((category) => {
      const items = assets.filter((a) => a.category === category);
      return {
        name: category === 'Business Phone' ? 'Biz Phone' : category,
        Assigned: items.filter((a) => a.status === 'Assigned').length,
        'In Stock': items.filter((a) => a.status === 'In Stock').length,
        Faulty: items.filter((a) => a.status === 'Faulty').length,
      };
    });
  }, [assets]);

  const recentLogs = useMemo(() => assignmentLogs.slice(0, 6), [assignmentLogs]);

  const kpiCards = [
    {
      label: 'Total Assets',
      value: kpis.total,
      hint: 'View full inventory',
      statusFilter: 'All',
      icon: Box,
      accent: 'text-ink',
    },
    {
      label: 'Assigned',
      value: kpis.assigned,
      hint: `${kpis.total ? Math.round((kpis.assigned / kpis.total) * 100) : 0}% utilization`,
      statusFilter: 'Assigned',
      icon: CheckCircle2,
      accent: 'text-status-emerald-text',
    },
    {
      label: 'Backup / In Stock',
      value: kpis.inStock,
      hint:
        kpis.lowStockCategories.length > 0
          ? `${kpis.lowStockCategories.length} categories < 2 backup`
          : 'Healthy buffer across categories',
      statusFilter: 'In Stock',
      icon: PackageOpen,
      accent: 'text-status-amber-text',
      hasLowStockWarning: kpis.lowStockCategories.length > 0,
    },
    {
      label: 'Faulty',
      value: kpis.faulty,
      hint: kpis.faulty > 0 ? 'Needs repair or RMA' : 'No faulty items',
      statusFilter: 'Faulty',
      icon: AlertTriangle,
      accent: 'text-status-red-text',
    },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">Dashboard</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Live snapshot across {DEPARTMENTS.length} departments and {holders.length} holders.
          </p>
        </div>
        {kpis.lowStockCategories.length > 0 && (
          <div className="inline-flex w-fit max-w-full items-center gap-2 rounded-control border border-status-amber-border bg-status-amber-bg px-3 py-1.5 text-xs text-status-amber-text sm:text-sm">
            <span className="h-2 w-2 shrink-0 rounded-full bg-status-amber-text" />
            <span className="truncate">
              Low backup (&lt;2):{' '}
              <span className="font-medium">
                {kpis.lowStockCategories.slice(0, 3).join(', ')}
                {kpis.lowStockCategories.length > 3
                  ? ` +${kpis.lowStockCategories.length - 3} more`
                  : ''}
              </span>
            </span>
          </div>
        )}
      </div>

      {/* 4 Clickable KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.label}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: index * 0.045, ease: FAST_EASE }}
              onClick={() => onNavigateInventory(card.statusFilter)}
              className="surface-card-interactive group flex flex-col justify-between p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-medium text-ink-muted">
                  <Icon className={`h-4 w-4 shrink-0 ${card.accent}`} />
                  <span className="truncate">{card.label}</span>
                  {card.hasLowStockWarning && (
                    <span
                      title={`Low stock (<2): ${kpis.lowStockCategories.join(', ')}`}
                      className="inline-flex h-2 w-2 shrink-0 rounded-full bg-amber-500 ring-2 ring-amber-100"
                    />
                  )}
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-subtle transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
              </div>

              <div className="mt-4">
                <p className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-ink">
                  {card.value}
                </p>
                <p className="mt-1 text-sm text-ink-muted">{card.hint}</p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Category Stacked Bar Chart (7 cols) + Recent Activity Feed (5 cols) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="surface-card min-w-0 p-5 xl:col-span-7">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-ink">Assets by Category</h2>
              <p className="text-sm text-ink-muted">Stacked status breakdown across all series</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted sm:text-sm">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#111111]" /> Assigned
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" /> In Stock
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" /> Faulty
              </span>
            </div>
          </div>
          <div className="w-full min-w-0">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryChartData} margin={{ top: 8, right: 8, left: -18, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#6B6862', fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: '#E7E5E0' }}
                  angle={-30}
                  textAnchor="end"
                  height={56}
                  interval={0}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#6B6862', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(17,17,17,0.03)' }} />
                <Bar dataKey="Assigned" stackId="a" fill="#111111" maxBarSize={36} />
                <Bar dataKey="In Stock" stackId="a" fill="#D97706" maxBarSize={36} />
                <Bar dataKey="Faulty" stackId="a" fill="#DC2626" radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="surface-card flex min-w-0 flex-col overflow-hidden xl:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-ink-muted" />
              <h2 className="text-base font-semibold tracking-tight text-ink">Recent Activity</h2>
            </div>
            <span className="font-mono text-xs tabular-nums text-ink-muted">Latest {recentLogs.length}</span>
          </div>

          <ul className="flex-1 divide-y divide-border">
            {recentLogs.map((log) => (
              <li
                key={log.logId}
                className="flex flex-col gap-1.5 px-5 py-3.5 text-sm transition-colors hover:bg-canvas/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 rounded-badge border border-border bg-canvas px-2 py-0.5 font-mono text-xs font-medium text-ink">
                      {log.tagId}
                    </span>
                    <LogActionBadge action={log.action} />
                  </div>
                  <span className="font-mono text-xs tabular-nums text-ink-muted">
                    {formatDateTime(log.timestamp)}
                  </span>
                </div>
                <p className="truncate text-sm text-ink">
                  <span className="font-medium">{log.holderName}</span>
                  <span className="text-ink-muted"> · {log.department}</span>
                </p>
                {log.notes && (
                  <p className="line-clamp-1 text-xs text-ink-muted">{log.notes}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
