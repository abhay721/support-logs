import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Users,
  Box,
  ArrowLeft,
  ChevronRight,
  DoorOpen,
  UserMinus,
  UserPlus,
  ArrowLeftRight,
  Undo2,
  Cpu,
  Wifi,
  ShieldCheck,
  AlertCircle,
  Phone,
  Plus,
  Minus,
  Download,
  Pencil,
  Check,
  X,
  Search,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { ASSET_CATEGORIES, DEPARTMENTS, LOGISTICS_SUB_TEAMS } from '../data/mockData';
import { useInventory } from '../context/InventoryContext';
import { exportInventoryWorkbook } from '../utils/exportExcel';
import {
  FAST_EASE,
  ModalShell,
  ReassignAssetModal,
  ReturnAssetModal,
  SlideOverDrawer,
  StatusBadge,
  getNextTagId,
  hasNetworkIdentity,
  isComputeCategory,
  summarizeHolderAssets,
  validateTagId,
} from './shared/ui';

const CATEGORY_LIST = Object.keys(ASSET_CATEGORIES);

const KIT_OPTIONS = [
  { id: 'CPU', label: 'Desktop PC' },
  { id: 'Laptop', label: 'Laptop Only' },
  { id: 'Mac Mini', label: 'Mac Mini' },
];

