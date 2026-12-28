import * as XLSX from 'xlsx';
import { formatDateTime } from '../components/shared/ui';

export const INVENTORY_HEADERS = [
  'Tag ID',
  'Category',
  'Brand',
  'System Name',
  'MAC Address',
  'Processor',
  'RAM',
  'Storage',
  'GPU',
  'Status',
  'Holder Name',
  'Department',
  'Sub-Team',
  'Notes',
];

export const HISTORY_HEADERS = [
  'Timestamp',
  'Tag ID',
  'Action',
  'Holder Name',
  'Department',
  'Notes',
];

export const INVENTORY_COL_WIDTHS = [
  { wch: 12 }, // Tag ID
  { wch: 16 }, // Category
  { wch: 28 }, // Brand
  { wch: 16 }, // System Name
  { wch: 20 }, // MAC Address
  { wch: 24 }, // Processor
  { wch: 10 }, // RAM
  { wch: 20 }, // Storage
  { wch: 22 }, // GPU
  { wch: 12 }, // Status
  { wch: 22 }, // Holder Name
  { wch: 26 }, // Department
  { wch: 10 }, // Sub-Team
  { wch: 42 }, // Notes
];

export const HISTORY_COL_WIDTHS = [
  { wch: 22 }, // Timestamp
  { wch: 12 }, // Tag ID
  { wch: 14 }, // Action
  { wch: 22 }, // Holder Name
  { wch: 26 }, // Department
  { wch: 48 }, // Notes
];

export const sanitizeFilenamePart = (value) =>
  String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

export function getFilteredExportData({
  assets,
  holders,
  assignmentLogs,
  department = 'All',
  subTeam = 'All',
}) {
  const holderMap = new Map(holders.map((h) => [h.holderId, h]));

  if (!department || department === 'All') {
    return {
      assets,
      logs: assignmentLogs,
      holderMap,
      filename: 'Support_Loga_Inventory.xlsx',
    };
  }

  const scopedHolders = holders.filter((h) => {
    if (h.department !== department) return false;
    if (department === 'Logistics' && subTeam && subTeam !== 'All') {
      return h.subTeam === subTeam;
    }
    return true;
  });

  const scopedHolderIds = new Set(scopedHolders.map((h) => h.holderId));
  const scopedHolderNames = new Set(scopedHolders.map((h) => h.name));

  const scopedAssets = assets.filter(
    (asset) => asset.assignedTo && scopedHolderIds.has(asset.assignedTo)
  );

  const scopedLogs = assignmentLogs.filter((log) => {
    if (department === 'Logistics' && subTeam && subTeam !== 'All') {
      if (log.holderId) return scopedHolderIds.has(log.holderId);
      return log.department === department && scopedHolderNames.has(log.holderName);
    }
    return log.department === department || (log.holderId && scopedHolderIds.has(log.holderId));
  });

  const deptPart = sanitizeFilenamePart(department);
  const subPart =
    department === 'Logistics' && subTeam && subTeam !== 'All'
      ? `_${sanitizeFilenamePart(subTeam)}`
      : '';

  return {
    assets: scopedAssets,
    logs: scopedLogs,
    holderMap,
    filename: `Support_Loga_${deptPart}${subPart}.xlsx`,
  };
}

export function exportTemplateWorkbook(sampleRows) {
  const worksheet = XLSX.utils.json_to_sheet(sampleRows, {
    header: INVENTORY_HEADERS,
  });
  worksheet['!cols'] = INVENTORY_COL_WIDTHS;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Current_Inventory');
  XLSX.writeFile(workbook, 'Support_Loga_Template.xlsx');
}

export function exportInventoryWorkbook({
  assets,
  holders,
  assignmentLogs,
  department = 'All',
  subTeam = 'All',
}) {
  const { assets: scopedAssets, logs: scopedLogs, holderMap, filename } =
    getFilteredExportData({
      assets,
      holders,
      assignmentLogs,
      department,
      subTeam,
    });

  const inventoryRows = scopedAssets.map((asset) => {
    const holder = asset.assignedTo ? holderMap.get(asset.assignedTo) : null;
    return {
      'Tag ID': asset.tagId,
      Category: asset.category,
      Brand: asset.brand,
      'System Name': asset.systemName || '',
      'MAC Address': asset.macAddress || '',
      Processor: asset.processor || '',
      RAM: asset.ram || '',
      Storage: asset.storage || '',
      GPU: asset.gpu || '',
      Status: asset.status,
      'Holder Name': holder ? holder.name : '',
      Department: holder ? holder.department : '',
      'Sub-Team': holder?.subTeam || '',
      Notes: asset.notes || '',
    };
  });

  const historyRows = scopedLogs.map((log) => ({
    Timestamp: formatDateTime(log.timestamp),
    'Tag ID': log.tagId,
    Action: log.action,
    'Holder Name': log.holderName || '',
    Department: log.department || '',
    Notes: log.notes || '',
  }));

  const inventorySheet = XLSX.utils.json_to_sheet(inventoryRows, {
    header: INVENTORY_HEADERS,
  });
  inventorySheet['!cols'] = INVENTORY_COL_WIDTHS;

  const historySheet = XLSX.utils.json_to_sheet(historyRows, {
    header: HISTORY_HEADERS,
  });
  historySheet['!cols'] = HISTORY_COL_WIDTHS;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, inventorySheet, 'Current_Inventory');
  XLSX.utils.book_append_sheet(workbook, historySheet, 'Assignment_History');
  XLSX.writeFile(workbook, filename);

  return { filename, assetCount: inventoryRows.length, logCount: historyRows.length };
}
