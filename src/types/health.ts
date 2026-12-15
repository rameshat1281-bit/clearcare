export type NavSection =
  | 'overview'
  | 'vitals'
  | 'checkups'
  | 'records'
  | 'guides'
  | 'access';

export type VitalType =
  | 'blood_pressure'
  | 'heart_rate'
  | 'blood_glucose'
  | 'weight'
  | 'temperature'
  | 'sleep';

export type StatusTone = 'nominal' | 'attention' | 'alert' | 'neutral';

export interface VitalEntry {
  id: string;
  type: VitalType;
  systolic?: number;
  diastolic?: number;
  value?: number;
  unit: string;
  measuredAt: string; // ISO string
  context?: string; // e.g., "Resting", "Fasting", "Post-meal"
  note?: string;
}

export type CheckupCategory =
  | 'Primary Care'
  | 'Dental & Vision'
  | 'Lab & Screening'
  | 'Vaccination'
  | 'Specialist';

export interface CheckupItem {
  id: string;
  title: string;
  category: CheckupCategory;
  cadenceMonths: number;
  lastCompletedDate: string | null; // YYYY-MM-DD
  nextDueDate: string; // YYYY-MM-DD
  providerName: string;
  notes: string;
}

export type RecordCategory =
  | 'lab_result'
  | 'prescription'
  | 'vaccination'
  | 'visit_summary'
  | 'imaging';

export interface MedicalRecord {
  id: string;
  title: string;
  category: RecordCategory;
  date: string; // YYYY-MM-DD
  provider: string;
  clinician: string;
  summary: string;
  keyValueOrDosage?: string;
  isActiveMedication?: boolean;
  attachmentName?: string;
  attachmentType?: string;
  attachmentDataUrl?: string;
}

export interface CareProvider {
  id: string;
  name: string;
  specialty: string;
  facility: string;
  phone: string;
  address: string;
  hours: string;
  notes: string;
  isPrimary?: boolean;
}

export interface VisitPrepNote {
  id: string;
  checkupTitle: string;
  questions: string[];
  symptomsToMention: string;
  updatedAt: string;
}

export interface PatientProfile {
  fullName: string;
  dateOfBirth: string;
  bloodType: string;
  heightCm: string;
  allergies: string;
  chronicConditions: string;
  emergencyContactName: string;
  emergencyContactRelation: string;
  emergencyContactPhone: string;
}

export interface HealthStorePayload {
  profile: PatientProfile;
  vitals: VitalEntry[];
  checkups: CheckupItem[];
  records: MedicalRecord[];
  providers: CareProvider[];
  visitPreps: VisitPrepNote[];
}

export interface HealthArticle {
  id: string;
  title: string;
  category:
    | 'Preventive Care'
    | 'Vital Signs & Labs'
    | 'Everyday Conditions'
    | 'Care Navigation';
  readTime: string;
  summary: string;
  keyTakeaways: string[];
  normalRanges?: { label: string; range: string; meaning: string }[];
  actionSteps: string[];
  whenToSeekCare: string;
}

export interface CareSettingOption {
  id: string;
  name: string;
  bestFor: string;
  typicalWait: string;
  relativeCost: string;
  examples: string[];
  accessTip: string;
}

export interface SymptomTriageGuide {
  id: string;
  symptomGroup: string;
  selfCareSigns: string[];
  routineVisitSigns: string[];
  urgentCareSigns: string[];
  emergencySigns: string[];
}
