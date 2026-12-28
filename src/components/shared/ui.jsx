import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ArrowLeftRight, Undo2 } from 'lucide-react';
import { ASSET_CATEGORIES } from '../../data/mockData';

export const FAST_EASE = [0.22, 1, 0.36, 1];

export const isComputeCategory = (category) =>
  category === 'CPU' || category === 'Laptop' || category === 'Mac Mini';

export const hasNetworkIdentity = (category) =>
  isComputeCategory(category) || category === 'IP Phone';

export const formatDateTime = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const formatShortDate = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
  }).format(date);
};

export const summarizeHolderAssets = (holderAssets) => {
  if (!holderAssets || holderAssets.length === 0) return 'No assets assigned';

  const grouped = holderAssets.reduce((acc, asset) => {
    if (!acc[asset.category]) acc[asset.category] = [];
    acc[asset.category].push(asset);
    return acc;
  }, {});

  const parts = Object.entries(grouped).map(([category, items]) => {
    if (items.length === 1) return items[0].tagId;
    return `${items.length}× ${category}`;
  });

  return parts.join(', ');
};

export const getNextTagId = (assets, category, extraTags = []) => {
  const prefix = ASSET_CATEGORIES[category]?.prefix || 'AST';
  const pattern = new RegExp(`^${prefix}-(\\d+)$`, 'i');
  const allTags = [
    ...assets.map((asset) => asset.tagId),
    ...extraTags,
  ];
  const maxNumber = allTags.reduce((max, tag) => {
    const match = String(tag || '').match(pattern);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `${prefix}-${String(maxNumber + 1).padStart(3, '0')}`;
};

export const validateTagId = (tagId, category, assets, options = {}) => {
  const { excludeTagId = null, extraExistingTags = [] } = options;
  const normalized = String(tagId || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, level: 'error', message: 'Tag ID is required.' };
  }

  const normalizedExclude = excludeTagId ? excludeTagId.trim().toUpperCase() : null;
  const existingSet = new Set(
    assets
      .map((a) => a.tagId.trim().toUpperCase())
      .filter((t) => t !== normalizedExclude)
  );
  extraExistingTags.forEach((t) => {
    const clean = String(t || '').trim().toUpperCase();
    if (clean) existingSet.add(clean);
  });

  if (existingSet.has(normalized)) {
    return {
      valid: false,
      level: 'error',
      message: `Duplicate Tag ID "${normalized}" already exists.`,
    };
  }

  const expectedPrefix = ASSET_CATEGORIES[category]?.prefix;
  if (expectedPrefix && !normalized.startsWith(`${expectedPrefix}-`)) {
    return {
      valid: true,
      level: 'warning',
      message: `Prefix mismatch: ${category} tags usually start with "${expectedPrefix}-".`,
    };
  }

  return { valid: true, level: 'ok', message: '' };
};

export function StatusBadge({ status }) {
  if (status === 'Assigned') {
    return (
      <span className="badge-assigned whitespace-nowrap">
        <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-status-emerald-text" />
        Assigned
      </span>
    );
  }
  if (status === 'In Stock') {
    return (
      <span className="badge-in-stock whitespace-nowrap">
        <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-status-amber-text" />
        In Stock
      </span>
    );
  }
  return (
    <span className="badge-faulty whitespace-nowrap">
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-status-red-text" />
      Faulty
    </span>
  );
}

export function LogActionBadge({ action }) {
  const styles = {
    Assigned: 'border-status-emerald-border bg-status-emerald-bg text-status-emerald-text',
    Reassigned: 'border-border-strong bg-canvas text-ink',
    Handover: 'border-border-strong bg-canvas text-ink',
    Returned: 'border-status-amber-border bg-status-amber-bg text-status-amber-text',
    Added: 'border-border bg-surface text-ink-muted',
    Updated: 'border-border bg-canvas text-ink-muted',
    'Bulk Import': 'border-border bg-surface text-ink-muted',
  };
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-badge border px-1.5 py-0.5 text-[11px] font-medium ${
        styles[action] || 'border-border bg-canvas text-ink-muted'
      }`}
    >
      {action}
    </span>
  );
}

export function SlideOverDrawer({ isOpen, onClose, title, subtitle, headerExtra, children, maxWidth = 'sm:max-w-lg md:max-w-xl' }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: FAST_EASE }}
            onClick={onClose}
            className="absolute inset-0 bg-black/25 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: FAST_EASE }}
            className={`relative z-10 flex h-full w-full ${maxWidth} flex-col border-l border-border bg-surface shadow-popover`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-6">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold tracking-tight text-ink">{title}</h2>
                {subtitle && <div className="mt-0.5 text-sm text-ink-muted sm:text-xs">{subtitle}</div>}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {headerExtra}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink sm:h-8 sm:w-8"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ModalShell({ isOpen, onClose, title, subtitle, children, maxWidth = 'sm:max-w-lg' }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: FAST_EASE }}
            onClick={onClose}
            className="absolute inset-0 bg-black/25 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: FAST_EASE }}
            className={`relative z-10 flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-popover sm:rounded-card`}
          >
            <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-border-strong sm:hidden" />
            <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="min-w-0">
                <h3 className="text-base font-semibold tracking-tight text-ink">{title}</h3>
                {subtitle && <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink sm:h-8 sm:w-8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ReassignAssetModal({ asset, holders, onClose, onConfirm }) {
  const activeHolders = holders.filter((h) => h.status === 'Active' && h.holderId !== asset?.assignedTo);
  const [selectedHolderId, setSelectedHolderId] = useState(activeHolders[0]?.holderId || '');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (asset) {
      const candidates = holders.filter((h) => h.status === 'Active' && h.holderId !== asset.assignedTo);
      setSelectedHolderId(candidates[0]?.holderId || '');
      setNotes('');
    }
  }, [asset, holders]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!asset || !selectedHolderId) return;
    onConfirm({ tagId: asset.tagId, holderId: selectedHolderId, notes: notes.trim() });
    onClose();
  };

  return (
    <ModalShell
      isOpen={Boolean(asset)}
      onClose={onClose}
      title="Reassign Asset"
      subtitle={asset ? `${asset.tagId} · ${asset.category} — ${asset.brand}` : ''}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reassign-holder" className="mb-1.5 block text-xs font-medium text-ink">
            Assign to Holder
          </label>
          <select
            id="reassign-holder"
            value={selectedHolderId}
            onChange={(e) => setSelectedHolderId(e.target.value)}
            required
            className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          >
            {activeHolders.map((holder) => (
              <option key={holder.holderId} value={holder.holderId}>
                {holder.name} — {holder.department}
                {holder.subTeam ? ` (${holder.subTeam})` : ''}
                {holder.isRoom ? ' [Room]' : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="reassign-notes" className="mb-1.5 block text-xs font-medium text-ink">
            Notes <span className="text-ink-muted">(optional)</span>
          </label>
          <textarea
            id="reassign-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Reason for transfer, dock/charger included, etc."
            className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-outline">
            Cancel
          </button>
          <button type="submit" disabled={!selectedHolderId} className="btn-primary">
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Confirm Reassign
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function ReturnAssetModal({ asset, onClose, onConfirm }) {
  const [returnStatus, setReturnStatus] = useState('In Stock');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (asset) {
      setReturnStatus('In Stock');
      setNotes('');
    }
  }, [asset]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!asset) return;
    onConfirm({ tagId: asset.tagId, status: returnStatus, notes: notes.trim() });
    onClose();
  };

  return (
    <ModalShell
      isOpen={Boolean(asset)}
      onClose={onClose}
      title="Return Asset to Inventory"
      subtitle={asset ? `${asset.tagId} · ${asset.category} — ${asset.brand}` : ''}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className="mb-1.5 block text-xs font-medium text-ink">Condition on Return</span>
          <div className="grid grid-cols-2 gap-2">
            {['In Stock', 'Faulty'].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setReturnStatus(option)}
                className={`rounded-control border px-3 py-2 text-sm font-medium transition-colors ${
                  returnStatus === option
                    ? 'border-ink bg-ink text-white'
                    : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
                }`}
              >
                {option === 'In Stock' ? 'Backup / In Stock' : 'Mark Faulty'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="return-notes" className="mb-1.5 block text-xs font-medium text-ink">
            Return Notes <span className="text-ink-muted">(optional)</span>
          </label>
          <textarea
            id="return-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Condition check, accessories collected, fault description..."
            className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-outline">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            <Undo2 className="h-3.5 w-3.5" />
            Confirm Return
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