function SetManagerModal({ department, currentManagerId, holders, onClose, onSave }) {
  const deptHolders = useMemo(
    () => holders.filter((h) => h.department === department && h.status === 'Active' && !h.isRoom),
    [holders, department]
  );
  const otherHolders = useMemo(
    () => holders.filter((h) => h.department !== department && h.status === 'Active' && !h.isRoom),
    [holders, department]
  );

  const [selectedId, setSelectedId] = useState(currentManagerId || '');

  useEffect(() => {
    setSelectedId(currentManagerId || '');
  }, [department, currentManagerId]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({ department, holderId: selectedId || null });
    onClose();
  };

  return (
    <ModalShell
      isOpen={Boolean(department)}
      onClose={onClose}
      title="Assign Department Manager"
      subtitle={department || ''}
      maxWidth="sm:max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="dept-manager-select" className="mb-1.5 block text-sm font-medium text-ink">
            Select Manager
          </label>
          <select
            id="dept-manager-select"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          >
            <option value="">No Manager Assigned</option>
            {deptHolders.length > 0 && (
              <optgroup label={`${department} Holders`}>
                {deptHolders.map((h) => (
                  <option key={h.holderId} value={h.holderId}>
                    {h.name} {h.optionalEmpId ? `(${h.optionalEmpId})` : ''}
                  </option>
                ))}
              </optgroup>
            )}
            {otherHolders.length > 0 && (
              <optgroup label="Other Departments">
                {otherHolders.map((h) => (
                  <option key={h.holderId} value={h.holderId}>
                    {h.name} — {h.department}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-outline">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            <ShieldCheck className="h-4 w-4" />
            Save Manager
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function QuickAssignItemModal({ isOpen, holder, assets, onClose, onAssignExisting, onAddNew }) {
  const [mode, setMode] = useState('backup'); // 'backup' | 'new'
  const [backupSearch, setBackupSearch] = useState('');
  const [selectedBackupTag, setSelectedBackupTag] = useState('');

  // New asset form
  const [category, setCategory] = useState('Monitor');
  const [tagId, setTagId] = useState('');
  const [brand, setBrand] = useState('');
  const [systemName, setSystemName] = useState('');
  const [macAddress, setMacAddress] = useState('');
  const [processor, setProcessor] = useState('');
  const [ram, setRam] = useState('');
  const [storage, setStorage] = useState('');
  const [gpu, setGpu] = useState('');
  const [notes, setNotes] = useState('');

  const inStockAssets = useMemo(() => {
    const q = backupSearch.trim().toLowerCase();
    return assets
      .filter((a) => a.status === 'In Stock')
      .filter((a) => {
        if (!q) return true;
        return [a.tagId, a.category, a.brand, a.systemName, a.ram]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [assets, backupSearch]);

  useEffect(() => {
    if (!isOpen) return;
    const stock = assets.filter((a) => a.status === 'In Stock');
    setMode(stock.length > 0 ? 'backup' : 'new');
    setBackupSearch('');
    setSelectedBackupTag(stock[0]?.tagId || '');
    setCategory('Monitor');
    setTagId(getNextTagId(assets, 'Monitor'));
    setBrand('');
    setSystemName('');
    setMacAddress('');
    setProcessor('');
    setRam('');
    setStorage('');
    setGpu('');
    setNotes('');
  }, [isOpen, assets]);

  const handleCategoryChange = (nextCat) => {
    setCategory(nextCat);
    setTagId(getNextTagId(assets, nextCat));
  };

  const tagValidation = useMemo(
    () => (mode === 'new' ? validateTagId(tagId, category, assets) : { valid: true, level: 'ok', message: '' }),
    [mode, tagId, category, assets]
  );

  const showCompute = isComputeCategory(category);
  const showNetwork = hasNetworkIdentity(category);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!holder) return;

    if (mode === 'backup') {
      if (!selectedBackupTag) return;
      onAssignExisting({
        tagId: selectedBackupTag,
        holderId: holder.holderId,
        notes: notes.trim() || `Quick assigned from backup to ${holder.name}.`,
      });
      onClose();
      return;
    }

    if (!tagValidation.valid || !brand.trim()) return;
    const normalizedTag = tagId.trim().toUpperCase();
    onAddNew({
      tagId: normalizedTag,
      category,
      brand: brand.trim(),
      systemName: showNetwork ? systemName.trim() || null : null,
      macAddress: showNetwork ? macAddress.trim() || null : null,
      processor: showCompute ? processor.trim() || null : null,
      ram: showCompute ? ram.trim() || null : null,
      storage: showCompute ? storage.trim() || null : null,
      gpu: showCompute ? gpu.trim() || null : null,
      assignedTo: holder.holderId,
      status: 'Assigned',
      notes: notes.trim() || `Added and assigned to ${holder.name}.`,
    });
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen && Boolean(holder)}
      onClose={onClose}
      title="Assign / Add Item"
      subtitle={holder ? `Allot directly to ${holder.name} (${holder.department})` : ''}
      maxWidth="sm:max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode('backup')}
            className={`rounded-control border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
              mode === 'backup'
                ? 'border-ink bg-ink text-white'
                : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
            }`}
          >
            Pick from Backup ({assets.filter((a) => a.status === 'In Stock').length})
          </button>
          <button
            type="button"
            onClick={() => setMode('new')}
            className={`rounded-control border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
              mode === 'new'
                ? 'border-ink bg-ink text-white'
                : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
            }`}
          >
            Add New Tag ID
          </button>
        </div>

        {mode === 'backup' ? (
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input
                type="text"
                value={backupSearch}
                onChange={(e) => setBackupSearch(e.target.value)}
                placeholder="Filter In Stock items by tag, category, brand..."
                className="w-full rounded-control border border-border bg-canvas/50 py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:bg-surface focus:outline-none focus:ring-1 focus:ring-ink"
              />
            </div>

            {inStockAssets.length === 0 ? (
              <div className="rounded-control border border-dashed border-border-strong bg-canvas/40 px-4 py-6 text-center text-xs text-ink-muted">
                No matching In Stock backup items found. Switch to <strong className="text-ink">Add New Tag ID</strong>.
              </div>
            ) : (
              <ul className="max-h-56 divide-y divide-border overflow-y-auto rounded-control border border-border">
                {inStockAssets.map((item) => {
                  const active = selectedBackupTag === item.tagId;
                  return (
                    <li key={item.tagId}>
                      <button
                        type="button"
                        onClick={() => setSelectedBackupTag(item.tagId)}
                        className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors ${
                          active ? 'bg-canvas' : 'bg-surface hover:bg-canvas/50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="rounded-badge border border-border bg-canvas px-1.5 py-0.5 font-mono text-xs font-semibold text-ink">
                              {item.tagId}
                            </span>
                            <span className="text-xs text-ink-muted">{item.category}</span>
                          </div>
                          <p className="mt-1 truncate text-xs font-medium text-ink">{item.brand}</p>
                        </div>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            active ? 'border-ink bg-ink text-white' : 'border-border-strong bg-surface'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="qa-cat" className="mb-1 block text-xs font-medium text-ink">
                  Category
                </label>
                <select
                  id="qa-cat"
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
                <label htmlFor="qa-tag" className="mb-1 block text-xs font-medium text-ink">
                  Tag ID
                </label>
                <input
                  id="qa-tag"
                  type="text"
                  value={tagId}
                  onChange={(e) => setTagId(e.target.value)}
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
              <label htmlFor="qa-brand" className="mb-1 block text-xs font-medium text-ink">
                Brand / Model
              </label>
              <input
                id="qa-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Dell P2422H 24&quot;"
                className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
              />
            </div>

            {showNetwork && (
              <div className="grid grid-cols-1 gap-2.5 rounded-control border border-border bg-canvas/50 p-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={systemName}
                  onChange={(e) => setSystemName(e.target.value)}
                  placeholder="System Name / Hostname"
                  className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                />
                <input
                  type="text"
                  value={macAddress}
                  onChange={(e) => setMacAddress(e.target.value)}
                  placeholder="MAC Address"
                  className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                />
                {showCompute && (
                  <>
                    <input
                      type="text"
                      value={processor}
                      onChange={(e) => setProcessor(e.target.value)}
                      placeholder="Processor"
                      className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                    />
                    <input
                      type="text"
                      value={ram}
                      onChange={(e) => setRam(e.target.value)}
                      placeholder="RAM"
                      className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                    />
                    <input
                      type="text"
                      value={storage}
                      onChange={(e) => setStorage(e.target.value)}
                      placeholder="Storage"
                      className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                    />
                    <input
                      type="text"
                      value={gpu}
                      onChange={(e) => setGpu(e.target.value)}
                      placeholder="GPU"
                      className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                    />
                  </>
                )}
              </div>
            )}
          </div>
        )}

        <div>
          <label htmlFor="qa-notes" className="mb-1 block text-xs font-medium text-ink">
            Note <span className="text-ink-muted">(optional)</span>
          </label>
          <input
            id="qa-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Additional allocation details..."
            className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          />
        </div>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-outline w-full sm:w-auto">
            Cancel
          </button>
          <button
            type="submit"
            disabled={mode === 'backup' ? !selectedBackupTag : !tagValidation.valid || !brand.trim()}
            className="btn-primary w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            {mode === 'backup' ? 'Assign Selected' : 'Add & Assign'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function BulkReassignModal({ isOpen, tagIds, currentHolderId, holders, onClose, onConfirm }) {
  const candidates = useMemo(
    () => holders.filter((h) => h.status === 'Active' && h.holderId !== currentHolderId),
    [holders, currentHolderId]
  );
  const [targetId, setTargetId] = useState(candidates[0]?.holderId || '');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTargetId(candidates[0]?.holderId || '');
      setNotes('');
    }
  }, [isOpen, candidates]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!targetId || tagIds.length === 0) return;
    onConfirm({
      tagIds,
      operation: 'reassign',
      toHolderId: targetId,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={`Reassign ${tagIds.length} Selected Item${tagIds.length === 1 ? '' : 's'}`}
      subtitle={tagIds.join(', ')}
      maxWidth="sm:max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="bulk-reassign-holder" className="mb-1.5 block text-sm font-medium text-ink">
            Target Holder / Room
          </label>
          <select
            id="bulk-reassign-holder"
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            required
            className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          >
            {candidates.map((h) => (
              <option key={h.holderId} value={h.holderId}>
                {h.name} — {h.department}
                {h.subTeam ? ` (${h.subTeam})` : ''}
                {h.isRoom ? ' [Room]' : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bulk-reassign-notes" className="mb-1.5 block text-sm font-medium text-ink">
            Notes <span className="text-ink-muted">(optional)</span>
          </label>
          <textarea
            id="bulk-reassign-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Reason for kit transfer..."
            className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          />
        </div>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-outline w-full sm:w-auto">
            Cancel
          </button>
          <button type="submit" disabled={!targetId} className="btn-primary w-full sm:w-auto">
            <ArrowLeftRight className="h-4 w-4" />
            Reassign {tagIds.length} Item{tagIds.length === 1 ? '' : 's'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function BulkReturnModal({ isOpen, tagIds, onClose, onConfirm }) {
  const [returnStatus, setReturnStatus] = useState('In Stock');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReturnStatus('In Stock');
      setNotes('');
    }
  }, [isOpen]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (tagIds.length === 0) return;
    onConfirm({
      tagIds,
      operation: 'return',
      returnStatus,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={`Return ${tagIds.length} Selected Item${tagIds.length === 1 ? '' : 's'}`}
      subtitle={tagIds.join(', ')}
      maxWidth="sm:max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {['In Stock', 'Faulty'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setReturnStatus(option)}
              className={`rounded-control border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
                returnStatus === option
                  ? 'border-ink bg-ink text-white'
                  : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
              }`}
            >
              {option === 'In Stock' ? 'Backup / In Stock' : 'Mark Faulty'}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="bulk-return-notes" className="mb-1.5 block text-sm font-medium text-ink">
            Return Notes <span className="text-ink-muted">(optional)</span>
          </label>
          <textarea
            id="bulk-return-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Condition check or reason for return..."
            className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          />
        </div>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-outline w-full sm:w-auto">
            Cancel
          </button>
          <button type="submit" className="btn-primary w-full sm:w-auto">
            <Undo2 className="h-4 w-4" />
            Return {tagIds.length} Item{tagIds.length === 1 ? '' : 's'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function OnboardingKitModal({ isOpen, department, assets, onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [empId, setEmpId] = useState('');
  const [subTeam, setSubTeam] = useState('GGL');
  const [kitCategory, setKitCategory] = useState('Laptop');
  const [sourceMode, setSourceMode] = useState('backup');
  const [selectedBackupTag, setSelectedBackupTag] = useState('');

  const [newTagId, setNewTagId] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newSystemName, setNewSystemName] = useState('');
  const [newMacAddress, setNewMacAddress] = useState('');
  const [newProcessor, setNewProcessor] = useState('');
  const [newRam, setNewRam] = useState('');
  const [newStorage, setNewStorage] = useState('');
  const [newGpu, setNewGpu] = useState('');

  const [ipPhoneQty, setIpPhoneQty] = useState(0);
  const [ipPhones, setIpPhones] = useState([]);

  const availableBackups = useMemo(
    () => assets.filter((a) => a.category === kitCategory && a.status === 'In Stock'),
    [assets, kitCategory]
  );

  useEffect(() => {
    if (isOpen) {
      setName('');
      setEmpId('');
      setSubTeam('GGL');
      setKitCategory('Laptop');
      const laptopBackups = assets.filter((a) => a.category === 'Laptop' && a.status === 'In Stock');
      setSourceMode(laptopBackups.length > 0 ? 'backup' : 'new');
      setSelectedBackupTag(laptopBackups[0]?.tagId || '');
      setNewTagId(getNextTagId(assets, 'Laptop'));
      setNewBrand('');
      setNewSystemName('');
      setNewMacAddress('');
      setNewProcessor('');
      setNewRam('');
      setNewStorage('');
      setNewGpu('');
      setIpPhoneQty(0);
      setIpPhones([]);
    }
  }, [isOpen, department, assets]);

  const handleKitChange = (nextCategory) => {
    setKitCategory(nextCategory);
    const matching = assets.filter((a) => a.category === nextCategory && a.status === 'In Stock');
    setSelectedBackupTag(matching[0]?.tagId || '');
    setNewTagId(getNextTagId(assets, nextCategory));
    if (matching.length === 0) setSourceMode('new');
  };

  const handleIpQtyChange = (nextQty) => {
    const clamped = Math.max(0, Math.min(4, nextQty));
    setIpPhoneQty(clamped);
    setIpPhones((prev) => {
      if (clamped <= prev.length) return prev.slice(0, clamped);
      const additions = [];
      const usedTags = prev.map((p) => p.tagId);
      for (let i = prev.length; i < clamped; i += 1) {
        const tag = getNextTagId(assets, 'IP Phone', [...usedTags, ...additions.map((a) => a.tagId)]);
        additions.push({
          tagId: tag,
          brand: 'Yealink SIP-T43U',
          systemName: '',
          macAddress: '',
        });
      }
      return [...prev, ...additions];
    });
  };

  const updateIpPhoneField = (index, field, value) => {
    setIpPhones((prev) => prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)));
  };

  const primaryTagValidation = useMemo(() => {
    if (sourceMode !== 'new') return { valid: true, level: 'ok', message: '' };
    const ipTags = ipPhones.map((p) => p.tagId);
    return validateTagId(newTagId, kitCategory, assets, { extraExistingTags: ipTags });
  }, [sourceMode, newTagId, kitCategory, assets, ipPhones]);

  const ipValidations = useMemo(() => {
    return ipPhones.map((phone, idx) => {
      const otherTags = [
        ...(sourceMode === 'new' ? [newTagId] : []),
        ...ipPhones.filter((_, j) => j !== idx).map((p) => p.tagId),
      ];
      return validateTagId(phone.tagId, 'IP Phone', assets, { extraExistingTags: otherTags });
    });
  }, [ipPhones, assets, sourceMode, newTagId]);

  const hasValidationError =
    !name.trim() ||
    (sourceMode === 'new' && (!primaryTagValidation.valid || !newBrand.trim())) ||
    ipValidations.some((v) => !v.valid);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (hasValidationError) return;

    const backupTagIds = sourceMode === 'backup' && selectedBackupTag ? [selectedBackupTag] : [];
    const newAssets = [];

    if (sourceMode === 'new') {
      newAssets.push({
        tagId: newTagId.trim().toUpperCase(),
        category: kitCategory,
        brand: newBrand.trim(),
        systemName: newSystemName.trim() || null,
        macAddress: newMacAddress.trim() || null,
        processor: newProcessor.trim() || null,
        ram: newRam.trim() || null,
        storage: newStorage.trim() || null,
        gpu: newGpu.trim() || null,
      });
    }

    ipPhones.forEach((phone) => {
      newAssets.push({
        tagId: phone.tagId.trim().toUpperCase(),
        category: 'IP Phone',
        brand: phone.brand.trim() || 'IP Phone',
        systemName: phone.systemName.trim() || null,
        macAddress: phone.macAddress.trim() || null,
      });
    });

    onSubmit({
      holder: {
        name: name.trim(),
        optionalEmpId: empId.trim() || null,
        department,
        subTeam: department === 'Logistics' ? subTeam : null,
        isRoom: false,
      },
      backupTagIds,
      newAssets,
    });
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Onboard Employee / Allocate Kit"
      subtitle={`Assign primary compute hardware and optional IP Phones in ${department || ''}`}
      maxWidth="sm:max-w-lg md:max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="onb-name" className="mb-1 block text-sm font-medium text-ink">
              Employee Name
            </label>
            <input
              id="onb-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aditya Rao"
              className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
          </div>
          <div>
            <label htmlFor="onb-empid" className="mb-1 block text-sm font-medium text-ink">
              Emp ID <span className="text-ink-muted">(optional)</span>
            </label>
            <input
              id="onb-empid"
              type="text"
              value={empId}
              onChange={(e) => setEmpId(e.target.value)}
              placeholder="e.g. EMP-188"
              className="w-full rounded-control border border-border bg-surface px-3 py-2 font-mono text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
          </div>
          {department === 'Logistics' && (
            <div className="sm:col-span-2">
              <span className="mb-1 block text-sm font-medium text-ink">Sub-Team</span>
              <div className="grid grid-cols-2 gap-2">
                {LOGISTICS_SUB_TEAMS.map((team) => (
                  <button
                    key={team}
                    type="button"
                    onClick={() => setSubTeam(team)}
                    className={`rounded-control border px-3 py-2 text-sm font-medium transition-colors ${
                      subTeam === team
                        ? 'border-ink bg-ink text-white'
                        : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
                    }`}
                  >
                    {team}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 rounded-card border border-border bg-canvas/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <Cpu className="h-4 w-4 text-ink-muted" />
              Primary System Kit
            </span>
            <div className="inline-flex rounded-control border border-border bg-surface p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setSourceMode('backup')}
                className={`rounded-badge px-2.5 py-1 font-medium transition-colors ${
                  sourceMode === 'backup' ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                Pick from Backup
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('new')}
                className={`rounded-badge px-2.5 py-1 font-medium transition-colors ${
                  sourceMode === 'new' ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                Add New
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {KIT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleKitChange(opt.id)}
                className={`rounded-control border px-2 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  kitCategory === opt.id
                    ? 'border-ink bg-ink text-white'
                    : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {sourceMode === 'backup' ? (
            availableBackups.length > 0 ? (
              <div>
                <label htmlFor="onb-backup" className="mb-1 block text-xs font-medium text-ink-muted">
                  Available In-Stock {kitCategory} ({availableBackups.length})
                </label>
                <select
                  id="onb-backup"
                  value={selectedBackupTag}
                  onChange={(e) => setSelectedBackupTag(e.target.value)}
                  className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                >
                  <option value="">None (skip primary device)</option>
                  {availableBackups.map((item) => (
                    <option key={item.tagId} value={item.tagId}>
                      {item.tagId} — {item.brand} ({item.ram || 'N/A'} / {item.storage || 'N/A'})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="rounded-control border border-dashed border-border-strong bg-surface px-3 py-3 text-xs text-ink-muted">
                No {kitCategory} units currently In Stock. Switch to <strong className="text-ink">Add New</strong> to register one now.
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <div>
                <label htmlFor="onb-tag" className="mb-1 block text-xs font-medium text-ink">
                  Tag ID
                </label>
                <input
                  id="onb-tag"
                  type="text"
                  value={newTagId}
                  onChange={(e) => setNewTagId(e.target.value)}
                  placeholder="e.g. DTPL-011"
                  className={`w-full rounded-control border bg-surface px-3 py-2 font-mono text-sm text-ink focus:outline-none focus:ring-1 ${
                    primaryTagValidation.level === 'error'
                      ? 'border-status-red-text focus:border-status-red-text focus:ring-status-red-text'
                      : 'border-border focus:border-ink focus:ring-ink'
                  }`}
                />
                {primaryTagValidation.message && (
                  <p
                    className={`mt-1 flex items-center gap-1 text-xs font-medium ${
                      primaryTagValidation.level === 'error'
                        ? 'text-status-red-text'
                        : 'text-status-amber-text'
                    }`}
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {primaryTagValidation.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="onb-brand" className="mb-1 block text-xs font-medium text-ink">
                  Brand / Model
                </label>
                <input
                  id="onb-brand"
                  type="text"
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  placeholder="e.g. Dell Latitude 7440"
                  className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                />
              </div>

              <input
                type="text"
                value={newSystemName}
                onChange={(e) => setNewSystemName(e.target.value)}
                placeholder="System Name (SL-NEW-LT01)"
                className="w-full rounded-control border border-border bg-surface px-3 py-2 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
              />
              <input
                type="text"
                value={newMacAddress}
                onChange={(e) => setNewMacAddress(e.target.value)}
                placeholder="MAC Address (AA:BB:CC...)"
                className="w-full rounded-control border border-border bg-surface px-3 py-2 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
              />
              <input
                type="text"
                value={newProcessor}
                onChange={(e) => setNewProcessor(e.target.value)}
                placeholder="Processor"
                className="w-full rounded-control border border-border bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
              />
              <input
                type="text"
                value={newRam}
                onChange={(e) => setNewRam(e.target.value)}
                placeholder="RAM"
                className="w-full rounded-control border border-border bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
              />
              <input
                type="text"
                value={newStorage}
                onChange={(e) => setNewStorage(e.target.value)}
                placeholder="Storage"
                className="w-full rounded-control border border-border bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
              />
              <input
                type="text"
                value={newGpu}
                onChange={(e) => setNewGpu(e.target.value)}
                placeholder="GPU"
                className="w-full rounded-control border border-border bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
              />
            </div>
          )}
        </div>

        <div className="space-y-3 rounded-card border border-border bg-canvas/50 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <Phone className="h-4 w-4 text-ink-muted" />
              IP Phones (Multi-Unit)
            </span>
            <div className="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-1.5 py-1">
              <button
                type="button"
                onClick={() => handleIpQtyChange(ipPhoneQty - 1)}
                disabled={ipPhoneQty <= 0}
                aria-label="Decrease IP Phone quantity"
                className="inline-flex h-7 w-7 items-center justify-center rounded-badge border border-border text-ink hover:bg-canvas disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center font-mono text-sm font-semibold text-ink">
                {ipPhoneQty}
              </span>
              <button
                type="button"
                onClick={() => handleIpQtyChange(ipPhoneQty + 1)}
                disabled={ipPhoneQty >= 4}
                aria-label="Increase IP Phone quantity"
                className="inline-flex h-7 w-7 items-center justify-center rounded-badge border border-border text-ink hover:bg-canvas disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {ipPhones.length > 0 && (
            <div className="space-y-2.5">
              {ipPhones.map((phone, idx) => {
                const v = ipValidations[idx];
                return (
                  <div
                    key={idx}
                    className="space-y-2 rounded-control border border-border bg-surface p-3"
                  >
                    <p className="font-mono text-xs font-medium text-ink-muted">
                      IP Phone #{idx + 1}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <input
                          type="text"
                          value={phone.tagId}
                          onChange={(e) => updateIpPhoneField(idx, 'tagId', e.target.value)}
                          placeholder="IPP-006"
                          className={`w-full rounded-control border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:outline-none focus:ring-1 ${
                            v.level === 'error'
                              ? 'border-status-red-text focus:border-status-red-text focus:ring-status-red-text'
                              : 'border-border focus:border-ink focus:ring-ink'
                          }`}
                        />
                        {v.message && (
                          <p
                            className={`mt-1 flex items-center gap-1 text-[11px] font-medium ${
                              v.level === 'error'
                                ? 'text-status-red-text'
                                : 'text-status-amber-text'
                            }`}
                          >
                            <AlertCircle className="h-3 w-3 shrink-0" />
                            {v.message}
                          </p>
                        )}
                      </div>
                      <input
                        type="text"
                        value={phone.brand}
                        onChange={(e) => updateIpPhoneField(idx, 'brand', e.target.value)}
                        placeholder="Brand / Model"
                        className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                      />
                      <input
                        type="text"
                        value={phone.systemName}
                        onChange={(e) => updateIpPhoneField(idx, 'systemName', e.target.value)}
                        placeholder="System Name (e.g. SL-FD-IPP03)"
                        className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                      />
                      <input
                        type="text"
                        value={phone.macAddress}
                        onChange={(e) => updateIpPhoneField(idx, 'macAddress', e.target.value)}
                        placeholder="MAC Address (80:5E:C0:...)"
                        className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-outline w-full sm:w-auto">
            Cancel
          </button>
          <button type="submit" disabled={hasValidationError} className="btn-primary w-full sm:w-auto">
            <UserPlus className="h-4 w-4" />
            Onboard &amp; Allocate Kit
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function OffboardingModal({ holder, holderAssets, holders, onClose, onHandoverAll, onReassignOne, onReturnOne }) {
  const activeRecipients = holders.filter(
    (h) => h.status === 'Active' && h.holderId !== holder?.holderId
  );
  const [mode, setMode] = useState('reassign');
  const [toHolderId, setToHolderId] = useState(activeRecipients[0]?.holderId || '');
  const [markLeft, setMarkLeft] = useState(true);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (holder) {
      const nextRecipients = holders.filter(
        (h) => h.status === 'Active' && h.holderId !== holder.holderId
      );
      setMode('reassign');
      setToHolderId(nextRecipients[0]?.holderId || '');
      setMarkLeft(true);
      setNotes('');
    }
  }, [holder, holders]);

  if (!holder) return null;

  const handleBulkSubmit = (event) => {
    event.preventDefault();
    if (mode === 'reassign' && !toHolderId) return;
    onHandoverAll({
      fromHolderId: holder.holderId,
      toHolderId: mode === 'reassign' ? toHolderId : null,
      returnToStock: mode === 'backup',
      markPreviousLeft: markLeft,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <ModalShell
      isOpen={Boolean(holder)}
      onClose={onClose}
      title="Employee Left / Handover All"
      subtitle={`${holder.name} · ${holder.department} (${holderAssets.length} item${holderAssets.length === 1 ? '' : 's'} assigned)`}
      maxWidth="sm:max-w-lg md:max-w-xl"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setMode('reassign')}
            className={`rounded-control border px-3 py-2 text-sm font-medium transition-colors ${
              mode === 'reassign'
                ? 'border-ink bg-ink text-white'
                : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
            }`}
          >
            Handover All to Holder
          </button>
          <button
            type="button"
            onClick={() => setMode('backup')}
            className={`rounded-control border px-3 py-2 text-sm font-medium transition-colors ${
              mode === 'backup'
                ? 'border-ink bg-ink text-white'
                : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
            }`}
          >
            Return All to Backup
          </button>
        </div>

        <form onSubmit={handleBulkSubmit} className="space-y-4">
          {mode === 'reassign' && (
            <div>
              <label htmlFor="handover-recipient" className="mb-1.5 block text-sm font-medium text-ink">
                Receive All Assets
              </label>
              <select
                id="handover-recipient"
                value={toHolderId}
                onChange={(e) => setToHolderId(e.target.value)}
                required
                className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
              >
                {activeRecipients.map((recipient) => (
                  <option key={recipient.holderId} value={recipient.holderId}>
                    {recipient.name} — {recipient.department}
                    {recipient.subTeam ? ` (${recipient.subTeam})` : ''}
                    {recipient.isRoom ? ' [Room]' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="handover-notes" className="mb-1.5 block text-sm font-medium text-ink">
              Offboarding Note <span className="text-ink-muted">(optional)</span>
            </label>
            <input
              id="handover-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                mode === 'reassign'
                  ? 'e.g. Role replacement handover'
                  : 'e.g. Collected on final working day'
              }
              className="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={markLeft}
              onChange={(e) => setMarkLeft(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-ink"
            />
            <span>
              Mark <span className="font-medium">{holder.name}</span> as <span className="font-medium">Left</span>
            </span>
          </label>

          {holderAssets.length > 0 && (
            <div className="rounded-control border border-border bg-canvas/50">
              <div className="flex items-center justify-between border-b border-border px-3 py-2">
                <span className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                  Or handle individually
                </span>
                <span className="font-mono text-xs text-ink-muted">
                  {holderAssets.length} pinned
                </span>
              </div>
              <ul className="max-h-48 divide-y divide-border overflow-y-auto">
                {holderAssets.map((asset) => (
                  <li
                    key={asset.tagId}
                    className="flex flex-col gap-2 px-3 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-semibold text-ink">{asset.tagId}</span>
                      <span className="ml-2 text-ink-muted">
                        {asset.category} · {asset.brand}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onReassignOne(asset)}
                        className="rounded-badge border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:border-border-strong hover:bg-canvas"
                      >
                        Reassign
                      </button>
                      <button
                        type="button"
                        onClick={() => onReturnOne(asset)}
                        className="rounded-badge border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted hover:border-border-strong hover:text-ink"
                      >
                        Backup
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="btn-outline w-full sm:w-auto">
              Cancel
            </button>
            <button type="submit" className="btn-primary w-full sm:w-auto">
              <UserMinus className="h-4 w-4" />
              {mode === 'reassign'
                ? `Handover All (${holderAssets.length})`
                : `Return All to Backup (${holderAssets.length})`}
            </button>
          </div>
        </form>
      </div>
    </ModalShell>
  );
}

function DeleteHolderConfirmModal({ holder, holderAssets, isManager, onClose, onConfirm }) {
  if (!holder) return null;

  return (
    <ModalShell
      isOpen={Boolean(holder)}
      onClose={onClose}
      title="Delete Person & All Assigned Assets?"
      subtitle={`${holder.name} · ${holder.department}${holder.subTeam ? ` (${holder.subTeam})` : ''}`}
      maxWidth="sm:max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-control border border-status-red-border bg-status-red-bg/70 p-3.5 text-sm text-status-red-text">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-1 text-xs leading-relaxed sm:text-sm">
            <p className="font-semibold">
              This action is permanent and cannot be undone.
            </p>
            <p className="text-status-red-text/90">
              <strong className="font-semibold">{holder.name}</strong>
              {holder.optionalEmpId ? (
                <span className="font-mono"> ({holder.optionalEmpId})</span>
              ) : null}{' '}
              will be permanently removed along with{' '}
              <strong className="font-mono font-semibold">
                {holderAssets.length}
              </strong>{' '}
              assigned asset{holderAssets.length === 1 ? '' : 's'} and related assignment logs.
            </p>
          </div>
        </div>

        {isManager && (
          <p className="rounded-control border border-status-amber-border bg-status-amber-bg px-3 py-2 text-xs text-status-amber-text">
            This person is the current Department Manager for{' '}
            <strong className="font-semibold">{holder.department}</strong>. Deleting them will
            reset the manager slot to <em>No Manager Assigned</em>.
          </p>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Assets to be permanently deleted
            </span>
            <span className="rounded-badge border border-status-red-border bg-status-red-bg px-2 py-0.5 font-mono text-xs font-semibold text-status-red-text">
              {holderAssets.length}
            </span>
          </div>

          {holderAssets.length === 0 ? (
            <div className="rounded-control border border-dashed border-border-strong bg-canvas/40 px-3.5 py-4 text-center text-xs text-ink-muted">
              No assets assigned — only the holder record will be removed.
            </div>
          ) : (
            <ul className="max-h-52 divide-y divide-border overflow-y-auto rounded-control border border-border bg-surface">
              {holderAssets.map((asset) => (
                <li
                  key={asset.tagId}
                  className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 rounded-badge border border-status-red-border bg-status-red-bg/60 px-1.5 py-0.5 font-mono font-semibold text-status-red-text">
                      {asset.tagId}
                    </span>
                    <span className="truncate font-medium text-ink">{asset.category}</span>
                  </div>
                  <span className="truncate text-ink-muted">{asset.brand}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-outline w-full sm:w-auto">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(holder.holderId)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-control border border-status-red-text bg-status-red-text px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-red-text focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:w-auto"
          >
            <Trash2 className="h-4 w-4" />
            Yes, Delete Permanently
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export default function DepartmentsView() {
  const {
    assets,
    holders,
    assignmentLogs,
    departmentManagers,
    addAsset,
    reassignAsset,
    returnAsset,
    bulkReassignReturn,
    editAssetsBatch,
    handoverAll,
    onboardHolder,
    deleteHolderAndAssets,
    setDepartmentManager,
  } = useInventory();

  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [subTeamFilter, setSubTeamFilter] = useState('All');
  const [selectedHolderId, setSelectedHolderId] = useState(null);

  // Single-item modal states
  const [reassignTarget, setReassignTarget] = useState(null);
  const [returnTarget, setReturnTarget] = useState(null);
  const [offboardTarget, setOffboardTarget] = useState(null);
  const [deleteHolderTarget, setDeleteHolderTarget] = useState(null);
  const [isManagerModalOpen, setIsManagerModalOpen] = useState(false);
  const [isOnboardOpen, setIsOnboardOpen] = useState(false);
  const [isQuickAssignOpen, setIsQuickAssignOpen] = useState(false);

  // Pinout Drawer bulk selection state
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [isBulkReassignOpen, setIsBulkReassignOpen] = useState(false);
  const [isBulkReturnOpen, setIsBulkReturnOpen] = useState(false);

  // Pinout Drawer inline "Edit All" state
  const [isEditAll, setIsEditAll] = useState(false);
  const [editDrafts, setEditDrafts] = useState({});

  // Session tracker for newly assigned items inside drawer (holderId -> string[])
  const [newlyAssignedByHolder, setNewlyAssignedByHolder] = useState({});

  const departmentSummaries = useMemo(() => {
    return DEPARTMENTS.map((dept) => {
      const deptHolders = holders.filter((h) => h.department === dept);
      const deptHolderIds = new Set(deptHolders.map((h) => h.holderId));
      const deptAssets = assets.filter((a) => a.assignedTo && deptHolderIds.has(a.assignedTo));
      const hasRoom = deptHolders.some((h) => h.isRoom);
      const managerId = departmentManagers[dept];
      const manager = managerId ? holders.find((h) => h.holderId === managerId) || null : null;
      return {
        name: dept,
        totalHolders: deptHolders.length,
        totalAssets: deptAssets.length,
        hasRoom,
        manager,
      };
    });
  }, [assets, holders, departmentManagers]);

  const deptHolders = useMemo(() => {
    if (!selectedDepartment) return [];
    let list = holders.filter((h) => h.department === selectedDepartment);
    if (selectedDepartment === 'Logistics' && subTeamFilter !== 'All') {
      list = list.filter((h) => h.subTeam === subTeamFilter);
    }
    return list;
  }, [holders, selectedDepartment, subTeamFilter]);

  const selectedManager = useMemo(() => {
    if (!selectedDepartment) return null;
    const managerId = departmentManagers[selectedDepartment];
    return managerId ? holders.find((h) => h.holderId === managerId) || null : null;
  }, [selectedDepartment, departmentManagers, holders]);

  const selectedManagerAssets = useMemo(
    () => (selectedManager ? assets.filter((a) => a.assignedTo === selectedManager.holderId) : []),
    [assets, selectedManager]
  );

  const selectedHolder = useMemo(
    () => holders.find((h) => h.holderId === selectedHolderId) || null,
    [holders, selectedHolderId]
  );

  const holderNewTags = useMemo(
    () => new Set(selectedHolderId ? newlyAssignedByHolder[selectedHolderId] || [] : []),
    [selectedHolderId, newlyAssignedByHolder]
  );

  const selectedHolderAssets = useMemo(() => {
    if (!selectedHolder) return [];
    const owned = assets.filter((a) => a.assignedTo === selectedHolder.holderId);
    // Surface newly assigned items at the top of the pinout list
    return [...owned].sort((a, b) => {
      const aNew = holderNewTags.has(a.tagId) ? 1 : 0;
      const bNew = holderNewTags.has(b.tagId) ? 1 : 0;
      return bNew - aNew;
    });
  }, [assets, selectedHolder, holderNewTags]);

  // Reset drawer transient UI when switching holders or closing
  useEffect(() => {
    setSelectedTagIds([]);
    setIsEditAll(false);
    setEditDrafts({});
  }, [selectedHolderId]);

  // Prune any selected Tag IDs that are no longer assigned to the current holder
  useEffect(() => {
    const ownedSet = new Set(selectedHolderAssets.map((a) => a.tagId));
    setSelectedTagIds((prev) => prev.filter((tag) => ownedSet.has(tag)));
  }, [selectedHolderAssets]);

  const handleOpenDepartment = (dept) => {
    setSelectedDepartment(dept);
    setSubTeamFilter('All');
  };

  const handleExportDepartment = () => {
    if (!selectedDepartment) return;
    exportInventoryWorkbook({
      assets,
      holders,
      assignmentLogs,
      department: selectedDepartment,
      subTeam: selectedDepartment === 'Logistics' ? subTeamFilter : 'All',
    });
  };

  const exportButtonLabel = selectedDepartment
    ? selectedDepartment === 'Logistics' && subTeamFilter !== 'All'
      ? `Export ${selectedDepartment} (${subTeamFilter}) (.xlsx)`
      : `Export ${selectedDepartment} (.xlsx)`
    : '';

  // Bulk selection toggles
  const allSelected =
    selectedHolderAssets.length > 0 && selectedTagIds.length === selectedHolderAssets.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedTagIds([]);
    } else {
      setSelectedTagIds(selectedHolderAssets.map((a) => a.tagId));
    }
  };

  const toggleSelectOne = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  };

  // Inline Edit All helpers
  const startEditAll = () => {
    const drafts = {};
    selectedHolderAssets.forEach((asset) => {
      drafts[asset.tagId] = {
        tagId: asset.tagId,
        brand: asset.brand || '',
        systemName: asset.systemName || '',
        macAddress: asset.macAddress || '',
        processor: asset.processor || '',
        ram: asset.ram || '',
        storage: asset.storage || '',
        gpu: asset.gpu || '',
        notes: asset.notes || '',
      };
    });
    setEditDrafts(drafts);
    setSelectedTagIds([]);
    setIsEditAll(true);
  };

  const cancelEditAll = () => {
    setIsEditAll(false);
    setEditDrafts({});
  };

  const updateDraftField = (originalTagId, field, value) => {
    setEditDrafts((prev) => ({
      ...prev,
      [originalTagId]: {
        ...prev[originalTagId],
        [field]: value,
      },
    }));
  };

  const editAllValidations = useMemo(() => {
    if (!isEditAll) return {};
    const untouchedAssets = assets.filter(
      (a) => !Object.prototype.hasOwnProperty.call(editDrafts, a.tagId)
    );
    const map = {};
    selectedHolderAssets.forEach((asset) => {
      const draft = editDrafts[asset.tagId];
      if (!draft) return;
      const otherDraftTags = Object.entries(editDrafts)
        .filter(([orig]) => orig !== asset.tagId)
        .map(([, d]) => d.tagId);
      const tagCheck = validateTagId(draft.tagId, asset.category, untouchedAssets, {
        extraExistingTags: otherDraftTags,
      });
      const brandError = !String(draft.brand || '').trim() ? 'Brand is required.' : '';
      map[asset.tagId] = {
        tag: tagCheck,
        brandError,
        hasError: !tagCheck.valid || Boolean(brandError),
      };
    });
    return map;
  }, [isEditAll, editDrafts, assets, selectedHolderAssets]);

  const hasEditAllErrors = Object.values(editAllValidations).some((v) => v.hasError);

  const handleSaveAllChanges = () => {
    if (hasEditAllErrors) return;
    const edits = selectedHolderAssets
      .filter((asset) => editDrafts[asset.tagId])
      .map((asset) => ({
        originalTagId: asset.tagId,
        updates: editDrafts[asset.tagId],
      }));
    editAssetsBatch({ edits });
    if (selectedHolderId) {
      setNewlyAssignedByHolder((prev) => {
        const current = prev[selectedHolderId];
        if (!current || current.length === 0) return prev;
        const renameMap = new Map(
          edits.map((e) => [e.originalTagId, String(e.updates.tagId || e.originalTagId).trim().toUpperCase()])
        );
        return {
          ...prev,
          [selectedHolderId]: current.map((tag) => renameMap.get(tag) || tag),
        };
      });
    }
    setIsEditAll(false);
    setEditDrafts({});
  };

  const markNewlyAssigned = (holderId, tagId) => {
    const clean = String(tagId || '').trim().toUpperCase();
    if (!holderId || !clean) return;
    setNewlyAssignedByHolder((prev) => {
      const existing = prev[holderId] || [];
      if (existing.includes(clean)) return prev;
      return { ...prev, [holderId]: [clean, ...existing] };
    });
  };

  const handleQuickAssignExisting = (payload) => {
    reassignAsset(payload);
    markNewlyAssigned(payload.holderId, payload.tagId);
  };

  const handleQuickAddNew = (payload) => {
    addAsset(payload);
    markNewlyAssigned(payload.assignedTo, payload.tagId);
  };

  const handleConfirmDeleteHolder = (holderId) => {
    deleteHolderAndAssets({ holderId });
    setDeleteHolderTarget(null);
    setSelectedHolderId(null);
    setNewlyAssignedByHolder((prev) => {
      if (!prev[holderId]) return prev;
      const next = { ...prev };
      delete next[holderId];
      return next;
    });
  };

  return (
    <section className="space-y-6">
      {/* Header / Breadcrumb */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          {selectedDepartment ? (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setSelectedDepartment(null)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4" />
                All Departments
              </button>
              <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                {selectedDepartment}
              </h1>
              <p className="text-sm text-ink-muted">
                Inspect manager &amp; team pinouts, export department reports, onboard staff, or process handovers.
              </p>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                Departments
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                Drill down from department cards to holder rows and individual hardware pinouts.
              </p>
            </>
          )}
        </div>

        {/* Actions when inside a department */}
        {selectedDepartment && (
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            {selectedDepartment === 'Logistics' && (
              <div className="inline-flex w-fit items-center gap-1 rounded-control border border-border bg-surface p-1">
                {['All', ...LOGISTICS_SUB_TEAMS].map((team) => {
                  const active = subTeamFilter === team;
                  return (
                    <button
                      key={team}
                      type="button"
                      onClick={() => setSubTeamFilter(team)}
                      className={`relative rounded-badge px-3 py-1.5 text-xs font-medium transition-colors ${
                        active ? 'text-white' : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="logisticsSubTeam"
                          transition={{ duration: 0.18, ease: FAST_EASE }}
                          className="absolute inset-0 rounded-badge bg-ink"
                        />
                      )}
                      <span className="relative z-10">{team}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={handleExportDepartment}
              className="btn-outline w-full sm:w-auto"
            >
              <Download className="h-4 w-4" />
              <span className="truncate">{exportButtonLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsOnboardOpen(true)}
              className="btn-primary w-full sm:w-auto"
            >
              <UserPlus className="h-4 w-4" />
              Onboard / Allocate Kit
            </button>
          </div>
        )}
      </div>

      {/* Level 1: Department Grid */}
      {!selectedDepartment && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {departmentSummaries.map((dept, index) => (
            <motion.button
              key={dept.name}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.26, delay: Math.min(index * 0.03, 0.36), ease: FAST_EASE }}
              onClick={() => handleOpenDepartment(dept.name)}
              className="surface-card-interactive group flex flex-col justify-between p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-border bg-canvas text-ink">
                  {dept.hasRoom ? (
                    <DoorOpen className="h-4 w-4" />
                  ) : (
                    <Building2 className="h-4 w-4" />
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {dept.name === 'Logistics' && (
                    <span className="rounded-badge border border-border bg-canvas px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
                      GGL · CL
                    </span>
                  )}
                  {dept.hasRoom && (
                    <span className="rounded-badge border border-border bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                      Room
                    </span>
                  )}
                  <ChevronRight className="h-4 w-4 text-ink-subtle transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-ink" />
                </div>
              </div>

              <div className="mt-4">
                <h2 className="text-base font-semibold leading-snug tracking-tight text-ink">{dept.name}</h2>
                <p className="mt-1 truncate text-xs text-ink-muted">
                  {dept.manager ? `Mgr: ${dept.manager.name}` : 'No Manager Assigned'}
                </p>
                <div className="mt-3 flex items-center gap-4 border-t border-border pt-3 text-sm text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" />
                    <strong className="font-mono font-medium tabular-nums text-ink">{dept.totalHolders}</strong>{' '}
                    holder{dept.totalHolders === 1 ? '' : 's'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Box className="h-3.5 w-3.5" />
                    <strong className="font-mono font-medium tabular-nums text-ink">{dept.totalAssets}</strong>{' '}
                    asset{dept.totalAssets === 1 ? '' : 's'}
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Level 2: Manager Slot Banner + Holder List */}
      {selectedDepartment && (
        <div className="space-y-4">
          <div className="surface-card flex flex-col gap-4 border-l-4 border-l-ink p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-border bg-canvas text-ink">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                  Department Manager
                </p>
                {selectedManager ? (
                  <>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-ink">{selectedManager.name}</h2>
                      <span className="font-mono text-xs text-ink-muted">
                        {selectedManager.holderId}
                        {selectedManager.optionalEmpId ? ` · ${selectedManager.optionalEmpId}` : ''}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-mono text-xs text-ink-muted">
                      {summarizeHolderAssets(selectedManagerAssets)}
                    </p>
                  </>
                ) : (
                  <p className="mt-0.5 text-sm font-medium text-ink-muted">
                    No Manager Assigned
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:shrink-0 sm:flex-row">
              {selectedManager && (
                <button
                  type="button"
                  onClick={() => setSelectedHolderId(selectedManager.holderId)}
                  className="btn-outline w-full text-sm sm:w-auto"
                >
                  View Pinout
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsManagerModalOpen(true)}
                className={`${selectedManager ? 'btn-outline' : 'btn-primary'} w-full text-sm sm:w-auto`}
              >
                {selectedManager ? 'Change Manager' : 'Assign Manager'}
              </button>
            </div>
          </div>

          <div className="surface-card overflow-hidden">
            <div className="hidden grid-cols-12 border-b border-border bg-canvas/60 px-5 py-3 text-xs font-medium uppercase tracking-wide text-ink-muted md:grid">
              <div className="col-span-4">Holder</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-5">Assigned Items Summary</div>
              <div className="col-span-1 text-right">Count</div>
            </div>

            {deptHolders.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-ink-muted">
                No holders found for this filter.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {deptHolders.map((holder) => {
                  const holderAssets = assets.filter((a) => a.assignedTo === holder.holderId);
                  const isManager = selectedManager?.holderId === holder.holderId;
                  return (
                    <li key={holder.holderId}>
                      <button
                        type="button"
                        onClick={() => setSelectedHolderId(holder.holderId)}
                        className="flex w-full flex-col gap-2.5 px-4 py-4 text-left transition-colors hover:bg-canvas/60 focus-visible:bg-canvas/80 focus-visible:outline-none md:grid md:grid-cols-12 md:items-center md:gap-3 md:px-5"
                      >
                        <div className="flex items-start justify-between gap-2 md:col-span-4 md:block md:min-w-0">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-sm font-semibold text-ink">
                                {holder.name}
                              </span>
                              {isManager && (
                                <span className="rounded-badge border border-ink/20 bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink">
                                  Manager
                                </span>
                              )}
                              {holder.subTeam && (
                                <span className="rounded-badge border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
                                  {holder.subTeam}
                                </span>
                              )}
                              {holder.isRoom && (
                                <span className="rounded-badge border border-border bg-surface px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                                  Room
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 font-mono text-xs text-ink-muted">
                              {holder.holderId}
                              {holder.optionalEmpId ? ` · ${holder.optionalEmpId}` : ''}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1 md:hidden">
                            {holder.status === 'Active' ? (
                              <span className="badge-assigned">Active</span>
                            ) : (
                              <span className="inline-flex items-center rounded-badge border border-border-strong bg-canvas px-2 py-0.5 text-xs font-medium text-ink-muted">
                                Left
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="hidden md:col-span-2 md:block">
                          {holder.status === 'Active' ? (
                            <span className="badge-assigned">Active</span>
                          ) : (
                            <span className="inline-flex items-center rounded-badge border border-border-strong bg-canvas px-2 py-0.5 text-xs font-medium text-ink-muted">
                              Left
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 md:col-span-5 md:block md:min-w-0">
                          <p className="truncate font-mono text-xs text-ink sm:text-sm md:text-xs">
                            {summarizeHolderAssets(holderAssets)}
                          </p>
                          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-sm font-semibold text-ink md:hidden">
                            {holderAssets.length}
                            <ChevronRight className="h-4 w-4 text-ink-subtle" />
                          </span>
                        </div>

                        <div className="hidden items-center justify-end gap-1 md:col-span-1 md:flex">
                          <span className="font-mono text-sm font-semibold text-ink">
                            {holderAssets.length}
                          </span>
                          <ChevronRight className="h-4 w-4 text-ink-subtle" />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Level 3: Employee Pinout Slide-Over Drawer */}
      <SlideOverDrawer
        isOpen={Boolean(selectedHolder)}
        onClose={() => setSelectedHolderId(null)}
        title={selectedHolder?.name || ''}
        subtitle={
          selectedHolder ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span>{selectedHolder.department}</span>
              {selectedHolder.subTeam && <span>· {selectedHolder.subTeam}</span>}
              {selectedHolder.optionalEmpId && (
                <span className="font-mono">· {selectedHolder.optionalEmpId}</span>
              )}
              <span>· {selectedHolderAssets.length} asset(s)</span>
            </div>
          ) : null
        }
        maxWidth="sm:max-w-lg md:max-w-2xl"
      >
        {selectedHolder && (
          <div className="space-y-4">
            {/* Holder summary + quick actions */}
            <div className="flex flex-col gap-3 rounded-card border border-border bg-canvas/60 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-ink">
                  {selectedHolder.isRoom ? (
                    <DoorOpen className="h-5 w-5" />
                  ) : (
                    <Users className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-ink-muted">
                      {selectedHolder.holderId}
                    </span>
                    {selectedHolder.status === 'Active' ? (
                      <span className="badge-assigned">Active</span>
                    ) : (
                      <span className="rounded-badge border border-border-strong bg-surface px-2 py-0.5 text-xs font-medium text-ink-muted">
                        Left
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">
                    {summarizeHolderAssets(selectedHolderAssets)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedHolder.status === 'Active' && (
                  <button
                    type="button"
                    onClick={() => setIsQuickAssignOpen(true)}
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Assign / Add Item
                  </button>
                )}

                {selectedHolderAssets.length > 0 && !isEditAll && (
                  <button
                    type="button"
                    onClick={startEditAll}
                    className="btn-outline px-3 py-1.5 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit All
                  </button>
                )}

                {!selectedHolder.isRoom &&
                  (selectedHolderAssets.length > 0 || selectedHolder.status === 'Active') && (
                    <button
                      type="button"
                      onClick={() => setOffboardTarget(selectedHolder)}
                      className="btn-outline ml-auto px-3 py-1.5 text-xs"
                    >
                      <UserMinus className="h-3.5 w-3.5" />
                      Employee Left / Handover All
                    </button>
                  )}
              </div>
            </div>

            {/* Edit All Sticky Toolbar */}
            {isEditAll && (
              <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-control border border-ink bg-surface px-3.5 py-2.5 shadow-card">
                <div className="text-xs">
                  <p className="font-semibold text-ink">Inline Edit Mode ({selectedHolderAssets.length} items)</p>
                  {hasEditAllErrors && (
                    <p className="flex items-center gap-1 font-medium text-status-red-text">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Fix highlighted Tag ID or Brand errors before saving.
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={cancelEditAll}
                    className="btn-outline px-2.5 py-1.5 text-xs"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAllChanges}
                    disabled={hasEditAllErrors}
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Save All Changes
                  </button>
                </div>
              </div>
            )}

            {/* Select All & Bulk Action Bar */}
            {!isEditAll && selectedHolderAssets.length > 0 && (
              <div className="flex flex-col gap-2 rounded-control border border-border bg-surface px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-border-strong accent-ink"
                  />
                  <span>
                    Select All{' '}
                    <span className="font-mono text-ink-muted">
                      ({selectedTagIds.length}/{selectedHolderAssets.length})
                    </span>
                  </span>
                </label>

                {selectedTagIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsBulkReassignOpen(true)}
                      className="btn-primary px-2.5 py-1.5 text-xs"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      Reassign Selected ({selectedTagIds.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsBulkReturnOpen(true)}
                      className="btn-outline px-2.5 py-1.5 text-xs"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      Return Selected to Backup
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Pinned Assets List */}
            {selectedHolderAssets.length === 0 ? (
              <div className="rounded-card border border-dashed border-border-strong bg-canvas/30 px-6 py-10 text-center text-sm text-ink-muted">
                No assets are currently pinned to {selectedHolder.name}.
              </div>
            ) : (
              <div className="space-y-3">
                {selectedHolderAssets.map((asset) => {
                  const compute = isComputeCategory(asset.category);
                  const network = hasNetworkIdentity(asset.category);
                  const isChecked = selectedTagIds.includes(asset.tagId);
                  const isNew = holderNewTags.has(asset.tagId);
                  const draft = editDrafts[asset.tagId];
                  const validation = editAllValidations[asset.tagId];

                  if (isEditAll && draft) {
                    return (
                      <div
                        key={asset.tagId}
                        className={`space-y-3 rounded-card border bg-surface p-4 ${
                          validation?.hasError ? 'border-status-red-text' : 'border-border-strong'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-ink-muted">
                            {asset.category} · Editing {asset.tagId}
                          </span>
                          <StatusBadge status={asset.status} />
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-ink-muted">
                              Tag ID
                            </label>
                            <input
                              type="text"
                              value={draft.tagId}
                              onChange={(e) => updateDraftField(asset.tagId, 'tagId', e.target.value)}
                              className={`w-full rounded-control border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:outline-none focus:ring-1 ${
                                validation?.tag.level === 'error'
                                  ? 'border-status-red-text focus:border-status-red-text focus:ring-status-red-text'
                                  : validation?.tag.level === 'warning'
                                    ? 'border-status-amber-text focus:border-status-amber-text focus:ring-status-amber-text'
                                    : 'border-border focus:border-ink focus:ring-ink'
                              }`}
                            />
                            {validation?.tag.message && (
                              <p
                                className={`mt-1 flex items-center gap-1 text-[11px] font-medium ${
                                  validation.tag.level === 'error'
                                    ? 'text-status-red-text'
                                    : 'text-status-amber-text'
                                }`}
                              >
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                {validation.tag.message}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-ink-muted">
                              Brand / Model
                            </label>
                            <input
                              type="text"
                              value={draft.brand}
                              onChange={(e) => updateDraftField(asset.tagId, 'brand', e.target.value)}
                              className={`w-full rounded-control border bg-surface px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-1 ${
                                validation?.brandError
                                  ? 'border-status-red-text focus:border-status-red-text focus:ring-status-red-text'
                                  : 'border-border focus:border-ink focus:ring-ink'
                              }`}
                            />
                            {validation?.brandError && (
                              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-status-red-text">
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                {validation.brandError}
                              </p>
                            )}
                          </div>

                          {network && (
                            <>
                              <div>
                                <label className="mb-1 block text-[11px] font-medium text-ink-muted">
                                  System Name
                                </label>
                                <input
                                  type="text"
                                  value={draft.systemName}
                                  onChange={(e) =>
                                    updateDraftField(asset.tagId, 'systemName', e.target.value)
                                  }
                                  className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] font-medium text-ink-muted">
                                  MAC Address
                                </label>
                                <input
                                  type="text"
                                  value={draft.macAddress}
                                  onChange={(e) =>
                                    updateDraftField(asset.tagId, 'macAddress', e.target.value)
                                  }
                                  className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                                />
                              </div>
                            </>
                          )}

                          {compute && (
                            <>
                              <div>
                                <label className="mb-1 block text-[11px] font-medium text-ink-muted">
                                  Processor
                                </label>
                                <input
                                  type="text"
                                  value={draft.processor}
                                  onChange={(e) =>
                                    updateDraftField(asset.tagId, 'processor', e.target.value)
                                  }
                                  className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] font-medium text-ink-muted">
                                  RAM
                                </label>
                                <input
                                  type="text"
                                  value={draft.ram}
                                  onChange={(e) => updateDraftField(asset.tagId, 'ram', e.target.value)}
                                  className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] font-medium text-ink-muted">
                                  Storage
                                </label>
                                <input
                                  type="text"
                                  value={draft.storage}
                                  onChange={(e) =>
                                    updateDraftField(asset.tagId, 'storage', e.target.value)
                                  }
                                  className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] font-medium text-ink-muted">
                                  GPU
                                </label>
                                <input
                                  type="text"
                                  value={draft.gpu}
                                  onChange={(e) => updateDraftField(asset.tagId, 'gpu', e.target.value)}
                                  className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                                />
                              </div>
                            </>
                          )}

                          <div className="sm:col-span-2">
                            <label className="mb-1 block text-[11px] font-medium text-ink-muted">
                              Notes
                            </label>
                            <input
                              type="text"
                              value={draft.notes}
                              onChange={(e) => updateDraftField(asset.tagId, 'notes', e.target.value)}
                              className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={asset.tagId}
                      className={`rounded-card border bg-surface p-4 transition-colors ${
                        isChecked ? 'border-ink ring-1 ring-ink/10' : 'border-border'
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectOne(asset.tagId)}
                            aria-label={`Select ${asset.tagId}`}
                            className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-border-strong accent-ink"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-badge border border-border bg-canvas px-2 py-0.5 font-mono text-xs font-semibold text-ink">
                                {asset.tagId}
                              </span>
                              <span className="text-xs font-medium text-ink-muted">
                                {asset.category}
                              </span>
                              <StatusBadge status={asset.status} />
                              {isNew && (
                                <span className="inline-flex items-center rounded-badge border border-status-emerald-border bg-status-emerald-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-emerald-text">
                                  New
                                </span>
                              )}
                            </div>
                            <h3 className="mt-2 text-sm font-semibold text-ink">{asset.brand}</h3>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 pl-7 sm:pl-0">
                          <button
                            type="button"
                            onClick={() => setReassignTarget(asset)}
                            className="btn-outline flex-1 px-2.5 py-1.5 text-xs sm:flex-none"
                          >
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                            Reassign
                          </button>
                          <button
                            type="button"
                            onClick={() => setReturnTarget(asset)}
                            className="btn-outline flex-1 px-2.5 py-1.5 text-xs sm:flex-none"
                          >
                            <Undo2 className="h-3.5 w-3.5" />
                            Return
                          </button>
                        </div>
                      </div>

                      {network && (
                        <div className="mt-3 grid grid-cols-1 gap-2 rounded-control border border-border bg-canvas/50 p-3 text-xs sm:ml-7 sm:grid-cols-2">
                          <div className="flex items-center gap-2">
                            <Wifi className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                            <span className="text-ink-muted">System Name:</span>
                            <span className="truncate font-mono font-medium text-ink">
                              {asset.systemName || '—'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-ink-muted">MAC:</span>
                            <span className="truncate font-mono font-medium text-ink">
                              {asset.macAddress || '—'}
                            </span>
                          </div>

                          {compute && (
                            <>
                              <div className="flex items-center gap-2">
                                <Cpu className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                                <span className="text-ink-muted">Processor:</span>
                                <span className="truncate font-medium text-ink">
                                  {asset.processor || '—'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-ink-muted">RAM:</span>
                                <span className="truncate font-mono font-medium text-ink">
                                  {asset.ram || '—'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-ink-muted">Storage:</span>
                                <span className="truncate font-mono font-medium text-ink">
                                  {asset.storage || '—'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-ink-muted">GPU:</span>
                                <span className="truncate font-medium text-ink">
                                  {asset.gpu || '—'}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      )}

                      {asset.notes && (
                        <p className="mt-2.5 text-xs text-ink-muted sm:ml-7">{asset.notes}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Subtle Danger Zone */}
            <div className="mt-6 flex flex-col gap-3 rounded-card border border-status-red-border/80 bg-status-red-bg/35 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-status-red-text">
                  Danger Zone
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Mistake cleanup: permanently remove{' '}
                  <span className="font-medium text-ink">{selectedHolder.name}</span> and all{' '}
                  <span className="font-mono font-medium text-ink">
                    {selectedHolderAssets.length}
                  </span>{' '}
                  assigned asset{selectedHolderAssets.length === 1 ? '' : 's'}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteHolderTarget(selectedHolder)}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-control border border-status-red-border bg-surface px-3 py-2 text-xs font-medium text-status-red-text transition-colors hover:border-status-red-text/60 hover:bg-status-red-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-red-text focus-visible:ring-offset-2 sm:w-auto"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Person &amp; All Assigned Assets
              </button>
            </div>
          </div>
        )}
      </SlideOverDrawer>

      {/* Modals */}
      <SetManagerModal
        department={isManagerModalOpen ? selectedDepartment : null}
        currentManagerId={selectedManager?.holderId || ''}
        holders={holders}
        onClose={() => setIsManagerModalOpen(false)}
        onSave={setDepartmentManager}
      />
      <QuickAssignItemModal
        isOpen={isQuickAssignOpen}
        holder={selectedHolder}
        assets={assets}
        onClose={() => setIsQuickAssignOpen(false)}
        onAssignExisting={handleQuickAssignExisting}
        onAddNew={handleQuickAddNew}
      />
      <BulkReassignModal
        isOpen={isBulkReassignOpen}
        tagIds={selectedTagIds}
        currentHolderId={selectedHolder?.holderId || null}
        holders={holders}
        onClose={() => setIsBulkReassignOpen(false)}
        onConfirm={bulkReassignReturn}
      />
      <BulkReturnModal
        isOpen={isBulkReturnOpen}
        tagIds={selectedTagIds}
        onClose={() => setIsBulkReturnOpen(false)}
        onConfirm={bulkReassignReturn}
      />
      <OnboardingKitModal
        isOpen={isOnboardOpen}
        department={selectedDepartment}
        assets={assets}
        onClose={() => setIsOnboardOpen(false)}
        onSubmit={onboardHolder}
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
      <OffboardingModal
        holder={offboardTarget}
        holderAssets={
          offboardTarget ? assets.filter((a) => a.assignedTo === offboardTarget.holderId) : []
        }
        holders={holders}
        onClose={() => setOffboardTarget(null)}
        onHandoverAll={handoverAll}
        onReassignOne={(asset) => setReassignTarget(asset)}
        onReturnOne={(asset) => setReturnTarget(asset)}
      />
      <DeleteHolderConfirmModal
        holder={deleteHolderTarget}
        holderAssets={
          deleteHolderTarget
            ? assets.filter((a) => a.assignedTo === deleteHolderTarget.holderId)
            : []
        }
        isManager={
          deleteHolderTarget
            ? departmentManagers[deleteHolderTarget.department] === deleteHolderTarget.holderId
            : false
        }
        onClose={() => setDeleteHolderTarget(null)}
        onConfirm={handleConfirmDeleteHolder}
      />
    </section>
  );
}
