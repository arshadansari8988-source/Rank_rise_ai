export const GATE_BRANCHES = {
  CS: {
    id: 'CS',
    name: 'Computer Science (CS)',
    subjects: [
      'Engineering Mathematics',
      'General Aptitude',
      'Data Structures & Algorithms',
      'Operating Systems',
      'DBMS',
      'Computer Networks',
      'Theory of Computation',
      'Compiler Design',
      'Digital Logic',
      'Computer Organization & Architecture',
    ],
  },
  EC: {
    id: 'EC',
    name: 'Electronics & Communication (EC)',
    subjects: [
      'Engineering Mathematics',
      'General Aptitude',
      'Networks, Signals & Systems',
      'Electronic Devices',
      'Analog Circuits',
      'Digital Circuits',
      'Control Systems',
      'Communications',
      'Electromagnetics',
    ],
  },
  ME: {
    id: 'ME',
    name: 'Mechanical Engineering (ME)',
    subjects: [
      'Engineering Mathematics',
      'General Aptitude',
      'Engineering Mechanics',
      'Strength of Materials',
      'Theory of Machines',
      'Thermodynamics',
      'Fluid Mechanics',
      'Heat Transfer',
      'Manufacturing Engineering',
    ],
  },
  EE: {
    id: 'EE',
    name: 'Electrical Engineering (EE)',
    subjects: [
      'Engineering Mathematics',
      'General Aptitude',
      'Electric Circuits',
      'Electromagnetic Fields',
      'Signals & Systems',
      'Electrical Machines',
      'Power Systems',
      'Control Systems',
      'Power Electronics',
    ],
  },
  CE: {
    id: 'CE',
    name: 'Civil Engineering (CE)',
    subjects: [
      'Engineering Mathematics',
      'General Aptitude',
      'Structural Engineering',
      'Geotechnical Engineering',
      'Water Resources Engineering',
      'Environmental Engineering',
      'Transportation Engineering',
      'Geomatics Engineering',
    ],
  },
};

export const EXAM_CONFIG = {
  jee: {
    id: 'jee',
    name: 'JEE Main & Advanced',
    subjects: ['Physics', 'Chemistry', 'Mathematics'],
    maxMarks: 300,
    durationMinutes: 180,
    markingScheme: { correct: 4, wrong: -1 },
  },
  neet: {
    id: 'neet',
    name: 'NEET UG',
    subjects: ['Physics', 'Chemistry', 'Biology'],
    maxMarks: 720,
    durationMinutes: 200,
    markingScheme: { correct: 4, wrong: -1 },
  },
  upsc: {
    id: 'upsc',
    name: 'UPSC CSE',
    subjects: ['History', 'Geography', 'Polity', 'Economy', 'Science & Tech', 'Environment', 'CSAT'],
    maxMarks: 200,
    durationMinutes: 120,
    markingScheme: { correct: 2, wrong: -0.66 },
  },
  cat: {
    id: 'cat',
    name: 'CAT',
    subjects: ['VARC', 'DILR', 'Quantitative Aptitude'],
    maxMarks: 198,
    durationMinutes: 120,
    markingScheme: { correct: 3, wrong: -1 },
  },
  gate: {
    id: 'gate',
    name: 'GATE',
    defaultBranch: 'CS',
    branches: GATE_BRANCHES,
    subjects: GATE_BRANCHES.CS.subjects,
    maxMarks: 100,
    durationMinutes: 180,
    markingScheme: { correct: 1, wrong: -0.33 },
  },
  nda: {
    id: 'nda',
    name: 'NDA',
    subjects: ['Mathematics', 'General Ability Test'],
    maxMarks: 900,
    durationMinutes: 150,
    markingScheme: { correct: 2.5, wrong: -0.83 },
  },
  ssc: {
    id: 'ssc',
    name: 'SSC CGL',
    subjects: ['General Intelligence & Reasoning', 'General Awareness', 'Quantitative Aptitude', 'English Comprehension'],
    maxMarks: 200,
    durationMinutes: 60,
    markingScheme: { correct: 2, wrong: -0.5 },
  },
  clat: {
    id: 'clat',
    name: 'CLAT',
    subjects: ['English Language', 'Current Affairs & GK', 'Legal Reasoning', 'Logical Reasoning', 'Quantitative Techniques'],
    maxMarks: 120,
    durationMinutes: 120,
    markingScheme: { correct: 1, wrong: -0.25 },
  },
  cuet: {
    id: 'cuet',
    name: 'CUET UG',
    subjects: ['Language', 'Domain Subject', 'General Test'],
    maxMarks: 250,
    durationMinutes: 60,
    markingScheme: { correct: 5, wrong: -1 },
  },
  rrb: {
    id: 'rrb',
    name: 'RRB NTPC',
    subjects: ['Mathematics', 'General Intelligence & Reasoning', 'General Awareness'],
    maxMarks: 100,
    durationMinutes: 90,
    markingScheme: { correct: 1, wrong: -0.33 },
  },
  ibps: {
    id: 'ibps',
    name: 'IBPS / SBI PO',
    subjects: ['Reasoning Ability', 'English Language', 'Quantitative Aptitude', 'General Awareness'],
    maxMarks: 100,
    durationMinutes: 60,
    markingScheme: { correct: 1, wrong: -0.25 },
  },
  ca: {
    id: 'ca',
    name: 'CA Foundation',
    subjects: ['Accounting', 'Business Laws', 'Quantitative Aptitude', 'Business Economics'],
    maxMarks: 400,
    durationMinutes: 180,
    markingScheme: { correct: 1, wrong: -0.25 },
  },
};

const EXAM_NAME_MAP = {
  'jee main': 'jee',
  'jee main & advanced': 'jee',
  'jee advanced': 'jee',
  'neet ug': 'neet',
  'upsc cse': 'upsc',
  'ssc cgl': 'ssc',
  'cuet ug': 'cuet',
  'rrb ntpc': 'rrb',
  'ibps / sbi po': 'ibps',
  'ibps po': 'ibps',
  'ca foundation': 'ca',
};

export function normalizeExamId(exam) {
  if (!exam) return null;
  const raw = String(exam).trim().toLowerCase();
  if (EXAM_CONFIG[raw]) return raw;
  if (EXAM_NAME_MAP[raw]) return EXAM_NAME_MAP[raw];
  const prefix = Object.keys(EXAM_CONFIG).find((id) => raw.startsWith(id));
  return prefix || raw;
}

export function getExamConfig(examId) {
  const id = normalizeExamId(examId);
  return EXAM_CONFIG[id] || null;
}
