import { CareSettingOption, HealthArticle, SymptomTriageGuide } from '../types/health';

export const HEALTH_ARTICLES: HealthArticle[] = [
  {
    id: 'bp-understanding',
    title: 'Understanding Blood Pressure & Daily Heart Monitoring',
    category: 'Vital Signs & Labs',
    readTime: '4 min read',
    summary:
      'High blood pressure often has no obvious symptoms, which is why regular home monitoring and understanding systolic vs. diastolic numbers prevents long-term heart and kidney strain.',
    keyTakeaways: [
      'Systolic (top number) measures pressure when your heart beats; diastolic (bottom number) measures pressure while your heart rests between beats.',
      'A single high reading after stress, caffeine, or exercise is not a diagnosis—consistent readings over several days matter most.',
      'Measuring at the same time each morning after sitting quietly for 5 minutes yields the most accurate trend.',
    ],
    normalRanges: [
      { label: 'Normal', range: 'Below 120 / 80 mmHg', meaning: 'Optimal resting cardiovascular pressure.' },
      { label: 'Elevated', range: '120–129 / below 80 mmHg', meaning: 'Early signal to adjust sodium, sleep, and activity.' },
      { label: 'High (Stage 1–2)', range: '130+ / 80+ mmHg', meaning: 'Discuss your multi-day log with a primary clinician.' },
      { label: 'Urgent Threshold', range: '180+ / 120+ mmHg', meaning: 'Rest 5 minutes and retest; seek urgent care if persistent or with symptoms.' },
    ],
    actionSteps: [
      'Sit with back supported, feet flat on the floor, and arm resting at heart level for 5 minutes before measuring.',
      'Avoid caffeine, smoking, or brisk exercise within 30 minutes of a blood pressure reading.',
      'Take two readings 1 minute apart and log the average in your Vitals Monitor.',
    ],
    whenToSeekCare:
      'Seek immediate emergency care if blood pressure exceeds 180/120 mmHg alongside chest pain, shortness of breath, sudden weakness, numbness, or vision changes.',
  },
  {
    id: 'basic-blood-panel',
    title: 'How to Read Routine Blood Work (CBC, Lipid & HbA1c)',
    category: 'Vital Signs & Labs',
    readTime: '5 min read',
    summary:
      'Routine lab panels can feel intimidating when full of abbreviations. Knowing what the three most common annual blood tests measure helps you have clearer conversations with your doctor.',
    keyTakeaways: [
      'Complete Blood Count (CBC) checks red cells (oxygen delivery), white cells (infection defense), and platelets (clotting).',
      'Lipid Panel tracks LDL ("less desirable" cholesterol that can build in arteries), HDL ("helpful" cholesterol), and triglycerides.',
      'HbA1c reflects your average blood sugar over the past 2–3 months, rather than a single day snapshot.',
    ],
    normalRanges: [
      { label: 'Fasting Blood Glucose', range: '70–99 mg/dL', meaning: 'Standard overnight-fasted baseline glucose.' },
      { label: 'HbA1c', range: 'Below 5.7%', meaning: 'Normal 3-month average blood sugar; 5.7%–6.4% signals prediabetes.' },
      { label: 'LDL Cholesterol', range: 'Below 100 mg/dL', meaning: 'General target for adults without elevated cardiovascular risk.' },
      { label: 'Triglycerides', range: 'Below 150 mg/dL', meaning: 'Healthy fasting blood fat level.' },
    ],
    actionSteps: [
      'Ask your lab or clinic whether fasting (water only for 8–12 hours) is required before your blood draw.',
      'Store PDFs or key values from every lab test in Medical Records so you can spot gradual shifts year over year.',
      'Compare your results against the exact reference range printed by your lab, as instruments vary slightly.',
    ],
    whenToSeekCare:
      'Always review flagged "High" or "Low" lab values with your ordering clinician; mild shifts can stem from hydration or recent illness, while significant changes warrant follow-up.',
  },
  {
    id: 'preventive-checkup-cadence',
    title: 'Preventive Checkups & Screenings You Should Not Skip',
    category: 'Preventive Care',
    readTime: '4 min read',
    summary:
      'Irregular checkups are one of the biggest barriers to catching treatable issues early. A simple annual rhythm keeps blood pressure, metabolic markers, dental health, and vaccines current.',
    keyTakeaways: [
      'Annual primary care wellness visits establish your healthy baseline before symptoms appear.',
      'Dental cleanings every 6 months protect against gum inflammation linked to broader systemic health.',
      'Vision exams every 1–2 years detect eye pressure and retinal changes even when your eyesight feels unchanged.',
    ],
    actionSteps: [
      'Schedule your next annual physical before leaving the clinic, or set the next due date in ClearCare Checkup Planner.',
      'Keep an updated medication and allergy list ready so appointments focus on preventive questions instead of paperwork.',
      'Review seasonal vaccines (such as annual influenza) each autumn.',
    ],
    whenToSeekCare:
      'Do not wait for your annual wellness visit if you experience unexplained weight loss, persistent fatigue lasting over 2 weeks, new lumps, or recurring pain.',
  },
  {
    id: 'blood-sugar-basics',
    title: 'Blood Sugar Stability, Hydration & Energy Balance',
    category: 'Everyday Conditions',
    readTime: '4 min read',
    summary:
      'Large swings in blood glucose affect focus, energy, and long-term vessel health. Simple meal sequencing and consistent hydration flatten sharp spikes without restrictive dieting.',
    keyTakeaways: [
      'Pairing carbohydrates with protein, fiber, or healthy fats slows glucose absorption.',
      'A 10–15 minute gentle walk after meals helps muscles absorb glucose naturally.',
      'Dehydration concentrates blood sugar and can elevate resting heart rate.',
    ],
    normalRanges: [
      { label: 'Fasting Glucose', range: '70–99 mg/dL', meaning: 'Measured after at least 8 hours with no caloric intake.' },
      { label: '2-Hour Post-Meal', range: 'Below 140 mg/dL', meaning: 'Typical healthy return toward baseline after eating.' },
    ],
    actionSteps: [
      'Log whether a glucose measurement was "Fasting" or "Post-meal" so your trend line stays meaningful.',
      'Aim for steady hydration throughout the day—pale yellow urine is a practical everyday check.',
    ],
    whenToSeekCare:
      'Seek prompt medical attention for frequent extreme thirst, blurry vision, dizziness, or readings repeatedly above 250 mg/dL or below 70 mg/dL.',
  },
  {
    id: 'choosing-right-care',
    title: 'Primary Care vs. Telehealth vs. Urgent Care vs. Emergency Room',
    category: 'Care Navigation',
    readTime: '3 min read',
    summary:
      'Difficulty accessing healthcare often comes from not knowing where to go, resulting in long ER waits or skipped care. Matching your concern to the right setting saves time and cost.',
    keyTakeaways: [
      'Community Health Centers (FQHCs) and retail pharmacy clinics offer lower-cost, accessible care even without comprehensive insurance.',
      'Telehealth visits handle prescription refills, mild rashes, seasonal colds, and lab reviews within hours.',
      'Urgent Care bridges the gap for sprains, ear infections, mild burns, and minor stitches when your doctor is booked.',
    ],
    actionSteps: [
      'Save your local community clinic, 24-hour nurse advice line, and preferred urgent care in ClearCare Access before you fall ill.',
      'Ask clinics upfront about sliding-scale fees or cash-pay transparent pricing if paying out of pocket.',
    ],
    whenToSeekCare:
      'Always go directly to the Emergency Room or call emergency services for chest pain, trouble breathing, stroke signs (face drooping, arm weakness, speech difficulty), severe bleeding, or head trauma.',
  },
  {
    id: 'prepare-doctor-visit',
    title: 'How to Prepare for a 15-Minute Medical Appointment',
    category: 'Care Navigation',
    readTime: '3 min read',
    summary:
      'Most outpatient visits last 15 to 20 minutes. Bringing a concise 3-point summary of your symptoms, vitals, and active medications helps your clinician give better answers.',
    keyTakeaways: [
      'Write down your top 2–3 questions before entering the exam room so the most important worry is addressed first.',
      'Bring exact medication names and milligram dosages—including over-the-counter supplements.',
      'Ask for a written "After-Visit Summary" and clarify what warning signs should prompt a follow-up call.',
    ],
    actionSteps: [
      'Use ClearCare Print Medical Summary before an appointment to hand your provider a clean 1-page record.',
      'Note when a symptom started, what makes it better or worse, and whether you recorded fever or BP changes.',
    ],
    whenToSeekCare:
      'If you leave an appointment unsure about a new prescription dose or test purpose, call the clinic pharmacy desk or message the care team the same day.',
  },
];

