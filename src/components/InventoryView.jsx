import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  ArrowLeftRight,
  Undo2,
  History,
  Cpu,
  Wifi,
  X,
  Pencil,
  AlertCircle,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { ASSET_CATEGORIES, ASSET_STATUSES } from '../data/mockData';
import { useInventory } from '../context/InventoryContext';
import {
  LogActionBadge,
  ModalShell,
  ReassignAssetModal,
  ReturnAssetModal,
  SlideOverDrawer,
  StatusBadge,
  formatDateTime,
  getNextTagId,
  hasNetworkIdentity,
  isComputeCategory,
  validateTagId,
} from './shared/ui';

const CATEGORY_LIST = Object.keys(ASSET_CATEGORIES);

function AssetFormModal({ isOpen, editingAsset, onClose, assets, holders, onAdd, onUpdate }) {
  const isEditing = Boolean(editingAsset);
  const activeHolders = useMemo(
    () => holders.filter((h) => h.status === 'Active'),
    [holders]
  );

  const [category, setCategory] = useState('Laptop');
  const [tagId, setTagId] = useState('');
  const [brand, setBrand] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [status, setStatus] = useState('In Stock');
  const [systemName, setSystemName] = useState('');
  const [macAddress, setMacAddress] = useState('');
  const [processor, setProcessor] = useState('');
  const [ram, setRam] = useState('');
  const [storage, setStorage] = useState('');
  const [gpu, setGpu] = useState('');
  const [notes, setNotes] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingAsset) {
      setCategory(editingAsset.category);
      setTagId(editingAsset.tagId);
      setBrand(editingAsset.brand || '');
      setAssignedTo(editingAsset.assignedTo || '');
      setStatus(editingAsset.status || 'In Stock');
      setSystemName(editingAsset.systemName || '');
      setMacAddress(editingAsset.macAddress || '');
      setProcessor(editingAsset.processor || '');
      setRam(editingAsset.ram || '');
      setStorage(editingAsset.storage || '');
      setGpu(editingAsset.gpu || '');
      setNotes(editingAsset.notes || '');
      setSubmitError('');
    } else {
      setCategory('Laptop');
      setTagId(getNextTagId(assets, 'Laptop'));
      setBrand('');
      setAssignedTo('');
      setStatus('In Stock');
      setSystemName('');
      setMacAddress('');
      setProcessor('');
      setRam('');
      setStorage('');
      setGpu('');
      setNotes('');
      setSubmitError('');
    }
  }, [isOpen, editingAsset, assets]);

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    if (!isEditing) {
      setTagId(getNextTagId(assets, nextCategory));
    }
  };

  const tagValidation = useMemo(
    () =>
      validateTagId(tagId, category, assets, {
        excludeTagId: editingAsset?.tagId || null,
      }),
    [tagId, category, assets, editingAsset]
  );

  const showCompute = isComputeCategory(category);
  const showNetwork = hasNetworkIdentity(category);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!tagValidation.valid) {
      setSubmitError(tagValidation.message);
      return;
    }
    if (!brand.trim()) {
      setSubmitError('Brand / Model is required.');
      return;
    }

    const normalizedTag = tagId.trim().toUpperCase();
    const payload = {
      tagId: normalizedTag,
      category,
      brand: brand.trim(),
      systemName: showNetwork ? systemName.trim() || null : null,
      macAddress: showNetwork ? macAddress.trim() || null : null,
      processor: showCompute ? processor.trim() || null : null,
      ram: showCompute ? ram.trim() || null : null,
      storage: showCompute ? storage.trim() || null : null,
      gpu: showCompute ? gpu.trim() || null : null,
      status: assignedTo ? 'Assigned' : status === 'Assigned' ? 'In Stock' : status,
      assignedTo: assignedTo || null,
      notes: notes.trim(),
    };

    if (isEditing) {
      onUpdate({
        originalTagId: editingAsset.tagId,
        updates: payload,
      });
    } else {
      onAdd(payload);
    }
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Asset · ${editingAsset.tagId}` : 'Add New Asset'}
      subtitle={
        isEditing
          ? 'Live Tag ID duplicate and prefix validation enabled.'
          : 'Tag ID prefix auto-fills based on selected category.'
      }
      maxWidth="sm:max-w-lg md:max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {submitError && (
          <div className="flex items-center gap-2 rounded-control border border-status-red-border bg-status-red-bg px-3 py-2 text-xs font-medium text-status-red-text">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {submitError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="add-category" className="mb-1 block text-sm font-medium text-ink">
              Category
            </label>
            <select
              id="add-category"
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            >
              {CATEGORY_LIST.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} ({ASSET_CATEGORIES[cat].prefix})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="add-tag" className="mb-1 block text-sm font-medium text-ink">
              Tag ID
            </label>
            <input
              id="add-tag"
              type="text"
              value={tagId}
              onChange={(e) => {
                setTagId(e.target.value);
                if (submitError) setSubmitError('');
              }}
              placeholder="e.g. DTPL-011"
              className={`w-full rounded-control border bg-surface px-3 py-2 font-mono text-sm text-ink focus:outline-none focus:ring-1 ${
                tagValidation.level === 'error'
                  ? 'border-status-red-text focus:border-status-red-text focus:ring-status-red-text'
                  : tagValidation.level === 'warning'
                    ? 'border-status-amber-text focus:border-status-amber-text focus:ring-status-amber-text'
                    : 'border-border focus:border-ink focus:ring-ink'
              }`}
            />
            {tagValidation.message && (
              <p
                className={`mt-1 flex items-center gap-1 text-xs font-medium ${
                  tagValidation.level === 'error'
                    ? 'text-status-red-text'
                    : 'text-status-amber-text'
                }`}
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {tagValidation.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="add-brand" className="mb-1 block text-sm font-medium text-ink">
            Brand &amp; Model
          </label>
          <input
            id="add-brand"
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder={showCompute ? 'e.g. Lenovo ThinkPad T14 Gen 4' : 'e.g. Dell UltraSharp U2723QE'}
            className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          />
        </div>

        {showNetwork && (
          <div className="space-y-3 rounded-control border border-border bg-canvas/50 p-3.5">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              {showCompute ? 'Compute & Network Specs' : 'IP Phone Network Identity'}
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="add-sysname" className="mb-1 block text-xs font-medium text-ink">
                  System Name / Hostname
                </label>
                <input
                  id="add-sysname"
                  type="text"
                  value={systemName}
                  onChange={(e) => setSystemName(e.target.value)}
                  placeholder="e.g. SL-IT-LT05"
                  className="w-full rounded-control border border-border bg-surface px-3 py-2 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                />
              </div>
              <div>
                <label htmlFor="add-mac" className="mb-1 block text-xs font-medium text-ink">
                  MAC Address
                </label>
                <input
                  id="add-mac"
                  type="text"
                  value={macAddress}
                  onChange={(e) => setMacAddress(e.target.value)}
                  placeholder="e.g. A4:83:E7:21:4C:99"
                  className="w-full rounded-control border border-border bg-surface px-3 py-2 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                />
              </div>

              {showCompute && (
                <>
                  <div>
                    <label htmlFor="add-cpu" className="mb-1 block text-xs font-medium text-ink">
                      Processor
                    </label>
                    <input
                      id="add-cpu"
                      type="text"
                      value={processor}
                      onChange={(e) => setProcessor(e.target.value)}
                      placeholder="e.g. Intel Core i7-1365U"
                      className="w-full rounded-control border border-border bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="add-ram" className="mb-1 block text-xs font-medium text-ink">
                      RAM
                    </label>
                    <input
                      id="add-ram"
                      type="text"
                      value={ram}
                      onChange={(e) => setRam(e.target.value)}
                      placeholder="e.g. 16 GB"
                      className="w-full rounded-control border border-border bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="add-storage" className="mb-1 block text-xs font-medium text-ink">
                      Storage
                    </label>
                    <input
                      id="add-storage"
                      type="text"
                      value={storage}
                      onChange={(e) => setStorage(e.target.value)}
                      placeholder="e.g. 512 GB NVMe SSD"
                      className="w-full rounded-control border border-border bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="add-gpu" className="mb-1 block text-xs font-medium text-ink">
                      GPU
                    </label>
                    <input
                      id="add-gpu"
                      type="text"
                      value={gpu}
                      onChange={(e) => setGpu(e.target.value)}
                      placeholder="e.g. Intel Iris Xe / RTX 3060"
                      className="w-full rounded-control border border-border bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="add-holder" className="mb-1 block text-sm font-medium text-ink">
              Assign To <span className="text-ink-muted">(optional)</span>
            </label>
            <select
              id="add-holder"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            >
              <option value="">Keep unassigned</option>
              {activeHolders.map((h) => (
                <option key={h.holderId} value={h.holderId}>
                  {h.name} — {h.department}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="add-status" className="mb-1 block text-sm font-medium text-ink">
              Status
            </label>
            <select
              id="add-status"
              value={assignedTo ? 'Assigned' : status === 'Assigned' ? 'In Stock' : status}
              onChange={(e) => setStatus(e.target.value)}
              disabled={Boolean(assignedTo)}
              className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink disabled:bg-canvas disabled:text-ink-muted focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            >
              <option value="In Stock">In Stock</option>
              <option value="Faulty">Faulty</option>
              {assignedTo && <option value="Assigned">Assigned</option>}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="add-notes" className="mb-1 block text-sm font-medium text-ink">
            Notes <span className="text-ink-muted">(optional)</span>
          </label>
          <textarea
            id="add-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Warranty info, accessories, purchase note..."
            className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          />
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-outline w-full sm:w-auto">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!tagValidation.valid}
            className="btn-primary w-full sm:w-auto"
          >
            {isEditing ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {isEditing ? 'Save Changes' : 'Add Asset'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function DeleteAssetConfirmModal({ asset, holder, onClose, onConfirm }) {
  if (!asset) return null;

  return (
    <ModalShell
      isOpen={Boolean(asset)}
      onClose={onClose}
      title="Delete Asset Permanently?"
      subtitle={`${asset.tagId} · ${asset.category}`}
      maxWidth="sm:max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-control border border-status-red-border bg-status-red-bg/70 p-3.5 text-status-red-text">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-1 text-xs leading-relaxed sm:text-sm">
            <p className="font-semibold">This action cannot be undone.</p>
            <p className="text-status-red-text/90">
              <span className="font-mono font-semibold">{asset.tagId}</span> and all of its
              assignment history logs will be permanently removed from inventory.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-x-4 gap-y-3 rounded-control border border-border bg-canvas/50 p-3.5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-ink-muted">Tag ID</dt>
            <dd className="mt-0.5 font-mono font-semibold text-ink">{asset.tagId}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Category</dt>
            <dd className="mt-0.5 font-medium text-ink">{asset.category}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-ink-muted">Brand / Model</dt>
            <dd className="mt-0.5 font-medium text-ink">{asset.brand || '—'}</dd>
          </div>
          <div className="border-t border-border pt-2.5 sm:col-span-2">
            <dt className="text-xs text-ink-muted">Current Holder</dt>
            <dd className="mt-0.5 text-ink">
              {holder ? (
                <>
                  <span className="font-semibold">{holder.name}</span>
                  <span className="text-ink-muted">
                    {' '}
                    · {holder.department}
                    {holder.subTeam ? ` (${holder.subTeam})` : ''}
                  </span>
                </>
              ) : (
                <span className="text-ink-muted">Unassigned ({asset.status})</span>
              )}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-outline w-full sm:w-auto">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(asset.tagId)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-control border border-status-red-text bg-status-red-text px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-red-text focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:w-auto"
          >
            <Trash2 className="h-4 w-4" />
            Yes, Delete Asset
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export default function InventoryView({ statusFilter, onStatusFilterChange }) {
  const {
    assets,
    holders,
    assignmentLogs,
    addAsset,
    updateAsset,
    deleteAsset,
    reassignAsset,
    returnAsset,
  } = useInventory();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedTagId, setSelectedTagId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [reassignTarget, setReassignTarget] = useState(null);
  const [returnTarget, setReturnTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const holderMap = useMemo(
    () => new Map(holders.map((h) => [h.holderId, h])),
    [holders]
  );

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assets.filter((asset) => {
      if (statusFilter !== 'All' && asset.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && asset.category !== categoryFilter) return false;
      if (!q) return true;

      const holder = asset.assignedTo ? holderMap.get(asset.assignedTo) : null;
      const haystack = [
        asset.tagId,
        asset.brand,
        asset.systemName,
        asset.macAddress,
        asset.processor,
        asset.ram,
        asset.storage,
        asset.gpu,
        asset.category,
        holder?.name,
        holder?.department,
        holder?.subTeam,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [assets, statusFilter, categoryFilter, searchQuery, holderMap]);

  const selectedAsset = useMemo(
    () => assets.find((a) => a.tagId === selectedTagId) || null,
    [assets, selectedTagId]
  );

  const selectedAssetHolder = selectedAsset?.assignedTo
    ? holderMap.get(selectedAsset.assignedTo) || null
    : null;

  const selectedAssetLogs = useMemo(() => {
    if (!selectedAsset) return [];
    return assignmentLogs
      .filter((log) => log.tagId === selectedAsset.tagId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [assignmentLogs, selectedAsset]);

  const quickSpec = (asset) => {
    if (isComputeCategory(asset.category)) {
      const bits = [asset.systemName, asset.ram, asset.storage].filter(Boolean);
      return bits.join(' · ') || asset.processor || '—';
    }
    if (asset.category === 'IP Phone') {
      return [asset.systemName, asset.macAddress].filter(Boolean).join(' · ') || '—';
    }
    return asset.notes ? asset.notes : '—';
  };

  const openAddModal = () => {
    setEditingAsset(null);
    setIsFormOpen(true);
  };

  const openEditModal = (asset) => {
    setEditingAsset(asset);
    setIsFormOpen(true);
  };

  const handleUpdateAsset = ({ originalTagId, updates }) => {
    updateAsset({ originalTagId, updates });
    if (selectedTagId === originalTagId && updates.tagId !== originalTagId) {
      setSelectedTagId(updates.tagId);
    }
  };

  const handleConfirmDeleteAsset = (tagId) => {
    deleteAsset({ tagId });
    setDeleteTarget(null);
    if (selectedTagId === tagId) {
      setSelectedTagId(null);
    }
  };

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">Inventory</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Showing <span className="font-mono font-medium tabular-nums text-ink">{filteredAssets.length}</span> of{' '}
            <span className="font-mono font-medium tabular-nums text-ink">{assets.length}</span> assets. Tap any item for specs &amp; history.
          </p>
        </div>
        <button type="button" onClick={openAddModal} className="btn-primary w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Add New Asset
        </button>
      </div>

      {/* Controls: Search + Status Dropdown + Category Pills */}
      <div className="surface-card space-y-3 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tag, brand, hostname, MAC, CPU, RAM, holder, department..."
              className="w-full rounded-control border border-border bg-canvas/50 py-2 pl-9 pr-8 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:bg-surface focus:outline-none focus:ring-1 focus:ring-ink"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              aria-label="Filter by status"
              className="flex-1 rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink sm:flex-none"
            >
              <option value="All">All Statuses</option>
              {ASSET_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            {(statusFilter !== 'All' || categoryFilter !== 'All' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('All');
                  onStatusFilterChange('All');
                }}
                className="shrink-0 text-sm font-medium text-ink-muted underline-offset-2 hover:text-ink hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {['All', ...CATEGORY_LIST].map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`shrink-0 rounded-badge border px-2.5 py-1.5 text-xs font-medium transition-colors sm:py-1 ${
                  active
                    ? 'border-ink bg-ink text-white'
                    : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Card List View (< 768px — zero horizontal scroll) */}
      <div className="space-y-3 md:hidden">
        {filteredAssets.length === 0 ? (
          <div className="surface-card px-4 py-10 text-center text-sm text-ink-muted">
            No assets match your current search or filters.
          </div>
        ) : (
          filteredAssets.map((asset) => {
            const holder = asset.assignedTo ? holderMap.get(asset.assignedTo) : null;
            return (
              <div
                key={asset.tagId}
                onClick={() => setSelectedTagId(asset.tagId)}
                className="surface-card-interactive cursor-pointer space-y-3 p-4 active:bg-canvas/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-badge border border-border bg-canvas px-2 py-0.5 font-mono text-xs font-semibold text-ink">
                        {asset.tagId}
                      </span>
                      <span className="text-xs font-medium text-ink-muted">{asset.category}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-ink">{asset.brand}</p>
                  </div>
                  <StatusBadge status={asset.status} />
                </div>

                <div className="space-y-1 rounded-control border border-border bg-canvas/50 px-3 py-2 text-xs">
                  <p
                    className={`truncate ${
                      isComputeCategory(asset.category) || asset.category === 'IP Phone'
                        ? 'font-mono text-ink'
                        : 'text-ink-muted'
                    }`}
                  >
                    {quickSpec(asset)}
                  </p>
                  <p className="truncate text-ink-muted">
                    {holder ? (
                      <>
                        <span className="font-medium text-ink">{holder.name}</span> · {holder.department}
                        {holder.subTeam ? ` (${holder.subTeam})` : ''}
                      </>
                    ) : (
                      'Unassigned'
                    )}
                  </p>
                </div>

                <div
                  className="flex items-center gap-2 pt-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setReassignTarget(asset)}
                    className="btn-outline flex-1 px-2.5 py-1.5 text-xs"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    {asset.assignedTo ? 'Reassign' : 'Assign'}
                  </button>
                  {asset.assignedTo && (
                    <button
                      type="button"
                      onClick={() => setReturnTarget(asset)}
                      className="btn-outline flex-1 px-2.5 py-1.5 text-xs"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      Return
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditModal(asset)}
                    aria-label={`Edit ${asset.tagId}`}
                    className="btn-outline px-2.5 py-1.5 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(asset)}
                    aria-label={`Delete ${asset.tagId}`}
                    className="inline-flex items-center justify-center rounded-control border border-status-red-border bg-surface px-2.5 py-1.5 text-xs text-status-red-text transition-colors hover:border-status-red-text/60 hover:bg-status-red-bg"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Tablet / Desktop Compact Table (md+) */}
      <div className="surface-card hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] table-fixed border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-canvas/60 text-xs font-medium uppercase tracking-wide text-ink-muted">
                <th className="w-[12%] px-4 py-3">Tag ID</th>
                <th className="w-[20%] px-3 py-3">Category &amp; Brand</th>
                <th className="w-[20%] px-3 py-3">Quick Spec / System</th>
                <th className="w-[20%] px-3 py-3">Holder &amp; Dept</th>
                <th className="w-[11%] px-3 py-3">Status</th>
                <th className="w-[17%] px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-ink-muted">
                    No assets match your current search or filters.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => {
                  const holder = asset.assignedTo ? holderMap.get(asset.assignedTo) : null;
                  return (
                    <tr
                      key={asset.tagId}
                      onClick={() => setSelectedTagId(asset.tagId)}
                      className="cursor-pointer transition-colors hover:bg-canvas/50"
                    >
                      <td className="px-4 py-3 align-middle">
                        <span className="inline-block rounded-badge border border-border bg-canvas px-2 py-0.5 font-mono text-xs font-semibold text-ink">
                          {asset.tagId}
                        </span>
                      </td>
                      <td className="px-3 py-3 align-middle">
                        <p className="truncate text-sm font-medium text-ink">{asset.brand}</p>
                        <p className="truncate text-xs text-ink-muted">{asset.category}</p>
                      </td>
                      <td className="px-3 py-3 align-middle">
                        <p
                          className={`truncate text-xs ${
                            isComputeCategory(asset.category) || asset.category === 'IP Phone'
                              ? 'font-mono text-ink'
                              : 'text-ink-muted'
                          }`}
                          title={quickSpec(asset)}
                        >
                          {quickSpec(asset)}
                        </p>
                      </td>
                      <td className="px-3 py-3 align-middle">
                        {holder ? (
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink">{holder.name}</p>
                            <p className="truncate text-xs text-ink-muted">
                              {holder.department}
                              {holder.subTeam ? ` (${holder.subTeam})` : ''}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-ink-subtle">Unassigned</span>
                        )}
                      </td>
                      <td className="px-3 py-3 align-middle">
                        <StatusBadge status={asset.status} />
                      </td>
                      <td
                        className="px-4 py-3 text-right align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(asset)}
                            title="Edit asset"
                            aria-label={`Edit ${asset.tagId}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-badge border border-border bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setReassignTarget(asset)}
                            title={asset.assignedTo ? 'Reassign' : 'Assign'}
                            aria-label={`${asset.assignedTo ? 'Reassign' : 'Assign'} ${asset.tagId}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-badge border border-border bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
                          >
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                          </button>
                          {asset.assignedTo && (
                            <button
                              type="button"
                              onClick={() => setReturnTarget(asset)}
                              title="Return to stock"
                              aria-label={`Return ${asset.tagId}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-badge border border-border bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
                            >
                              <Undo2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(asset)}
                            title="Delete asset"
                            aria-label={`Delete ${asset.tagId}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-badge border border-status-red-border/80 bg-surface text-status-red-text transition-colors hover:border-status-red-text/60 hover:bg-status-red-bg"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Asset History Slide-Over Drawer */}
      <SlideOverDrawer
        isOpen={Boolean(selectedAsset)}
        onClose={() => setSelectedTagId(null)}
        title={selectedAsset?.tagId || ''}
        subtitle={selectedAsset ? `${selectedAsset.category} · ${selectedAsset.brand}` : ''}
        headerExtra={selectedAsset ? <StatusBadge status={selectedAsset.status} /> : null}
        maxWidth="sm:max-w-lg"
      >
        {selectedAsset && (
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="flex flex-col gap-3 rounded-card border border-border bg-canvas/60 p-4">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                  Current Holder
                </p>
                {selectedAssetHolder ? (
                  <p className="mt-0.5 text-sm font-semibold text-ink">
                    {selectedAssetHolder.name}{' '}
                    <span className="font-normal text-ink-muted">
                      · {selectedAssetHolder.department}
                      {selectedAssetHolder.subTeam ? ` (${selectedAssetHolder.subTeam})` : ''}
                    </span>
                  </p>
                ) : (
                  <p className="mt-0.5 text-sm text-ink-muted">Unassigned ({selectedAsset.status})</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReassignTarget(selectedAsset)}
                  className="btn-primary flex-1 px-3 py-1.5 text-xs sm:flex-none"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  {selectedAsset.assignedTo ? 'Reassign' : 'Assign'}
                </button>
                {selectedAsset.assignedTo && (
                  <button
                    type="button"
                    onClick={() => setReturnTarget(selectedAsset)}
                    className="btn-outline flex-1 px-3 py-1.5 text-xs sm:flex-none"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    Return
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEditModal(selectedAsset)}
                  className="btn-outline px-3 py-1.5 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
              </div>
            </div>

            {/* Full Specs */}
            <div className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                <Cpu className="h-3.5 w-3.5" />
                Specifications
              </h3>
              <dl className="grid grid-cols-1 gap-x-4 gap-y-3 rounded-card border border-border bg-surface p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-ink-muted">Tag ID</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-ink">{selectedAsset.tagId}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Category</dt>
                  <dd className="mt-0.5 font-medium text-ink">{selectedAsset.category}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-ink-muted">Brand / Model</dt>
                  <dd className="mt-0.5 font-medium text-ink">{selectedAsset.brand}</dd>
                </div>

                {hasNetworkIdentity(selectedAsset.category) && (
                  <>
                    <div>
                      <dt className="flex items-center gap-1 text-xs text-ink-muted">
                        <Wifi className="h-3 w-3" /> System Name
                      </dt>
                      <dd className="mt-0.5 font-mono text-xs font-medium text-ink">
                        {selectedAsset.systemName || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">MAC Address</dt>
                      <dd className="mt-0.5 font-mono text-xs font-medium text-ink">
                        {selectedAsset.macAddress || '—'}
                      </dd>
                    </div>
                  </>
                )}

                {isComputeCategory(selectedAsset.category) && (
                  <>
                    <div>
                      <dt className="text-xs text-ink-muted">Processor</dt>
                      <dd className="mt-0.5 font-medium text-ink">{selectedAsset.processor || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">RAM</dt>
                      <dd className="mt-0.5 font-mono text-xs font-medium text-ink">{selectedAsset.ram || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Storage</dt>
                      <dd className="mt-0.5 font-mono text-xs font-medium text-ink">{selectedAsset.storage || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">GPU</dt>
                      <dd className="mt-0.5 font-medium text-ink">{selectedAsset.gpu || '—'}</dd>
                    </div>
                  </>
                )}

                {selectedAsset.notes && (
                  <div className="border-t border-border pt-2.5 sm:col-span-2">
                    <dt className="text-xs text-ink-muted">Notes</dt>
                    <dd className="mt-0.5 leading-relaxed text-ink">{selectedAsset.notes}</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Chronological Audit Timeline */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  <History className="h-3.5 w-3.5" />
                  Assignment History
                </h3>
                <span className="font-mono text-xs text-ink-muted">
                  {selectedAssetLogs.length} event{selectedAssetLogs.length === 1 ? '' : 's'}
                </span>
              </div>

              {selectedAssetLogs.length === 0 ? (
                <div className="rounded-card border border-dashed border-border-strong bg-canvas/30 px-4 py-6 text-center text-sm text-ink-muted">
                  No assignment logs recorded for this asset yet.
                </div>
              ) : (
                <ol className="relative space-y-4 border-l border-border pl-5">
                  {selectedAssetLogs.map((log) => (
                    <li key={log.logId} className="relative">
                      <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-ink" />
                      <div className="rounded-control border border-border bg-surface p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <LogActionBadge action={log.action} />
                            <span className="text-sm font-medium text-ink">{log.holderName}</span>
                          </div>
                          <span className="font-mono text-xs text-ink-muted">
                            {formatDateTime(log.timestamp)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-ink-muted">{log.department}</p>
                        {log.notes && (
                          <p className="mt-1.5 text-sm text-ink">{log.notes}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            {/* Subtle Danger Zone */}
            <div className="mt-2 flex flex-col gap-3 rounded-card border border-status-red-border/80 bg-status-red-bg/35 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-status-red-text">
                  Danger Zone
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Permanently delete{' '}
                  <span className="font-mono font-medium text-ink">{selectedAsset.tagId}</span> and
                  its assignment logs.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(selectedAsset)}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-control border border-status-red-border bg-surface px-3 py-2 text-xs font-medium text-status-red-text transition-colors hover:border-status-red-text/60 hover:bg-status-red-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-red-text focus-visible:ring-offset-2 sm:w-auto"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Asset
              </button>
            </div>
          </div>
        )}
      </SlideOverDrawer>

      {/* Modals */}
      <AssetFormModal
        isOpen={isFormOpen}
        editingAsset={editingAsset}
        onClose={() => {
          setIsFormOpen(false);
          setEditingAsset(null);
        }}
        assets={assets}
        holders={holders}
        onAdd={addAsset}
        onUpdate={handleUpdateAsset}
      />
      <ReassignAssetModal
        asset={reassignTarget}
        holders={holders}
        onClose={() => setReassignTarget(null)}
        onConfirm={reassignAsset}
      />
      <ReturnAssetModal
        asset={returnTarget}
        onClose={() => setReturnTarget(null)}
        onConfirm={returnAsset}
      />
      <DeleteAssetConfirmModal
        asset={deleteTarget}
        holder={deleteTarget?.assignedTo ? holderMap.get(deleteTarget.assignedTo) || null : null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDeleteAsset}
      />
    </section>
  );
}
