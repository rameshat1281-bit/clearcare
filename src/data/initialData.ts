import {
  CheckupItem,
  HealthStorePayload,
  StatusTone,
  VitalEntry,
  VitalType,
} from '../types/health';

export const VITAL_META: Record<
  VitalType,
  {
    label: string;
    shortLabel: string;
    unit: string;
    normalRangeText: string;
    placeholderPrimary: string;
    placeholderSecondary?: string;
    contexts: string[];
  }
> = {
  blood_pressure: {
    label: 'Blood Pressure',
    shortLabel: 'BP',
    unit: 'mmHg',
    normalRangeText: 'Below 120 / 80 mmHg',
    placeholderPrimary: '118',
    placeholderSecondary: '76',
    contexts: ['Morning Resting', 'Evening Resting', 'After Medication', 'Clinic Reading'],
  },
  heart_rate: {
    label: 'Resting Heart Rate',
    shortLabel: 'Heart Rate',
    unit: 'bpm',
    normalRangeText: '60 – 100 bpm',
    placeholderPrimary: '70',
    contexts: ['Resting', 'Morning Wake', 'Post-Walk', 'Before Sleep'],
  },
  blood_glucose: {
    label: 'Blood Glucose',
    shortLabel: 'Glucose',
    unit: 'mg/dL',
    normalRangeText: '70 – 99 mg/dL (Fasting)',
    placeholderPrimary: '92',
    contexts: ['Fasting', '2h Post-Meal', 'Before Bed', 'Random'],
  },
  weight: {
    label: 'Body Weight',
    shortLabel: 'Weight',
    unit: 'kg',
    normalRangeText: 'Track steady weekly trend',
    placeholderPrimary: '68.5',
    contexts: ['Morning Fasted', 'Evening', 'Clinic Scale'],
  },
  temperature: {
    label: 'Body Temperature',
    shortLabel: 'Temp',
    unit: '°F',
    normalRangeText: '97.0 – 99.0 °F',
    placeholderPrimary: '98.4',
    contexts: ['Oral', 'Forehead', 'Ear'],
  },
  sleep: {
    label: 'Sleep Duration',
    shortLabel: 'Sleep',
    unit: 'hrs',
    normalRangeText: '7.0 – 9.0 hrs / night',
    placeholderPrimary: '7.5',
    contexts: ['Night Sleep', 'With Nap'],
  },
};

export function evaluateVitalStatus(entry: VitalEntry): { label: string; tone: StatusTone } {
  switch (entry.type) {
    case 'blood_pressure': {
      const sys = entry.systolic ?? 0;
      const dia = entry.diastolic ?? 0;
      if (sys >= 140 || dia >= 90) return { label: 'High (Stage 2)', tone: 'alert' };
      if (sys >= 130 || dia >= 80) return { label: 'High (Stage 1)', tone: 'attention' };
      if (sys >= 120 && dia < 80) return { label: 'Elevated', tone: 'attention' };
      if (sys > 0 && sys < 90) return { label: 'Low', tone: 'attention' };
      return { label: 'Normal', tone: 'nominal' };
    }
    case 'heart_rate': {
      const val = entry.value ?? 0;
      if (val > 100) return { label: 'Elevated', tone: 'alert' };
      if (val < 50) return { label: 'Low', tone: 'attention' };
      return { label: 'Normal', tone: 'nominal' };
    }
    case 'blood_glucose': {
      const val = entry.value ?? 0;
      const isPostMeal = entry.context?.toLowerCase().includes('post-meal');
      if (val < 70) return { label: 'Low', tone: 'alert' };
      if (isPostMeal) {
        if (val >= 180) return { label: 'High', tone: 'alert' };
        if (val >= 140) return { label: 'Elevated', tone: 'attention' };
        return { label: 'Normal', tone: 'nominal' };
      }
      if (val >= 126) return { label: 'High', tone: 'alert' };
      if (val >= 100) return { label: 'Borderline', tone: 'attention' };
      return { label: 'Normal', tone: 'nominal' };
    }
    case 'temperature': {
      const val = entry.value ?? 0;
      if (val >= 100.4) return { label: 'Fever', tone: 'alert' };
      if (val >= 99.1) return { label: 'Slightly Elevated', tone: 'attention' };
      if (val < 96.5) return { label: 'Low', tone: 'attention' };
      return { label: 'Normal', tone: 'nominal' };
    }
    case 'sleep': {
      const val = entry.value ?? 0;
      if (val < 6) return { label: 'Short Sleep', tone: 'alert' };
      if (val < 7) return { label: 'Below Target', tone: 'attention' };
      return { label: 'Target Met', tone: 'nominal' };
    }
    case 'weight':
    default:
      return { label: 'Logged', tone: 'neutral' };
  }
}