export const CARE_SETTING_OPTIONS: CareSettingOption[] = [
  {
    id: 'telehealth',
    name: 'Telehealth / Virtual Visit',
    bestFor: 'Minor illnesses, prescription renewals, lab follow-ups, mental health check-ins',
    typicalWait: '15–60 minutes',
    relativeCost: 'Low ($)',
    examples: ['Cold or sinus symptoms', 'Mild skin rashes', 'Medication refills', 'Lab result review'],
    accessTip: 'Keep your latest home vitals (BP, temperature, heart rate) handy before joining the call.',
  },
  {
    id: 'community-clinic',
    name: 'Community Health Center',
    bestFor: 'Affordable primary care, preventive checkups, vaccines, chronic condition management',
    typicalWait: 'Scheduled / Same-week',
    relativeCost: 'Sliding Scale ($)',
    examples: ['Annual physicals', 'Blood pressure & diabetes care', 'Routine blood panels', 'Child & adult vaccines'],
    accessTip: 'Many federally qualified community clinics adjust fees based on household income regardless of insurance.',
  },
  {
    id: 'pharmacy-clinic',
    name: 'Pharmacy Walk-In Clinic',
    bestFor: 'Vaccinations, rapid strep/flu tests, minor ear or throat checks',
    typicalWait: '15–45 minutes',
    relativeCost: 'Low–Moderate ($–$$)',
    examples: ['Flu, COVID, Tdap vaccines', 'Rapid strep or flu swabs', 'Blood pressure checks', 'Travel health shots'],
    accessTip: 'Extended evening and weekend hours make walk-in pharmacy clinics ideal when offices are closed.',
  },
  {
    id: 'primary-care',
    name: 'Primary Care Clinic',
    bestFor: 'Comprehensive long-term health, preventive screenings, specialist referrals',
    typicalWait: 'Scheduled appointment',
    relativeCost: 'Standard Copay ($$)',
    examples: ['Annual wellness exam', 'Persistent fatigue or pain', 'Complex medication plans', 'Preventive screenings'],
    accessTip: 'Ask about same-day "sick visit" slots reserved each morning for established patients.',
  },
  {
    id: 'urgent-care',
    name: 'Urgent Care Center',
    bestFor: 'Non-life-threatening injuries or acute infections needing same-day treatment',
    typicalWait: '30–90 minutes',
    relativeCost: 'Moderate ($$)',
    examples: ['Sprains and minor fractures', 'Cuts needing stitches', 'Urinary tract infections', 'Moderate asthma flare'],
    accessTip: 'Check online wait times and bring your ClearCare medication & allergy summary.',
  },
  {
    id: 'emergency-room',
    name: 'Emergency Room (ER / 911)',
    bestFor: 'Life-threatening emergencies, severe trauma, sudden neurological or cardiac symptoms',
    typicalWait: 'Immediate triage by severity',
    relativeCost: 'High ($$$$)',
    examples: ['Chest pain or pressure', 'Difficulty breathing', 'Stroke symptoms (FAST)', 'Severe uncontrolled bleeding'],
    accessTip: 'Never drive yourself if experiencing chest pain, severe dizziness, or stroke warning signs—call emergency services.',
  },
];

