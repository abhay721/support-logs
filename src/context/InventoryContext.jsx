import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { getSeedState } from '../data/mockData';

export const STORAGE_KEY = 'support-loga-inventory-v2';

export const ACTIONS = {
  ADD_ASSET: 'ADD_ASSET',
  UPDATE_ASSET: 'UPDATE_ASSET',
  DELETE_ASSET: 'DELETE_ASSET',
  EDIT_ASSETS_BATCH: 'EDIT_ASSETS_BATCH',
  REASSIGN_ASSET: 'REASSIGN_ASSET',
  RETURN_ASSET: 'RETURN_ASSET',
  BULK_REASSIGN_RETURN: 'BULK_REASSIGN_RETURN',
  HANDOVER_ALL: 'HANDOVER_ALL',
  ONBOARD_HOLDER: 'ONBOARD_HOLDER',
  DELETE_HOLDER_AND_ASSETS: 'DELETE_HOLDER_AND_ASSETS',
  SET_DEPARTMENT_MANAGER: 'SET_DEPARTMENT_MANAGER',
  BULK_IMPORT: 'BULK_IMPORT',
  RESET_DEMO: 'RESET_DEMO',
};

const deriveDepartmentManagers = (holders = []) => {
  const map = {};
  holders.forEach((holder) => {
    if (holder.isManager && !map[holder.department]) {
      map[holder.department] = holder.holderId;
    }
  });
  return map;
};

const withDefaultManagers = (state) => ({
  ...state,
  departmentManagers:
    state.departmentManagers && typeof state.departmentManagers === 'object'
      ? state.departmentManagers
      : deriveDepartmentManagers(state.holders),
});