export function formatVitalValue(entry: VitalEntry): string {
  if (entry.type === 'blood_pressure') {
    return `${entry.systolic ?? '--'}/${entry.diastolic ?? '--'} ${entry.unit}`;
  }
  return `${entry.value ?? '--'} ${entry.unit}`;
}

export function evaluateCheckupStatus(
  item: CheckupItem,
  referenceDateStr = '2026-12-09'
): {
  status: 'overdue' | 'due_soon' | 'upcoming' | 'up_to_date';
  label: string;
  tone: StatusTone;
  daysDiff: number;
} {
  const ref = new Date(`${referenceDateStr}T00:00:00`);
  const due = new Date(`${item.nextDueDate}T00:00:00`);
  const diffDays = Math.round((due.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      status: 'overdue',
      label: `Overdue by ${Math.abs(diffDays)}d`,
      tone: 'alert',
      daysDiff: diffDays,
    };
  }
  if (diffDays <= 30) {
    return {
      status: 'due_soon',
      label: diffDays === 0 ? 'Due Today' : `Due in ${diffDays}d`,
      tone: 'attention',
      daysDiff: diffDays,
    };
  }
  if (diffDays <= 90) {
    return {
      status: 'upcoming',
      label: `In ${Math.round(diffDays / 30)} mo`,
      tone: 'neutral',
      daysDiff: diffDays,
    };
  }
  return {
    status: 'up_to_date',
    label: 'Up to Date',
    tone: 'nominal',
    daysDiff: diffDays,
  };
}