export const SYMPTOM_TRIAGE_GUIDES: SymptomTriageGuide[] = [
  {
    id: 'fever-respiratory',
    symptomGroup: 'Fever, Cough & Breathing',
    selfCareSigns: [
      'Low-grade fever below 100.4°F (38°C) with mild congestion',
      'Drinking fluids normally and resting comfortably',
    ],
    routineVisitSigns: [
      'Cough lasting longer than 10–14 days without improvement',
      'Persistent sinus pressure or ear ache after 3–4 days',
    ],
    urgentCareSigns: [
      'Fever above 102°F (38.9°C) lasting more than 48 hours',
      'Wheezing, painful swallowing, or fever returning after improving',
    ],
    emergencySigns: [
      'Shortness of breath at rest or trouble speaking full sentences',
      'Bluish lips/nails, chest pain when breathing, or confusion',
    ],
  },
  {
    id: 'headache-dizziness',
    symptomGroup: 'Headache & Dizziness',
    selfCareSigns: [
      'Mild tension headache relieved by hydration, rest, and quiet',
      'Brief lightheadedness when standing up too quickly',
    ],
    routineVisitSigns: [
      'Recurring headaches multiple times per week',
      'Dizziness accompanied by elevated home blood pressure logs',
    ],
    urgentCareSigns: [
      'Persistent migraine with nausea unresponsive to usual relief',
      'Headache following a mild bump without loss of consciousness',
    ],
    emergencySigns: [
      'Sudden "thunderclap" worst headache of life',
      'Face drooping, arm weakness, slurred speech, stiff neck, or fainting',
    ],
  },
  {
    id: 'digestive-pain',
    symptomGroup: 'Stomach & Digestive Discomfort',
    selfCareSigns: [
      'Mild bloating or temporary indigestion after a heavy meal',
      'Occasional loose stool while keeping fluids down easily',
    ],
    routineVisitSigns: [
      'Heartburn or reflux occurring more than twice a week',
      'Unexplained appetite change or mild pain lasting over 1 week',
    ],
    urgentCareSigns: [
      'Unable to keep fluids down for 24 hours or signs of dehydration',
      'Moderate localized abdominal pain with fever',
    ],
    emergencySigns: [
      'Severe, sudden abdominal pain or rigid abdomen',
      'Vomiting blood, black tarry stools, or pain radiating to chest/jaw',
    ],
  },
];
