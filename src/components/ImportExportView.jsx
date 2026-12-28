import { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  X,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  DEPARTMENTS,
  INITIAL_ASSETS,
  INITIAL_HOLDERS,
  INITIAL_ASSIGNMENT_LOGS,
} from '../data/mockData';
import { useInventory } from '../context/InventoryContext';
import {
  exportInventoryWorkbook,
  exportTemplateWorkbook,
  getFilteredExportData,
} from '../utils/exportExcel';
import { ModalShell } from './shared/ui';

const TEMPLATE_SAMPLE_ROWS = [
  {
    'Tag ID': 'DTPL-011',
    Category: 'CPU',
    Brand: 'Dell OptiPlex 7020 Tower',
    'System Name': 'SL-ACC-WS02',
    'MAC Address': '00:1A:2B:3C:4D:99',
    Processor: 'Intel Core i5-14500',
    RAM: '16 GB',
    Storage: '512 GB NVMe SSD',
    GPU: 'Intel UHD Graphics 770',
    Status: 'Assigned',
    'Holder Name': 'Rajesh Gupta',
    Department: 'Accounts',
    'Sub-Team': '',
    Notes: 'Sample CPU workstation entry',
  },
  {
    'Tag ID': 'DTPL-012',
    Category: 'Laptop',
    Brand: 'Lenovo ThinkPad T14 Gen 5',
    'System Name': 'SL-DEV-LT03',
    'MAC Address': 'E8:6A:64:92:99:12',
    Processor: 'Intel Core Ultra 5 125U',
    RAM: '16 GB',
    Storage: '512 GB NVMe SSD',
    GPU: 'Intel Graphics',
    Status: 'In Stock',
    'Holder Name': '',
    Department: '',
    'Sub-Team': '',
    Notes: 'Sample unassigned backup laptop',
  },
  {
    'Tag ID': 'MON-007',
    Category: 'Monitor',
    Brand: 'Dell P2423D 24"',
    'System Name': '',
    'MAC Address': '',
    Processor: '',
    RAM: '',
    Storage: '',
    GPU: '',
    Status: 'Assigned',
    'Holder Name': 'Aarav Mehta',
    Department: 'MD / Founder Office',
    'Sub-Team': '',
    Notes: 'Sample peripheral monitor entry',
  },
];