const createHolderId = (holders) => {
  const nextNumber = holders.reduce((max, entry) => {
    const match = String(entry.holderId || '').match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0) + 1;
  return `HLD-${String(nextNumber).padStart(3, '0')}`;
};

const createLogId = (logs) => {
  const nextNumber = logs.reduce((max, entry) => {
    const match = String(entry.logId || '').match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0) + 1;
  return `LOG-${String(nextNumber).padStart(3, '0')}`;
};

const findHolder = (holders, holderId) =>
  holders.find((holder) => holder.holderId === holderId) || null;

const loadPersistedState = () => {
  if (typeof window === 'undefined') {
    return withDefaultManagers(getSeedState());
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return withDefaultManagers(getSeedState());

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !Array.isArray(parsed.assets) ||
      !Array.isArray(parsed.holders) ||
      !Array.isArray(parsed.assignmentLogs)
    ) {
      return withDefaultManagers(getSeedState());
    }

    return withDefaultManagers(parsed);
  } catch {
    return withDefaultManagers(getSeedState());
  }
};

export const inventoryReducer = (state, action) => {
  const now = new Date().toISOString();

  switch (action.type) {
    case ACTIONS.ADD_ASSET: {
      const payload = action.payload;
      if (!payload || !payload.tagId) return state;

      const normalizedTag = payload.tagId.trim().toUpperCase();
      if (state.assets.some((asset) => asset.tagId.toUpperCase() === normalizedTag)) {
        return state;
      }

      const assignedHolder = payload.assignedTo
        ? findHolder(state.holders, payload.assignedTo)
        : null;

      const newAsset = {
        tagId: normalizedTag,
        category: payload.category || 'CPU',
        brand: payload.brand || '',
        systemName: payload.systemName || null,
        macAddress: payload.macAddress || null,
        processor: payload.processor || null,
        ram: payload.ram || null,
        storage: payload.storage || null,
        gpu: payload.gpu || null,
        status: assignedHolder ? 'Assigned' : payload.status || 'In Stock',
        assignedTo: assignedHolder ? assignedHolder.holderId : null,
        notes: payload.notes || '',
      };

      const logEntry = {
        logId: createLogId(state.assignmentLogs),
        tagId: newAsset.tagId,
        holderId: assignedHolder ? assignedHolder.holderId : null,
        holderName: assignedHolder ? assignedHolder.name : 'IT Inventory',
        department: assignedHolder ? assignedHolder.department : 'IT Support & DevOps',
        action: assignedHolder ? 'Assigned' : 'Added',
        timestamp: payload.timestamp || now,
        notes: payload.notes || (assignedHolder ? `Added and assigned to ${assignedHolder.name}.` : 'Added to inventory stock.'),
      };

      return {
        ...state,
        assets: [newAsset, ...state.assets],
        assignmentLogs: [logEntry, ...state.assignmentLogs],
      };
    }

    case ACTIONS.REASSIGN_ASSET: {
      const { tagId, holderId, notes = '', timestamp } = action.payload || {};
      if (!tagId || !holderId) return state;

      const asset = state.assets.find((item) => item.tagId === tagId);
      const targetHolder = findHolder(state.holders, holderId);
      if (!asset || !targetHolder) return state;
      if (asset.assignedTo === targetHolder.holderId && asset.status === 'Assigned') return state;

      const previousHolder = asset.assignedTo ? findHolder(state.holders, asset.assignedTo) : null;
      const logAction = previousHolder ? 'Reassigned' : 'Assigned';

      const updatedAssets = state.assets.map((item) =>
        item.tagId === tagId
          ? {
              ...item,
              assignedTo: targetHolder.holderId,
              status: 'Assigned',
              notes: notes ? notes : item.notes,
            }
          : item
      );

      const logEntry = {
        logId: createLogId(state.assignmentLogs),
        tagId,
        holderId: targetHolder.holderId,
        holderName: targetHolder.name,
        department: targetHolder.department,
        action: logAction,
        timestamp: timestamp || now,
        notes:
          notes ||
          (previousHolder
            ? `Reassigned from ${previousHolder.name} to ${targetHolder.name}.`
            : `Assigned to ${targetHolder.name}.`),
      };

      return {
        ...state,
        assets: updatedAssets,
        assignmentLogs: [logEntry, ...state.assignmentLogs],
      };
    }

    case ACTIONS.RETURN_ASSET: {
      const { tagId, status = 'In Stock', notes = '', timestamp } = action.payload || {};
      if (!tagId) return state;

      const asset = state.assets.find((item) => item.tagId === tagId);
      if (!asset) return state;

      const nextStatus = status === 'Faulty' ? 'Faulty' : 'In Stock';
      const previousHolder = asset.assignedTo ? findHolder(state.holders, asset.assignedTo) : null;

      const updatedAssets = state.assets.map((item) =>
        item.tagId === tagId
          ? {
              ...item,
              assignedTo: null,
              status: nextStatus,
              notes: notes ? notes : item.notes,
            }
          : item
      );

      const logEntry = {
        logId: createLogId(state.assignmentLogs),
        tagId,
        holderId: previousHolder ? previousHolder.holderId : null,
        holderName: previousHolder ? previousHolder.name : 'Unassigned',
        department: previousHolder ? previousHolder.department : 'IT Support & DevOps',
        action: 'Returned',
        timestamp: timestamp || now,
        notes:
          notes ||
          (previousHolder
            ? `Returned by ${previousHolder.name}; marked ${nextStatus}.`
            : `Status updated to ${nextStatus}.`),
      };

      return {
        ...state,
        assets: updatedAssets,
        assignmentLogs: [logEntry, ...state.assignmentLogs],
      };
    }

    case ACTIONS.HANDOVER_ALL: {
      const {
        fromHolderId,
        toHolderId = null,
        returnToStock = false,
        markPreviousLeft = true,
        notes = '',
        timestamp,
      } = action.payload || {};
      if (!fromHolderId) return state;
      if (!returnToStock && (!toHolderId || fromHolderId === toHolderId)) return state;

      const fromHolder = findHolder(state.holders, fromHolderId);
      const toHolder = !returnToStock ? findHolder(state.holders, toHolderId) : null;
      if (!fromHolder || (!returnToStock && !toHolder)) return state;

      const affectedAssets = state.assets.filter((asset) => asset.assignedTo === fromHolderId);
      if (affectedAssets.length === 0 && !markPreviousLeft) return state;

      const updatedAssets = state.assets.map((asset) => {
        if (asset.assignedTo !== fromHolderId) return asset;
        if (returnToStock) {
          return {
            ...asset,
            assignedTo: null,
            status: 'In Stock',
          };
        }
        return {
          ...asset,
          assignedTo: toHolder.holderId,
          status: 'Assigned',
        };
      });

      const updatedHolders = markPreviousLeft
        ? state.holders.map((holder) =>
            holder.holderId === fromHolderId ? { ...holder, status: 'Left' } : holder
          )
        : state.holders;

      let runningLogs = [...state.assignmentLogs];
      const newLogs = affectedAssets.map((asset) => {
        const entry = returnToStock
          ? {
              logId: createLogId(runningLogs),
              tagId: asset.tagId,
              holderId: fromHolder.holderId,
              holderName: fromHolder.name,
              department: fromHolder.department,
              action: 'Returned',
              timestamp: timestamp || now,
              notes: notes || `Returned to In Stock during offboarding of ${fromHolder.name}.`,
            }
          : {
              logId: createLogId(runningLogs),
              tagId: asset.tagId,
              holderId: toHolder.holderId,
              holderName: toHolder.name,
              department: toHolder.department,
              action: 'Handover',
              timestamp: timestamp || now,
              notes: notes || `Bulk handover from ${fromHolder.name} to ${toHolder.name}.`,
            };
        runningLogs = [entry, ...runningLogs];
        return entry;
      });

      return {
        ...state,
        assets: updatedAssets,
        holders: updatedHolders,
        assignmentLogs: newLogs.length > 0 ? [...newLogs.reverse(), ...state.assignmentLogs] : state.assignmentLogs,
      };
    }

    case ACTIONS.UPDATE_ASSET: {
      const { originalTagId, updates } = action.payload || {};
      if (!originalTagId || !updates) return state;

      const existing = state.assets.find((item) => item.tagId === originalTagId);
      if (!existing) return state;

      const nextTag = (updates.tagId || originalTagId).trim().toUpperCase();
      if (
        nextTag !== originalTagId &&
        state.assets.some((item) => item.tagId.toUpperCase() === nextTag)
      ) {
        return state;
      }

      const nextHolder =
        updates.assignedTo !== undefined
          ? updates.assignedTo
            ? findHolder(state.holders, updates.assignedTo)
            : null
          : existing.assignedTo
            ? findHolder(state.holders, existing.assignedTo)
            : null;

      const updatedAsset = {
        ...existing,
        ...updates,
        tagId: nextTag,
        assignedTo: nextHolder ? nextHolder.holderId : null,
        status: nextHolder
          ? 'Assigned'
          : updates.status && updates.status !== 'Assigned'
            ? updates.status
            : existing.status !== 'Assigned'
              ? existing.status
              : 'In Stock',
      };

      const updatedAssets = state.assets.map((item) =>
        item.tagId === originalTagId ? updatedAsset : item
      );

      const updatedLogs =
        nextTag !== originalTagId
          ? state.assignmentLogs.map((log) =>
              log.tagId === originalTagId ? { ...log, tagId: nextTag } : log
            )
          : state.assignmentLogs;

      const editLog = {
        logId: createLogId(updatedLogs),
        tagId: updatedAsset.tagId,
        holderId: nextHolder ? nextHolder.holderId : null,
        holderName: nextHolder ? nextHolder.name : 'IT Inventory',
        department: nextHolder ? nextHolder.department : 'IT Support & DevOps',
        action: existing.assignedTo !== updatedAsset.assignedTo
          ? (updatedAsset.assignedTo ? 'Reassigned' : 'Returned')
          : 'Updated',
        timestamp: updates.timestamp || now,
        notes: updates.logNote || `Updated details for ${updatedAsset.tagId}.`,
      };

      return {
        ...state,
        assets: updatedAssets,
        assignmentLogs: [editLog, ...updatedLogs],
      };
    }

    case ACTIONS.SET_DEPARTMENT_MANAGER: {
      const { department, holderId = null } = action.payload || {};
      if (!department) return state;

      const nextManagers = { ...(state.departmentManagers || {}) };
      if (!holderId) {
        delete nextManagers[department];
      } else if (findHolder(state.holders, holderId)) {
        nextManagers[department] = holderId;
      } else {
        return state;
      }

      return {
        ...state,
        departmentManagers: nextManagers,
      };
    }

    case ACTIONS.ONBOARD_HOLDER: {
      const {
        holder: holderInput,
        backupTagIds = [],
        newAssets = [],
        timestamp,
      } = action.payload || {};
      if (!holderInput || !holderInput.name || !holderInput.department) return state;

      const newHolder = {
        holderId: createHolderId(state.holders),
        name: holderInput.name.trim(),
        optionalEmpId: holderInput.optionalEmpId?.trim() || null,
        department: holderInput.department,
        subTeam: holderInput.subTeam || null,
        isRoom: Boolean(holderInput.isRoom),
        status: 'Active',
      };

      const backupSet = new Set(backupTagIds.map((t) => String(t).trim().toUpperCase()));
      let runningLogs = [...state.assignmentLogs];
      const addedLogs = [];

      const updatedAssets = state.assets.map((asset) => {
        if (!backupSet.has(asset.tagId.toUpperCase())) return asset;
        const entry = {
          logId: createLogId(runningLogs),
          tagId: asset.tagId,
          holderId: newHolder.holderId,
          holderName: newHolder.name,
          department: newHolder.department,
          action: 'Assigned',
          timestamp: timestamp || now,
          notes: `Allocated from backup stock during onboarding of ${newHolder.name}.`,
        };
        runningLogs = [entry, ...runningLogs];
        addedLogs.push(entry);
        return {
          ...asset,
          assignedTo: newHolder.holderId,
          status: 'Assigned',
        };
      });

      const existingTags = new Set(state.assets.map((a) => a.tagId.toUpperCase()));
      const createdAssets = [];
      newAssets.forEach((raw) => {
        const normalizedTag = String(raw?.tagId || '').trim().toUpperCase();
        if (!normalizedTag || existingTags.has(normalizedTag)) return;
        existingTags.add(normalizedTag);

        const created = {
          tagId: normalizedTag,
          category: raw.category || 'CPU',
          brand: raw.brand?.trim() || 'Unspecified',
          systemName: raw.systemName?.trim() || null,
          macAddress: raw.macAddress?.trim() || null,
          processor: raw.processor?.trim() || null,
          ram: raw.ram?.trim() || null,
          storage: raw.storage?.trim() || null,
          gpu: raw.gpu?.trim() || null,
          status: 'Assigned',
          assignedTo: newHolder.holderId,
          notes: raw.notes?.trim() || `Issued during onboarding of ${newHolder.name}.`,
        };
        createdAssets.push(created);

        const entry = {
          logId: createLogId(runningLogs),
          tagId: created.tagId,
          holderId: newHolder.holderId,
          holderName: newHolder.name,
          department: newHolder.department,
          action: 'Assigned',
          timestamp: timestamp || now,
          notes: created.notes,
        };
        runningLogs = [entry, ...runningLogs];
        addedLogs.push(entry);
      });

      return {
        ...state,
        holders: [...state.holders, newHolder],
        assets: [...createdAssets, ...updatedAssets],
        assignmentLogs: addedLogs.length > 0 ? [...addedLogs.reverse(), ...state.assignmentLogs] : state.assignmentLogs,
      };
    }

    case ACTIONS.BULK_IMPORT: {
      const {
        assets: incomingAssets = [],
        holders: incomingHolders = [],
        assignmentLogs: incomingLogs = [],
        mode = 'merge',
        notes = '',
        timestamp,
      } = action.payload || {};

      if (mode === 'replace') {
        return {
          assets: Array.isArray(incomingAssets) ? incomingAssets : [],
          holders: Array.isArray(incomingHolders) ? incomingHolders : state.holders,
          assignmentLogs: Array.isArray(incomingLogs) ? incomingLogs : state.assignmentLogs,
        };
      }

      const holderMap = new Map(state.holders.map((holder) => [holder.holderId, holder]));
      incomingHolders.forEach((holder) => {
        if (holder && holder.holderId) {
          holderMap.set(holder.holderId, { ...holderMap.get(holder.holderId), ...holder });
        }
      });

      const assetMap = new Map(state.assets.map((asset) => [asset.tagId.toUpperCase(), asset]));
      let importedCount = 0;

      incomingAssets.forEach((asset) => {
        if (!asset || !asset.tagId) return;
        const normalizedTag = asset.tagId.trim().toUpperCase();
        const existing = assetMap.get(normalizedTag);
        const validHolder = asset.assignedTo && holderMap.has(asset.assignedTo)
          ? asset.assignedTo
          : null;

        assetMap.set(normalizedTag, {
          ...(existing || {}),
          ...asset,
          tagId: normalizedTag,
          assignedTo: validHolder,
          status: validHolder
            ? 'Assigned'
            : asset.status && asset.status !== 'Assigned'
              ? asset.status
              : existing?.status && existing.status !== 'Assigned'
                ? existing.status
                : 'In Stock',
        });
        importedCount += 1;
      });

      const nextLogs = [...incomingLogs, ...state.assignmentLogs];
      const summaryLog =
        importedCount > 0
          ? {
              logId: createLogId(nextLogs),
              tagId: 'BULK',
              holderId: null,
              holderName: 'System Import',
              department: 'IT Support & DevOps',
              action: 'Bulk Import',
              timestamp: timestamp || now,
              notes: notes || `Imported/updated ${importedCount} asset record(s).`,
            }
          : null;

      return {
        ...state,
        assets: Array.from(assetMap.values()),
        holders: Array.from(holderMap.values()),
        assignmentLogs: summaryLog ? [summaryLog, ...nextLogs] : nextLogs,
      };
    }

    case ACTIONS.BULK_REASSIGN_RETURN: {
      const {
        tagIds = [],
        operation,
        toHolderId = null,
        returnStatus = 'In Stock',
        notes = '',
        timestamp,
      } = action.payload || {};

      const tagSet = new Set(tagIds.map((t) => String(t).trim().toUpperCase()));
      if (tagSet.size === 0) return state;

      const targetHolder =
        operation === 'reassign' && toHolderId ? findHolder(state.holders, toHolderId) : null;
      if (operation === 'reassign' && !targetHolder) return state;

      const affected = state.assets.filter((asset) => tagSet.has(asset.tagId.toUpperCase()));
      if (affected.length === 0) return state;

      const nextStatus = returnStatus === 'Faulty' ? 'Faulty' : 'In Stock';
      let runningLogs = [...state.assignmentLogs];
      const newLogs = [];

      const updatedAssets = state.assets.map((asset) => {
        if (!tagSet.has(asset.tagId.toUpperCase())) return asset;
        const previousHolder = asset.assignedTo ? findHolder(state.holders, asset.assignedTo) : null;

        if (operation === 'reassign') {
          if (asset.assignedTo === targetHolder.holderId && asset.status === 'Assigned') {
            return asset;
          }
          const entry = {
            logId: createLogId(runningLogs),
            tagId: asset.tagId,
            holderId: targetHolder.holderId,
            holderName: targetHolder.name,
            department: targetHolder.department,
            action: previousHolder ? 'Reassigned' : 'Assigned',
            timestamp: timestamp || now,
            notes:
              notes ||
              (previousHolder
                ? `Bulk reassigned from ${previousHolder.name} to ${targetHolder.name}.`
                : `Bulk assigned to ${targetHolder.name}.`),
          };
          runningLogs = [entry, ...runningLogs];
          newLogs.push(entry);
          return {
            ...asset,
            assignedTo: targetHolder.holderId,
            status: 'Assigned',
            notes: notes ? notes : asset.notes,
          };
        }

        const entry = {
          logId: createLogId(runningLogs),
          tagId: asset.tagId,
          holderId: previousHolder ? previousHolder.holderId : null,
          holderName: previousHolder ? previousHolder.name : 'Unassigned',
          department: previousHolder ? previousHolder.department : 'IT Support & DevOps',
          action: 'Returned',
          timestamp: timestamp || now,
          notes:
            notes ||
            (previousHolder
              ? `Bulk returned by ${previousHolder.name} to ${nextStatus}.`
              : `Bulk updated to ${nextStatus}.`),
        };
        runningLogs = [entry, ...runningLogs];
        newLogs.push(entry);
        return {
          ...asset,
          assignedTo: null,
          status: nextStatus,
          notes: notes ? notes : asset.notes,
        };
      });

      if (newLogs.length === 0) return state;

      return {
        ...state,
        assets: updatedAssets,
        assignmentLogs: [...newLogs.reverse(), ...state.assignmentLogs],
      };
    }

    case ACTIONS.EDIT_ASSETS_BATCH: {
      const { edits = [], timestamp } = action.payload || {};
      if (!Array.isArray(edits) || edits.length === 0) return state;

      const editByOriginal = new Map(
        edits
          .filter((item) => item && item.originalTagId && item.updates)
          .map((item) => [item.originalTagId.trim().toUpperCase(), item.updates])
      );
      if (editByOriginal.size === 0) return state;

      // Validate uniqueness across untouched assets + all incoming tags
      const resultingTags = new Set();
      for (const asset of state.assets) {
        const key = asset.tagId.toUpperCase();
        const updates = editByOriginal.get(key);
        const nextTag = updates?.tagId ? updates.tagId.trim().toUpperCase() : key;
        if (!nextTag || resultingTags.has(nextTag)) {
          return state;
        }
        resultingTags.add(nextTag);
      }

      const tagRenameMap = new Map();
      let runningLogs = [...state.assignmentLogs];
      const newLogs = [];

      const updatedAssets = state.assets.map((asset) => {
        const originalKey = asset.tagId.toUpperCase();
        const updates = editByOriginal.get(originalKey);
        if (!updates) return asset;

        const nextTag = (updates.tagId || asset.tagId).trim().toUpperCase();
        if (nextTag !== asset.tagId) {
          tagRenameMap.set(asset.tagId, nextTag);
        }

        const merged = {
          ...asset,
          tagId: nextTag,
          brand: updates.brand !== undefined ? updates.brand.trim() : asset.brand,
          systemName:
            updates.systemName !== undefined ? updates.systemName.trim() || null : asset.systemName,
          macAddress:
            updates.macAddress !== undefined ? updates.macAddress.trim() || null : asset.macAddress,
          processor:
            updates.processor !== undefined ? updates.processor.trim() || null : asset.processor,
          ram: updates.ram !== undefined ? updates.ram.trim() || null : asset.ram,
          storage: updates.storage !== undefined ? updates.storage.trim() || null : asset.storage,
          gpu: updates.gpu !== undefined ? updates.gpu.trim() || null : asset.gpu,
          notes: updates.notes !== undefined ? updates.notes.trim() : asset.notes,
        };

        const changedFields = [];
        if (merged.tagId !== asset.tagId) changedFields.push(`Tag ${asset.tagId}→${merged.tagId}`);
        if (merged.brand !== asset.brand) changedFields.push('Brand');
        if (merged.systemName !== asset.systemName) changedFields.push('System Name');
        if (merged.macAddress !== asset.macAddress) changedFields.push('MAC');
        if (merged.processor !== asset.processor) changedFields.push('Processor');
        if (merged.ram !== asset.ram) changedFields.push('RAM');
        if (merged.storage !== asset.storage) changedFields.push('Storage');
        if (merged.gpu !== asset.gpu) changedFields.push('GPU');
        if (merged.notes !== asset.notes) changedFields.push('Notes');

        if (changedFields.length > 0) {
          const holder = merged.assignedTo ? findHolder(state.holders, merged.assignedTo) : null;
          const entry = {
            logId: createLogId(runningLogs),
            tagId: merged.tagId,
            holderId: holder ? holder.holderId : null,
            holderName: holder ? holder.name : 'IT Inventory',
            department: holder ? holder.department : 'IT Support & DevOps',
            action: 'Updated',
            timestamp: timestamp || now,
            notes: `Batch edited: ${changedFields.join(', ')}.`,
          };
          runningLogs = [entry, ...runningLogs];
          newLogs.push(entry);
        }

        return merged;
      });

      const migratedLogs =
        tagRenameMap.size > 0
          ? state.assignmentLogs.map((log) =>
              tagRenameMap.has(log.tagId) ? { ...log, tagId: tagRenameMap.get(log.tagId) } : log
            )
          : state.assignmentLogs;

      return {
        ...state,
        assets: updatedAssets,
        assignmentLogs:
          newLogs.length > 0 ? [...newLogs.reverse(), ...migratedLogs] : migratedLogs,
      };
    }

    case ACTIONS.DELETE_ASSET: {
      const { tagId } = action.payload || {};
      if (!tagId) return state;

      const normalizedTag = String(tagId).trim().toUpperCase();
      const exists = state.assets.some(
        (asset) => asset.tagId.toUpperCase() === normalizedTag
      );
      if (!exists) return state;

      return {
        ...state,
        assets: state.assets.filter(
          (asset) => asset.tagId.toUpperCase() !== normalizedTag
        ),
        assignmentLogs: state.assignmentLogs.filter(
          (log) => String(log.tagId || '').toUpperCase() !== normalizedTag
        ),
      };
    }

    case ACTIONS.DELETE_HOLDER_AND_ASSETS: {
      const { holderId } = action.payload || {};
      if (!holderId) return state;

      const targetHolder = findHolder(state.holders, holderId);
      if (!targetHolder) return state;

      const removedTagIds = new Set(
        state.assets
          .filter((asset) => asset.assignedTo === holderId)
          .map((asset) => asset.tagId)
      );

      const nextHolders = state.holders.filter((holder) => holder.holderId !== holderId);
      const nextAssets = state.assets.filter((asset) => asset.assignedTo !== holderId);
      const nextLogs = state.assignmentLogs.filter(
        (log) => log.holderId !== holderId && !removedTagIds.has(log.tagId)
      );

      const nextManagers = { ...(state.departmentManagers || {}) };
      Object.keys(nextManagers).forEach((dept) => {
        if (nextManagers[dept] === holderId) {
          delete nextManagers[dept];
        }
      });

      return {
        ...state,
        holders: nextHolders,
        assets: nextAssets,
        assignmentLogs: nextLogs,
        departmentManagers: nextManagers,
      };
    }

    case ACTIONS.RESET_DEMO: {
      return withDefaultManagers(getSeedState());
    }

    default:
      return state;
  }
};

const InventoryContext = createContext(null);

export const InventoryProvider = ({ children }) => {
  const [state, dispatch] = useReducer(inventoryReducer, undefined, loadPersistedState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota / storage access errors in restricted browsing contexts.
    }
  }, [state]);

  const addAsset = useCallback((payload) => {
    dispatch({ type: ACTIONS.ADD_ASSET, payload });
  }, []);

  const updateAsset = useCallback((payload) => {
    dispatch({ type: ACTIONS.UPDATE_ASSET, payload });
  }, []);

  const deleteAsset = useCallback((payload) => {
    dispatch({ type: ACTIONS.DELETE_ASSET, payload });
  }, []);

  const setDepartmentManager = useCallback((payload) => {
    dispatch({ type: ACTIONS.SET_DEPARTMENT_MANAGER, payload });
  }, []);

  const onboardHolder = useCallback((payload) => {
    dispatch({ type: ACTIONS.ONBOARD_HOLDER, payload });
  }, []);

  const deleteHolderAndAssets = useCallback((payload) => {
    dispatch({ type: ACTIONS.DELETE_HOLDER_AND_ASSETS, payload });
  }, []);

  const bulkReassignReturn = useCallback((payload) => {
    dispatch({ type: ACTIONS.BULK_REASSIGN_RETURN, payload });
  }, []);

  const editAssetsBatch = useCallback((payload) => {
    dispatch({ type: ACTIONS.EDIT_ASSETS_BATCH, payload });
  }, []);

  const reassignAsset = useCallback((payload) => {
    dispatch({ type: ACTIONS.REASSIGN_ASSET, payload });
  }, []);

  const returnAsset = useCallback((payload) => {
    dispatch({ type: ACTIONS.RETURN_ASSET, payload });
  }, []);

  const handoverAll = useCallback((payload) => {
    dispatch({ type: ACTIONS.HANDOVER_ALL, payload });
  }, []);

  const bulkImport = useCallback((payload) => {
    dispatch({ type: ACTIONS.BULK_IMPORT, payload });
  }, []);

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
    dispatch({ type: ACTIONS.RESET_DEMO });
  }, []);

  const getHolderAssets = useCallback(
    (holderId) => state.assets.filter((asset) => asset.assignedTo === holderId),
    [state.assets]
  );

  const getDepartmentHolders = useCallback(
    (department) => state.holders.filter((holder) => holder.department === department),
    [state.holders]
  );

  const value = useMemo(
    () => ({
      state,
      assets: state.assets,
      holders: state.holders,
      assignmentLogs: state.assignmentLogs,
      departmentManagers: state.departmentManagers || {},
      dispatch,
      addAsset,
      updateAsset,
      deleteAsset,
      editAssetsBatch,
      reassignAsset,
      returnAsset,
      bulkReassignReturn,
      handoverAll,
      onboardHolder,
      deleteHolderAndAssets,
      setDepartmentManager,
      bulkImport,
      resetDemo,
      getHolderAssets,
      getDepartmentHolders,
    }),
    [
      state,
      addAsset,
      updateAsset,
      deleteAsset,
      editAssetsBatch,
      reassignAsset,
      returnAsset,
      bulkReassignReturn,
      handoverAll,
      onboardHolder,
      deleteHolderAndAssets,
      setDepartmentManager,
      bulkImport,
      resetDemo,
      getHolderAssets,
      getDepartmentHolders,
    ]
  );

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider.');
  }
  return context;
};
