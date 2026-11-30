import { useCallback, useState } from 'react';

export const FARMER_MEMORY_STORAGE_KEY = 'kvs_farmer_memory_v1';
export const MAX_RECENT_TURNS = 3;

export const EMPTY_PROFILE = Object.freeze({
  district: '',
  cropsText: '',
  soil_type: '',
  irrigation_type: '',
});

function getBrowserStorage() {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function normalizeProfile(rawProfile) {
  if (!rawProfile || typeof rawProfile !== 'object') {
    return { ...EMPTY_PROFILE };
  }
  return {
    district:
      typeof rawProfile.district === 'string'
        ? rawProfile.district.slice(0, 60)
        : '',
    cropsText:
      typeof rawProfile.cropsText === 'string'
        ? rawProfile.cropsText.slice(0, 220)
        : '',
    soil_type:
      typeof rawProfile.soil_type === 'string'
        ? rawProfile.soil_type.slice(0, 40)
        : '',
    irrigation_type:
      typeof rawProfile.irrigation_type === 'string'
        ? rawProfile.irrigation_type.slice(0, 40)
        : '',
  };
}

function normalizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) {
    return [];
  }
  return rawHistory
    .filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.question === 'string' &&
        item.advisory &&
        typeof item.advisory === 'object'
    )
    .slice(0, MAX_RECENT_TURNS);
}

export function readMemoryFromStorage(storage) {
  if (!storage) {
    return { consent: false, profile: { ...EMPTY_PROFILE }, history: [] };
  }
  try {
    const raw = storage.getItem(FARMER_MEMORY_STORAGE_KEY);
    if (!raw) {
      return { consent: false, profile: { ...EMPTY_PROFILE }, history: [] };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.consent !== true) {
      return { consent: false, profile: { ...EMPTY_PROFILE }, history: [] };
    }
    return {
      consent: true,
      profile: normalizeProfile(parsed.profile),
      history: normalizeHistory(parsed.history),
    };
  } catch {
    return { consent: false, profile: { ...EMPTY_PROFILE }, history: [] };
  }
}

export function writeMemoryToStorage(storage, state) {
  if (!storage || !state?.consent) {
    return false;
  }
  try {
    const payload = {
      consent: true,
      profile: normalizeProfile(state.profile),
      history: normalizeHistory(state.history),
    };
    storage.setItem(FARMER_MEMORY_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearMemoryFromStorage(storage) {
  if (!storage) return;
  try {
    storage.removeItem(FARMER_MEMORY_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function buildFarmerContextPayload(profile) {
  if (!profile || typeof profile !== 'object') {
    return undefined;
  }
  const context = {};
  const district = (profile.district || '').trim().slice(0, 60);
  if (district) context.district = district;

  const crops = (profile.cropsText || '')
    .split(',')
    .map((item) => item.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 5);
  if (crops.length > 0) context.crops = crops;

  const soilType = (profile.soil_type || '').trim().slice(0, 40);
  if (soilType) context.soil_type = soilType;

  const irrigationType = (profile.irrigation_type || '').trim().slice(0, 40);
  if (irrigationType) context.irrigation_type = irrigationType;

  return Object.keys(context).length > 0 ? context : undefined;
}

export function buildRecentHistoryPayload(history) {
  if (!Array.isArray(history) || history.length === 0) {
    return undefined;
  }
  const turns = history
    .slice(0, MAX_RECENT_TURNS)
    .map((entry) => ({
      question: String(entry.question || '').trim().slice(0, 500),
      category: String(entry.advisory?.category || 'general')
        .trim()
        .slice(0, 32),
      summary: String(entry.advisory?.summary || '').trim().slice(0, 500),
    }))
    .filter((turn) => turn.question && turn.category && turn.summary);

  return turns.length > 0 ? turns : undefined;
}

export function useFarmerMemory() {
  const [memory, setMemory] = useState(() =>
    readMemoryFromStorage(getBrowserStorage())
  );

  const setConsent = useCallback((nextConsent) => {
    const storage = getBrowserStorage();
    if (!nextConsent) {
      clearMemoryFromStorage(storage);
      setMemory({
        consent: false,
        profile: { ...EMPTY_PROFILE },
        history: [],
      });
      return;
    }

    setMemory((prev) => {
      const next = {
        consent: true,
        profile: normalizeProfile(prev.profile),
        history: normalizeHistory(prev.history),
      };
      writeMemoryToStorage(storage, next);
      return next;
    });
  }, []);

  const updateProfile = useCallback((field, value) => {
    const storage = getBrowserStorage();
    setMemory((prev) => {
      if (!prev.consent) {
        return prev;
      }
      const nextProfile = normalizeProfile({
        ...prev.profile,
        [field]: value,
      });
      const next = {
        ...prev,
        profile: nextProfile,
      };
      writeMemoryToStorage(storage, next);
      return next;
    });
  }, []);

  const recordHistoryEntry = useCallback((entry) => {
    const storage = getBrowserStorage();
    setMemory((prev) => {
      const nextHistory = normalizeHistory([entry, ...prev.history]);
      const next = {
        ...prev,
        history: nextHistory,
      };
      if (prev.consent) {
        writeMemoryToStorage(storage, next);
      }
      return next;
    });
  }, []);

  const clearSavedData = useCallback(() => {
    clearMemoryFromStorage(getBrowserStorage());
    setMemory({
      consent: false,
      profile: { ...EMPTY_PROFILE },
      history: [],
    });
  }, []);

  const getRequestContext = useCallback(() => {
    if (!memory.consent) {
      return { farmer_context: undefined, recent_history: undefined };
    }
    return {
      farmer_context: buildFarmerContextPayload(memory.profile),
      recent_history: buildRecentHistoryPayload(memory.history),
    };
  }, [memory]);

  return {
    consent: memory.consent,
    profile: memory.profile,
    history: memory.history,
    setConsent,
    updateProfile,
    recordHistoryEntry,
    clearSavedData,
    getRequestContext,
  };
}
