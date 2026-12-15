import { useCallback, useEffect, useState } from 'react';
import { EMPTY_HEALTH_DATA, SAMPLE_HEALTH_DATA } from '../data/initialData';
import {
  CareProvider,
  CheckupItem,
  HealthStorePayload,
  MedicalRecord,
  PatientProfile,
  VisitPrepNote,
  VitalEntry,
} from '../types/health';

const STORAGE_KEY = 'clearcare_health_vault_v1';

function loadInitialStore(): HealthStorePayload {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_HEALTH_DATA;
    const parsed = JSON.parse(raw) as Partial<HealthStorePayload>;
    return {
      profile: parsed.profile ?? SAMPLE_HEALTH_DATA.profile,
      vitals: Array.isArray(parsed.vitals) ? parsed.vitals : [],
      checkups: Array.isArray(parsed.checkups) ? parsed.checkups : [],
      records: Array.isArray(parsed.records) ? parsed.records : [],
      providers: Array.isArray(parsed.providers) ? parsed.providers : [],
      visitPreps: Array.isArray(parsed.visitPreps) ? parsed.visitPreps : [],
    };
  } catch {
    return SAMPLE_HEALTH_DATA;
  }
}

export function addMonthsToDateString(dateStr: string, months: number): string {
  const base = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(base.getTime())) return dateStr;
  const target = new Date(base);
  target.setMonth(target.getMonth() + months);
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const day = String(target.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function useHealthStore() {
  const [data, setData] = useState<HealthStorePayload>(loadInitialStore);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageWarning(null);
    } catch {
      setStorageWarning(
        'Browser storage is nearly full. Remove large file attachments or export a JSON backup.'
      );
    }
  }, [data]);

  const updateProfile = useCallback((profile: PatientProfile) => {
    setData((prev) => ({ ...prev, profile }));
  }, []);

  const addVital = useCallback((entry: Omit<VitalEntry, 'id'>) => {
    const id = `v-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setData((prev) => ({
      ...prev,
      vitals: [{ ...entry, id }, ...prev.vitals].sort((a, b) =>
        b.measuredAt.localeCompare(a.measuredAt)
      ),
    }));
  }, []);

  const deleteVital = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      vitals: prev.vitals.filter((v) => v.id !== id),
    }));
  }, []);

  const addCheckup = useCallback((item: Omit<CheckupItem, 'id'>) => {
    const id = `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setData((prev) => ({
      ...prev,
      checkups: [...prev.checkups, { ...item, id }],
    }));
  }, []);

  const updateCheckup = useCallback((updated: CheckupItem) => {
    setData((prev) => ({
      ...prev,
      checkups: prev.checkups.map((c) => (c.id === updated.id ? updated : c)),
    }));
  }, []);

  const completeCheckup = useCallback(
    (
      id: string,
      completedDate: string,
      notes: string,
      alsoSaveRecord: boolean,
      clinicianSummary?: string
    ) => {
      setData((prev) => {
        const target = prev.checkups.find((c) => c.id === id);
        if (!target) return prev;
        const nextDueDate = addMonthsToDateString(completedDate, target.cadenceMonths);
        const updatedCheckups = prev.checkups.map((c) =>
          c.id === id
            ? {
                ...c,
                lastCompletedDate: completedDate,
                nextDueDate,
                notes: notes || c.notes,
              }
            : c
        );

        let updatedRecords = prev.records;
        if (alsoSaveRecord) {
          const recId = `r-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          const newRecord: MedicalRecord = {
            id: recId,
            title: target.title,
            category:
              target.category === 'Vaccination'
                ? 'vaccination'
                : target.category === 'Lab & Screening'
                ? 'lab_result'
                : 'visit_summary',
            date: completedDate,
            provider: target.providerName,
            clinician: target.providerName,
            summary:
              clinicianSummary?.trim() ||
              notes ||
              `Completed scheduled ${target.title}. Next due ${nextDueDate}.`,
          };
          updatedRecords = [newRecord, ...prev.records];
        }

        return {
          ...prev,
          checkups: updatedCheckups,
          records: updatedRecords,
        };
      });
    },
    []
  );

  const deleteCheckup = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      checkups: prev.checkups.filter((c) => c.id !== id),
    }));
  }, []);

  const addRecord = useCallback((record: Omit<MedicalRecord, 'id'>) => {
    const id = `r-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setData((prev) => ({
      ...prev,
      records: [{ ...record, id }, ...prev.records].sort((a, b) =>
        b.date.localeCompare(a.date)
      ),
    }));
  }, []);

  const updateRecord = useCallback((updated: MedicalRecord) => {
    setData((prev) => ({
      ...prev,
      records: prev.records
        .map((r) => (r.id === updated.id ? updated : r))
        .sort((a, b) => b.date.localeCompare(a.date)),
    }));
  }, []);

  const deleteRecord = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      records: prev.records.filter((r) => r.id !== id),
    }));
  }, []);

  const addProvider = useCallback((provider: Omit<CareProvider, 'id'>) => {
    const id = `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setData((prev) => ({
      ...prev,
      providers: [...prev.providers, { ...provider, id }],
    }));
  }, []);

  const deleteProvider = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      providers: prev.providers.filter((p) => p.id !== id),
    }));
  }, []);

  const saveVisitPrep = useCallback((prep: Omit<VisitPrepNote, 'id' | 'updatedAt'>) => {
    const id = `vp-${Date.now()}`;
    const updatedAt = new Date().toISOString().slice(0, 10);
    setData((prev) => ({
      ...prev,
      visitPreps: [{ ...prep, id, updatedAt }, ...prev.visitPreps],
    }));
  }, []);

  const deleteVisitPrep = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      visitPreps: prev.visitPreps.filter((v) => v.id !== id),
    }));
  }, []);

  const importData = useCallback((payload: HealthStorePayload) => {
    setData(payload);
  }, []);

  const resetToSample = useCallback(() => {
    setData(SAMPLE_HEALTH_DATA);
  }, []);

  const clearAllData = useCallback(() => {
    setData(EMPTY_HEALTH_DATA);
  }, []);

  return {
    data,
    storageWarning,
    updateProfile,
    addVital,
    deleteVital,
    addCheckup,
    updateCheckup,
    completeCheckup,
    deleteCheckup,
    addRecord,
    updateRecord,
    deleteRecord,
    addProvider,
    deleteProvider,
    saveVisitPrep,
    deleteVisitPrep,
    importData,
    resetToSample,
    clearAllData,
  };
}