export const SAMPLE_HEALTH_DATA: HealthStorePayload = {
  profile: {
    fullName: 'Maya Lin',
    dateOfBirth: '1991-05-14',
    bloodType: 'O+',
    heightCm: '166',
    allergies: 'Penicillin (mild rash)',
    chronicConditions: 'Mild seasonal rhinitis',
    emergencyContactName: 'Daniel Lin',
    emergencyContactRelation: 'Spouse',
    emergencyContactPhone: '(555) 284-9103',
  },
  vitals: [
    {
      id: 'v-1',
      type: 'blood_pressure',
      systolic: 118,
      diastolic: 76,
      unit: 'mmHg',
      measuredAt: '2026-12-09T08:15:00',
      context: 'Morning Resting',
      note: 'Rested 5 mins before cuff reading',
    },
    {
      id: 'v-2',
      type: 'blood_pressure',
      systolic: 122,
      diastolic: 78,
      unit: 'mmHg',
      measuredAt: '2026-12-06T08:20:00',
      context: 'Morning Resting',
    },
    {
      id: 'v-3',
      type: 'blood_pressure',
      systolic: 116,
      diastolic: 74,
      unit: 'mmHg',
      measuredAt: '2026-12-02T08:10:00',
      context: 'Morning Resting',
    },
    {
      id: 'v-4',
      type: 'blood_pressure',
      systolic: 124,
      diastolic: 80,
      unit: 'mmHg',
      measuredAt: '2026-11-28T19:30:00',
      context: 'Evening Resting',
      note: 'Busy workday',
    },
    {
      id: 'v-5',
      type: 'blood_pressure',
      systolic: 119,
      diastolic: 75,
      unit: 'mmHg',
      measuredAt: '2026-11-23T08:05:00',
      context: 'Morning Resting',
    },
    {
      id: 'v-6',
      type: 'heart_rate',
      value: 68,
      unit: 'bpm',
      measuredAt: '2026-12-09T08:16:00',
      context: 'Morning Wake',
    },
    {
      id: 'v-7',
      type: 'heart_rate',
      value: 71,
      unit: 'bpm',
      measuredAt: '2026-12-05T08:10:00',
      context: 'Morning Wake',
    },
    {
      id: 'v-8',
      type: 'heart_rate',
      value: 69,
      unit: 'bpm',
      measuredAt: '2026-12-01T08:00:00',
      context: 'Morning Wake',
    },
    {
      id: 'v-9',
      type: 'blood_glucose',
      value: 91,
      unit: 'mg/dL',
      measuredAt: '2026-12-08T07:45:00',
      context: 'Fasting',
    },
    {
      id: 'v-10',
      type: 'blood_glucose',
      value: 94,
      unit: 'mg/dL',
      measuredAt: '2026-12-01T07:50:00',
      context: 'Fasting',
    },
    {
      id: 'v-11',
      type: 'weight',
      value: 62.4,
      unit: 'kg',
      measuredAt: '2026-12-07T07:30:00',
      context: 'Morning Fasted',
    },
    {
      id: 'v-12',
      type: 'sleep',
      value: 7.6,
      unit: 'hrs',
      measuredAt: '2026-12-09T07:00:00',
      context: 'Night Sleep',
    },
  ],
  checkups: [
    {
      id: 'c-1',
      title: 'Comprehensive Dental Cleaning & Exam',
      category: 'Dental & Vision',
      cadenceMonths: 6,
      lastCompletedDate: '2026-05-18',
      nextDueDate: '2026-11-18',
      providerName: 'Oakridge Community Dental',
      notes: 'Routine 6-month scaling and checkup.',
    },
    {
      id: 'c-2',
      title: 'Annual Lipid & Metabolic Blood Panel',
      category: 'Lab & Screening',
      cadenceMonths: 12,
      lastCompletedDate: '2025-12-20',
      nextDueDate: '2026-12-20',
      providerName: 'Harbor Health Lab Services',
      notes: 'Fasting required (water only for 10 hours before draw).',
    },
    {
      id: 'c-3',
      title: 'Annual Primary Care Physical',
      category: 'Primary Care',
      cadenceMonths: 12,
      lastCompletedDate: '2026-02-12',
      nextDueDate: '2027-02-12',
      providerName: 'Dr. Elena Alvarez · Harbor Community Clinic',
      notes: 'Review annual blood work and blood pressure logs.',
    },
    {
      id: 'c-4',
      title: 'Comprehensive Eye & Vision Exam',
      category: 'Dental & Vision',
      cadenceMonths: 24,
      lastCompletedDate: '2025-04-10',
      nextDueDate: '2027-04-10',
      providerName: 'ClearSight Optometry',
      notes: 'Check prescription and retinal pressure.',
    },
    {
      id: 'c-5',
      title: 'Seasonal Influenza Vaccination',
      category: 'Vaccination',
      cadenceMonths: 12,
      lastCompletedDate: '2026-10-14',
      nextDueDate: '2027-10-14',
      providerName: 'Neighborhood Walk-In Pharmacy',
      notes: 'Completed for 2026–2027 season.',
    },
  ],
  records: [
    {
      id: 'r-1',
      title: 'Annual Metabolic & Lipid Panel',
      category: 'lab_result',
      date: '2025-12-20',
      provider: 'Harbor Health Lab Services',
      clinician: 'Dr. Elena Alvarez',
      keyValueOrDosage: 'LDL 94 mg/dL · HbA1c 5.2%',
      summary:
        'Total cholesterol 172 mg/dL, HDL 61 mg/dL, Triglycerides 86 mg/dL, Fasting glucose 90 mg/dL. All values within standard adult reference range.',
    },
    {
      id: 'r-2',
      title: 'Fluticasone Propionate Nasal Spray',
      category: 'prescription',
      date: '2026-03-15',
      provider: 'Neighborhood Walk-In Pharmacy',
      clinician: 'Dr. Elena Alvarez',
      keyValueOrDosage: '50 mcg · 1 spray each nostril daily (as needed)',
      isActiveMedication: true,
      summary: 'Prescribed for spring/autumn seasonal nasal congestion. Rinse nozzle weekly.',
    },
    {
      id: 'r-3',
      title: 'Vitamin D3 Supplement',
      category: 'prescription',
      date: '2026-02-12',
      provider: 'Primary Care Recommendation',
      clinician: 'Dr. Elena Alvarez',
      keyValueOrDosage: '1000 IU · 1 tablet daily with food',
      isActiveMedication: true,
      summary: 'Daily maintenance supplement recommended during winter months.',
    },
    {
      id: 'r-4',
      title: 'Influenza Vaccine (Quadrivalent 2026)',
      category: 'vaccination',
      date: '2026-10-14',
      provider: 'Neighborhood Walk-In Pharmacy',
      clinician: 'RPh. Samuel Park',
      keyValueOrDosage: '0.5 mL IM · Left Deltoid',
      summary: 'Annual seasonal flu shot administered with no adverse reaction.',
    },
    {
      id: 'r-5',
      title: 'Primary Care Wellness Visit Summary',
      category: 'visit_summary',
      date: '2026-02-12',
      provider: 'Harbor Community Clinic',
      clinician: 'Dr. Elena Alvarez',
      keyValueOrDosage: 'BP 118/76 · HR 70 bpm',
      summary:
        'Routine physical unremarkable. Encouraged continued morning walks, balanced hydration, and annual December blood panel.',
    },
  ],
  providers: [
    {
      id: 'p-1',
      name: 'Dr. Elena Alvarez, MD',
      specialty: 'Primary Care / Family Medicine',
      facility: 'Harbor Community Health Clinic',
      phone: '(555) 310-4420',
      address: '420 Harbor Ave, Suite 210',
      hours: 'Mon–Fri 8:00 AM – 6:00 PM',
      notes: 'Sliding-scale and insurance accepted. Same-day morning sick slots available.',
      isPrimary: true,
    },
    {
      id: 'p-2',
      name: 'Neighborhood Walk-In Pharmacy',
      specialty: 'Pharmacy & Immunization Clinic',
      facility: 'Cornerstone Pharmacy #14',
      phone: '(555) 310-8891',
      address: '115 Market Street',
      hours: 'Daily 8:00 AM – 9:00 PM',
      notes: 'Walk-in flu/Tdap vaccines, blood pressure kiosk, and rapid strep testing.',
    },
    {
      id: 'p-3',
      name: 'Oakridge Community Dental',
      specialty: 'Preventive Dentistry',
      facility: 'Oakridge Health Partners',
      phone: '(555) 492-1170',
      address: '88 Oakridge Blvd',
      hours: 'Mon–Thu 8:30 AM – 5:00 PM',
      notes: 'Annual cleanings and emergency toothache triage.',
    },
    {
      id: 'p-4',
      name: 'Metro 24/7 Urgent Care',
      specialty: 'Walk-In Urgent Care',
      facility: 'Metro Medical Urgent Center',
      phone: '(555) 900-2211',
      address: '780 Central Parkway',
      hours: 'Daily 7:00 AM – 11:00 PM',
      notes: 'X-ray on site, minor stitches, sprains, and acute infections.',
    },
  ],
  visitPreps: [
    {
      id: 'vp-1',
      checkupTitle: 'Annual Lipid & Metabolic Blood Panel',
      questions: [
        'Do I need to fast for 10 hours before the morning draw?',
        'Should I check Vitamin D levels alongside the lipid panel this year?',
      ],
      symptomsToMention: 'Occasional afternoon fatigue during shorter winter days; morning BP averaging 119/76.',
      updatedAt: '2026-12-08',
    },
  ],
};

export const EMPTY_HEALTH_DATA: HealthStorePayload = {
  profile: {
    fullName: '',
    dateOfBirth: '',
    bloodType: 'Unknown',
    heightCm: '',
    allergies: '',
    chronicConditions: '',
    emergencyContactName: '',
    emergencyContactRelation: '',
    emergencyContactPhone: '',
  },
  vitals: [],
  checkups: [],
  records: [],
  providers: [],
  visitPreps: [],
};