const normalizeKey = (key) => String(key || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');

const getField = (row, ...aliases) => {
  const entries = Object.entries(row);
  for (const alias of aliases) {
    const target = normalizeKey(alias);
    const match = entries.find(([k]) => normalizeKey(k) === target);
    if (match && match[1] !== undefined && match[1] !== null) {
      return String(match[1]).trim();
    }
  }
  return '';
};

const getNextNumericId = (items, keyName, prefix) => {
  const maxNumber = items.reduce((max, item) => {
    const match = String(item[keyName] || '').match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return { prefix, next: maxNumber + 1 };
};

const holderLookupKey = (name, department) =>
  `${String(name || '').trim().toLowerCase()}||${String(department || '').trim().toLowerCase()}`;

export default function ImportExportView() {
  const { assets, holders, assignmentLogs, bulkImport, resetDemo } = useInventory();
  const fileInputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [fileName, setFileName] = useState('');
  const [previewRows, setPreviewRows] = useState([]);
  const [importBanner, setImportBanner] = useState(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [exportDepartment, setExportDepartment] = useState('All');

  const exportPreview = getFilteredExportData({
    assets,
    holders,
    assignmentLogs,
    department: exportDepartment,
  });

  const handleDownloadTemplate = () => {
    exportTemplateWorkbook(TEMPLATE_SAMPLE_ROWS);
  };

  const handleExportInventory = () => {
    exportInventoryWorkbook({
      assets,
      holders,
      assignmentLogs,
      department: exportDepartment,
    });
  };

  const parseUploadedFile = (file) => {
    if (!file) return;
    setUploadError('');
    setImportBanner(null);
    setResetSuccess(false);

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'xlsx' && ext !== 'csv') {
      setUploadError('Unsupported file format. Please upload a .xlsx or .csv file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const buffer = new Uint8Array(event.target.result);
        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) {
          setUploadError('The uploaded workbook contains no sheets.');
          return;
        }

        const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName], {
          defval: '',
        });

        if (rawRows.length === 0) {
          setUploadError('No data rows found in the uploaded file.');
          return;
        }

        const existingTags = new Set(assets.map((a) => a.tagId.trim().toUpperCase()));
        const existingHolderKeys = new Set(
          holders.map((h) => holderLookupKey(h.name, h.department))
        );
        const seenTags = new Set();

        const validated = rawRows
          .map((row, index) => {
            const tagId = getField(row, 'Tag ID', 'tagId').toUpperCase();
            const category = getField(row, 'Category') || 'CPU';
            const brand = getField(row, 'Brand', 'Model', 'Brand & Model');
            const systemName = getField(row, 'System Name', 'Hostname', 'systemName');
            const macAddress = getField(row, 'MAC Address', 'MAC', 'macAddress');
            const processor = getField(row, 'Processor', 'CPU');
            const ram = getField(row, 'RAM', 'Memory');
            const storage = getField(row, 'Storage', 'Disk');
            const gpu = getField(row, 'GPU', 'Graphics');
            const rawStatus = getField(row, 'Status');
            const holderName = getField(row, 'Holder Name', 'Holder', 'Assigned To');
            const department = getField(row, 'Department', 'Dept');
            const subTeam = getField(row, 'Sub-Team', 'SubTeam', 'Sub Team');
            const notes = getField(row, 'Notes', 'Remarks');

            // Skip completely blank trailing rows
            if (!tagId && !brand && !holderName && !department && !notes) {
              return null;
            }

            let validationStatus = 'New';
            let duplicateReason = '';
            if (!tagId) {
              validationStatus = 'Invalid';
              duplicateReason = 'Missing Tag ID';
            } else if (existingTags.has(tagId)) {
              validationStatus = 'Duplicate';
              duplicateReason = 'Exists in inventory';
            } else if (seenTags.has(tagId)) {
              validationStatus = 'Duplicate';
              duplicateReason = 'Duplicate in file';
            } else {
              seenTags.add(tagId);
            }

            const normalizedStatus =
              rawStatus === 'Faulty'
                ? 'Faulty'
                : holderName
                  ? 'Assigned'
                  : rawStatus === 'In Stock'
                    ? 'In Stock'
                    : 'In Stock';

            let createsHolder = false;
            if (validationStatus === 'New' && holderName && department) {
              const hKey = holderLookupKey(holderName, department);
              if (!existingHolderKeys.has(hKey)) {
                createsHolder = true;
              }
            }

            return {
              rowKey: `${index}-${tagId || 'empty'}`,
              tagId,
              category,
              brand: brand || 'Unspecified',
              systemName: systemName || null,
              macAddress: macAddress || null,
              processor: processor || null,
              ram: ram || null,
              storage: storage || null,
              gpu: gpu || null,
              status: normalizedStatus,
              holderName,
              department,
              subTeam: subTeam || null,
              notes,
              validationStatus,
              duplicateReason,
              createsHolder,
            };
          })
          .filter(Boolean);

        if (validated.length === 0) {
          setUploadError('No populated asset rows were found after ignoring blank rows.');
          return;
        }

        setFileName(file.name);
        setPreviewRows(validated);
      } catch {
        setUploadError('Unable to parse file. Ensure it is a valid .xlsx or .csv workbook.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleClearPreview = () => {
    setPreviewRows([]);
    setFileName('');
    setUploadError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleConfirmImport = () => {
    const newRows = previewRows.filter((r) => r.validationStatus === 'New');
    if (newRows.length === 0) return;

    const holderByKey = new Map(
      holders.map((h) => [holderLookupKey(h.name, h.department), h])
    );
    const holderCounter = getNextNumericId(holders, 'holderId', 'HLD-');
    const logCounter = getNextNumericId(assignmentLogs, 'logId', 'LOG-');

    const newHolders = [];
    const newAssets = [];
    const newLogs = [];
    const now = new Date().toISOString();

    newRows.forEach((row) => {
      let assignedHolder = null;
      if (row.holderName && row.department) {
        const key = holderLookupKey(row.holderName, row.department);
        if (holderByKey.has(key)) {
          assignedHolder = holderByKey.get(key);
        } else {
          assignedHolder = {
            holderId: `${holderCounter.prefix}${String(holderCounter.next).padStart(3, '0')}`,
            name: row.holderName,
            optionalEmpId: null,
            department: row.department,
            subTeam: row.subTeam,
            isRoom: row.department.toLowerCase().includes('conference room'),
            status: 'Active',
          };
          holderCounter.next += 1;
          holderByKey.set(key, assignedHolder);
          newHolders.push(assignedHolder);
        }
      }

      newAssets.push({
        tagId: row.tagId,
        category: row.category,
        brand: row.brand,
        systemName: row.systemName,
        macAddress: row.macAddress,
        processor: row.processor,
        ram: row.ram,
        storage: row.storage,
        gpu: row.gpu,
        status: assignedHolder ? 'Assigned' : row.status === 'Faulty' ? 'Faulty' : 'In Stock',
        assignedTo: assignedHolder ? assignedHolder.holderId : null,
        notes: row.notes,
      });

      newLogs.push({
        logId: `${logCounter.prefix}${String(logCounter.next).padStart(3, '0')}`,
        tagId: row.tagId,
        holderId: assignedHolder ? assignedHolder.holderId : null,
        holderName: assignedHolder ? assignedHolder.name : 'IT Inventory',
        department: assignedHolder ? assignedHolder.department : 'IT Support & DevOps',
        action: 'Added',
        timestamp: now,
        notes:
          row.notes ||
          (assignedHolder
            ? `Imported from ${fileName} and assigned to ${assignedHolder.name}.`
            : `Imported from ${fileName} into inventory.`),
      });
      logCounter.next += 1;
    });

    bulkImport({
      assets: newAssets,
      holders: newHolders,
      assignmentLogs: [...newLogs].reverse(),
      mode: 'merge',
      notes: `Imported ${newAssets.length} new asset(s) from ${fileName}${
        newHolders.length > 0 ? ` and created ${newHolders.length} new holder(s)` : ''
      }.`,
    });

    const skippedCount = previewRows.length - newRows.length;
    setImportBanner({
      addedCount: newAssets.length,
      holdersCreated: newHolders.length,
      skippedCount,
      fileName,
    });
    handleClearPreview();
  };

  const handleConfirmReset = () => {
    resetDemo();
    handleClearPreview();
    setImportBanner(null);
    setResetSuccess(true);
    setIsResetModalOpen(false);
  };

  const totalPreview = previewRows.length;
  const newCount = previewRows.filter((r) => r.validationStatus === 'New').length;
  const duplicateCount = previewRows.filter((r) => r.validationStatus === 'Duplicate').length;
  const invalidCount = previewRows.filter((r) => r.validationStatus === 'Invalid').length;
  const newHoldersCount = new Set(
    previewRows
      .filter((r) => r.validationStatus === 'New' && r.createsHolder)
      .map((r) => holderLookupKey(r.holderName, r.department))
  ).size;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">Import / Export</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Client-side Excel &amp; CSV workflows powered by SheetJS (<code className="font-mono text-xs text-ink">xlsx</code>) — zero backend required.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <span className="rounded-badge border border-border bg-surface px-2.5 py-1 font-mono text-ink">
            {assets.length} assets
          </span>
          <span className="rounded-badge border border-border bg-surface px-2.5 py-1 font-mono text-ink">
            {holders.length} holders
          </span>
          <span className="rounded-badge border border-border bg-surface px-2.5 py-1 font-mono text-ink">
            {assignmentLogs.length} logs
          </span>
        </div>
      </div>

      {/* Feedback banners */}
      {importBanner && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-status-emerald-border bg-status-emerald-bg px-4 py-3 text-xs text-status-emerald-text">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Imported <strong>{importBanner.addedCount}</strong> new asset(s) from{' '}
              <span className="font-mono">{importBanner.fileName}</span>
              {importBanner.holdersCreated > 0
                ? `, created ${importBanner.holdersCreated} new holder(s)`
                : ''}
              {importBanner.skippedCount > 0
                ? `, skipped ${importBanner.skippedCount} duplicate/invalid row(s)`
                : ''}
              .
            </span>
          </div>
          <button
            type="button"
            onClick={() => setImportBanner(null)}
            aria-label="Dismiss message"
            className="text-status-emerald-text/70 hover:text-status-emerald-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {resetSuccess && (
        <div className="flex items-center justify-between gap-3 rounded-card border border-border-strong bg-surface px-4 py-3 text-xs text-ink">
          <div className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4 text-ink-muted" />
            <span>
              Demo data has been restored to the original {INITIAL_ASSETS.length}-asset baseline.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setResetSuccess(false)}
            aria-label="Dismiss message"
            className="text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 4 Action Cards: Download Template | Export | Upload Zone | Reset Demo */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Card 1: Template */}
        <div className="surface-card-interactive flex flex-col justify-between gap-5 p-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-border bg-canvas text-ink">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold tracking-tight text-ink">1. Sample Excel Template</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Download <code className="font-mono text-xs text-ink">Support_Loga_Template.xlsx</code> with exact column headers, sized widths, and 3 sample rows (CPU, Laptop, Monitor).
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <span className="font-mono text-xs text-ink-muted">14 columns · 3 sample rows</span>
            <button type="button" onClick={handleDownloadTemplate} className="btn-outline w-full text-sm sm:w-auto">
              <Download className="h-4 w-4" />
              Download Template (.xlsx)
            </button>
          </div>
        </div>

        {/* Card 2: Multi-Sheet Export */}
        <div className="surface-card-interactive flex flex-col justify-between gap-5 p-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-border bg-canvas text-ink">
              <Download className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold tracking-tight text-ink">2. Multi-Sheet Export</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Export <code className="font-mono text-xs text-ink">{exportPreview.filename}</code> with human-readable <code className="font-mono text-xs text-ink">Current_Inventory</code> and <code className="font-mono text-xs text-ink">Assignment_History</code> sheets.
              </p>
            </div>
          </div>
          <div className="space-y-3 border-t border-border pt-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <select
                aria-label="Select department to export"
                value={exportDepartment}
                onChange={(e) => setExportDepartment(e.target.value)}
                className="flex-1 rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
              >
                <option value="All">All Departments</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleExportInventory}
                className="btn-primary w-full shrink-0 text-sm sm:w-auto"
              >
                <Download className="h-4 w-4" />
                Export Excel (.xlsx)
              </button>
            </div>
            <p className="font-mono text-xs text-ink-muted">
              2 sheets · {exportPreview.assets.length} asset{exportPreview.assets.length === 1 ? '' : 's'} /{' '}
              {exportPreview.logs.length} log{exportPreview.logs.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {/* Card 3: Bulk Upload Zone (expands cleanly when preview is visible) */}
        <div className={`surface-card overflow-hidden ${previewRows.length > 0 ? 'md:col-span-2' : ''}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-ink">3. Bulk Upload (.xlsx / .csv)</h2>
              <p className="text-sm text-ink-muted">
                Preview rows and catch duplicate Tag IDs before importing.
              </p>
            </div>
            {previewRows.length > 0 && (
              <button type="button" onClick={handleClearPreview} className="btn-outline px-3 py-1.5 text-xs">
                <Trash2 className="h-3.5 w-3.5" />
                Clear Preview
              </button>
            )}
          </div>

          <div className="space-y-4 p-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                parseUploadedFile(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-card border border-dashed px-4 py-8 text-center transition-colors sm:px-6 ${
                isDragging
                  ? 'border-ink bg-canvas'
                  : 'border-border-strong bg-canvas/40 hover:border-ink hover:bg-canvas/70'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.csv"
                className="hidden"
                onChange={(e) => parseUploadedFile(e.target.files?.[0])}
              />
              <div className="flex h-10 w-10 items-center justify-center rounded-control border border-border bg-surface text-ink">
                <Upload className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-ink">
                {fileName ? `Loaded: ${fileName}` : 'Drop .xlsx or .csv here, or click to browse'}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Duplicate Tag IDs are flagged and skipped automatically.
              </p>
            </div>

            {uploadError && (
              <div className="flex items-center gap-2 rounded-control border border-status-red-border bg-status-red-bg px-3 py-2 text-xs font-medium text-status-red-text">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {uploadError}
              </div>
            )}

            {/* Preview & Validation Table */}
            {previewRows.length > 0 && (
              <div className="space-y-3">
                <div className="flex flex-col gap-3 rounded-control border border-border bg-canvas/60 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                    <span className="font-mono font-semibold text-ink">{totalPreview} Total Rows</span>
                    <span className="text-ink-subtle">•</span>
                    <span className="font-medium text-status-emerald-text">{newCount} New</span>
                    <span className="text-ink-subtle">•</span>
                    <span className="font-medium text-status-amber-text">
                      {duplicateCount} Duplicate{duplicateCount === 1 ? '' : 's'} Skipped
                    </span>
                    {invalidCount > 0 && (
                      <>
                        <span className="text-ink-subtle">•</span>
                        <span className="font-medium text-status-red-text">{invalidCount} Invalid</span>
                      </>
                    )}
                    {newHoldersCount > 0 && (
                      <>
                        <span className="text-ink-subtle">•</span>
                        <span className="text-ink-muted">
                          +{newHoldersCount} new holder{newHoldersCount === 1 ? '' : 's'} auto-created
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button type="button" onClick={handleClearPreview} className="btn-outline flex-1 px-3 py-1.5 text-sm sm:flex-none">
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmImport}
                      disabled={newCount === 0}
                      className="btn-primary flex-1 px-3 py-1.5 text-sm sm:flex-none"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Confirm Import ({newCount})
                    </button>
                  </div>
                </div>

                <div className="max-h-[420px] overflow-auto rounded-control border border-border">
                  <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                    <thead className="sticky top-0 z-10 border-b border-border bg-canvas">
                      <tr className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                        <th className="px-3 py-2.5">Validation</th>
                        <th className="px-3 py-2.5">Tag ID</th>
                        <th className="px-3 py-2.5">Category</th>
                        <th className="px-3 py-2.5">Brand</th>
                        <th className="px-3 py-2.5">System / MAC</th>
                        <th className="px-3 py-2.5">Holder &amp; Dept</th>
                        <th className="px-3 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-surface">
                      {previewRows.map((row) => (
                        <tr
                          key={row.rowKey}
                          className={row.validationStatus === 'New' ? '' : 'bg-canvas/40 text-ink-muted'}
                        >
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            {row.validationStatus === 'New' ? (
                              <span className="badge-assigned">New</span>
                            ) : row.validationStatus === 'Duplicate' ? (
                              <span className="badge-in-stock" title={row.duplicateReason}>
                                Duplicate Tag ID — Will Skip
                              </span>
                            ) : (
                              <span className="badge-faulty">{row.duplicateReason}</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs font-medium text-ink">
                            {row.tagId || '—'}
                          </td>
                          <td className="px-3 py-2.5 text-xs">{row.category}</td>
                          <td className="px-3 py-2.5 text-xs font-medium text-ink">{row.brand}</td>
                          <td className="px-3 py-2.5 font-mono text-xs">
                            {[row.systemName, row.macAddress].filter(Boolean).join(' · ') || '—'}
                          </td>
                          <td className="px-3 py-2.5 text-xs">
                            {row.holderName ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-ink">{row.holderName}</span>
                                {row.department && (
                                  <span className="text-ink-muted">· {row.department}</span>
                                )}
                                {row.createsHolder && (
                                  <span className="rounded-badge border border-border bg-canvas px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                                    +New Holder
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-ink-subtle">Unassigned</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-xs whitespace-nowrap">{row.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Card 4: Reset Demo Data */}
        <div className={`surface-card flex flex-col justify-between gap-5 p-5 ${previewRows.length > 0 ? 'md:col-span-2 md:flex-row md:items-center' : ''}`}>
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-status-red-border bg-status-red-bg text-status-red-text">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-ink">4. Reset Demo Data</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Clears all local changes in <code className="font-mono text-xs text-ink">localStorage</code> and restores the original {INITIAL_ASSETS.length} assets, {INITIAL_HOLDERS.length} holders, and {INITIAL_ASSIGNMENT_LOGS.length} logs.
              </p>
            </div>
          </div>
          <div className={`flex items-center justify-between gap-3 ${previewRows.length > 0 ? 'shrink-0' : 'border-t border-border pt-4'}`}>
            {previewRows.length === 0 && (
              <span className="font-mono text-xs text-ink-muted">Browser storage only</span>
            )}
            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-control border border-status-red-border bg-status-red-bg px-3.5 py-2 text-sm font-medium text-status-red-text transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-red-text sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ModalShell
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title="Reset Demo Data?"
        subtitle="This action replaces your current browser-stored inventory."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-ink-muted">
            All added assets, reassignments, offboarding handovers, and Excel imports stored in{' '}
            <code className="font-mono text-xs text-ink">localStorage</code> will be permanently cleared and reset back to the default demo dataset.
          </p>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsResetModalOpen(false)}
              className="btn-outline"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmReset}
              className="inline-flex items-center justify-center gap-2 rounded-control bg-status-red-text px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-red-text"
            >
              <RotateCcw className="h-4 w-4" />
              Yes, Reset Data
            </button>
          </div>
        </div>
      </ModalShell>
    </section>
  );
}
