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
    topics: {
      Physics: ['Mechanics', 'Electrostatics', 'Current Electricity', 'Optics', 'Modern Physics', 'Thermodynamics'],
      Chemistry: ['Physical Chemistry', 'Organic Chemistry', 'Inorganic Chemistry', 'Chemical Bonding', 'Electrochemistry'],
      Mathematics: ['Calculus', 'Algebra', 'Coordinate Geometry', 'Vectors & 3D', 'Probability'],
    },
    maxMarks: 300,
    durationMinutes: 180,
    markingScheme: { correct: 4, wrong: -1 },
  },
  neet: {
    id: 'neet',
    name: 'NEET UG',
    subjects: ['Physics', 'Chemistry', 'Biology'],
    topics: {
      Physics: ['Mechanics', 'Optics', 'Electrostatics', 'Current Electricity', 'Modern Physics'],
      Chemistry: ['Organic Chemistry', 'Inorganic Chemistry', 'Physical Chemistry', 'Thermodynamics'],
      Biology: ['Human Physiology', 'Genetics & Evolution', 'Cell Biology', 'Ecology', 'Plant Physiology'],
    },
    maxMarks: 720,
    durationMinutes: 200,
    markingScheme: { correct: 4, wrong: -1 },
  },
  upsc: {
    id: 'upsc',
    name: 'UPSC CSE',
    subjects: ['History', 'Geography', 'Polity', 'Economy', 'Science & Tech', 'Environment', 'CSAT'],
    topics: {
      History: ['Ancient India', 'Medieval India', 'Modern India', 'Art & Culture'],
      Geography: ['Physical Geography', 'Indian Geography', 'Climatology'],
      Polity: ['Constitution', 'Parliament', 'Judiciary', 'Governance'],
      Economy: ['Macroeconomics', 'Banking & Finance', 'Budget & Fiscal Policy'],
      'Science & Tech': ['Space Tech', 'Biotechnology', 'IT & AI'],
      Environment: ['Biodiversity', 'Climate Change', 'Ecology'],
      CSAT: ['Comprehension', 'Logical Reasoning', 'Quantitative Aptitude'],
    },
    maxMarks: 200,
    durationMinutes: 120,
    markingScheme: { correct: 2, wrong: -0.66 },
  },
  cat: {
    id: 'cat',
    name: 'CAT',
    subjects: ['VARC', 'DILR', 'Quantitative Aptitude'],
    topics: {
      VARC: ['Reading Comprehension', 'Para Jumbles', 'Para Summary'],
      DILR: ['Data Interpretation', 'Logical Reasoning', 'Arrangements'],
      'Quantitative Aptitude': ['Arithmetic', 'Algebra', 'Geometry', 'Number System'],
    },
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
    topics: {
      'Engineering Mathematics': ['Linear Algebra', 'Calculus', 'Probability & Statistics', 'Discrete Mathematics'],
      'General Aptitude': ['Verbal Aptitude', 'Quantitative Aptitude', 'Analytical Aptitude', 'Spatial Aptitude'],
      'Data Structures & Algorithms': ['Arrays & Trees', 'Graphs', 'Dynamic Programming', 'Sorting & Searching'],
      'Operating Systems': ['Processes & Threads', 'CPU Scheduling', 'Deadlocks', 'Memory Management'],
      DBMS: ['ER Model & Relational Algebra', 'SQL', 'Normalization', 'Transactions & Concurrency'],
      'Computer Networks': ['OSI & TCP/IP', 'Routing', 'Transport Layer', 'Application Layer'],
      'Theory of Computation': ['Finite Automata', 'Context-Free Grammars', 'Turing Machines', 'Decidability'],
      'Compiler Design': ['Lexical Analysis', 'Parsing', 'Syntax-Directed Translation', 'Code Optimization'],
      'Digital Logic': ['Boolean Algebra', 'Combinational Circuits', 'Sequential Circuits', 'Number Systems'],
      'Computer Organization & Architecture': ['Pipelining', 'Cache Memory', 'Instruction Set', 'ALU & Control'],
    },
    maxMarks: 100,
    durationMinutes: 180,
    markingScheme: { correct: 1, wrong: -0.33 },
  },
  nda: {
    id: 'nda',
    name: 'NDA',
    subjects: ['Mathematics', 'General Ability Test'],
    topics: {
      Mathematics: ['Algebra', 'Trigonometry', 'Calculus', 'Matrices & Determinants'],
      'General Ability Test': ['English', 'Physics', 'Chemistry', 'History & Geography', 'Current Affairs'],
    },
    maxMarks: 900,
    durationMinutes: 150,
    markingScheme: { correct: 2.5, wrong: -0.83 },
  },
  ssc: {
    id: 'ssc',
    name: 'SSC CGL',
    subjects: ['General Intelligence & Reasoning', 'General Awareness', 'Quantitative Aptitude', 'English Comprehension'],
    topics: {
      'General Intelligence & Reasoning': ['Analogies', 'Coding-Decoding', 'Syllogism', 'Puzzles'],
      'General Awareness': ['History', 'Polity', 'Geography', 'Current Affairs'],
      'Quantitative Aptitude': ['Percentage', 'Profit & Loss', 'Geometry', 'Trigonometry'],
      'English Comprehension': ['Grammar', 'Vocabulary', 'Reading Comprehension'],
    },
    maxMarks: 200,
    durationMinutes: 60,
    markingScheme: { correct: 2, wrong: -0.5 },
  },
  clat: {
    id: 'clat',
    name: 'CLAT',
    subjects: ['English Language', 'Current Affairs & GK', 'Legal Reasoning', 'Logical Reasoning', 'Quantitative Techniques'],
    topics: {
      'English Language': ['Reading Comprehension', 'Vocabulary', 'Grammar'],
      'Current Affairs & GK': ['National Events', 'International Events', 'Legal GK'],
      'Legal Reasoning': ['Constitutional Law', 'Contract Law', 'Torts', 'Criminal Law'],
      'Logical Reasoning': ['Arguments', 'Assumptions', 'Inferences'],
      'Quantitative Techniques': ['Ratios', 'Percentages', 'Data Interpretation'],
    },
    maxMarks: 120,
    durationMinutes: 120,
    markingScheme: { correct: 1, wrong: -0.25 },
  },
  cuet: {
    id: 'cuet',
    name: 'CUET UG',
    subjects: ['Language', 'Domain Subject', 'General Test'],
    topics: {
      Language: ['Reading Comprehension', 'Vocabulary', 'Grammar'],
      'Domain Subject': ['Core Concepts', 'NCERT Application', 'Case Studies'],
      'General Test': ['GK & Current Affairs', 'Mental Ability', 'Numerical Ability'],
    },
    maxMarks: 250,
    durationMinutes: 60,
    markingScheme: { correct: 5, wrong: -1 },
  },
  rrb: {
    id: 'rrb',
    name: 'RRB NTPC',
    subjects: ['Mathematics', 'General Intelligence & Reasoning', 'General Awareness'],
    topics: {
      Mathematics: ['Number System', 'Time & Work', 'Profit & Loss', 'Mensuration'],
      'General Intelligence & Reasoning': ['Analogies', 'Series', 'Coding-Decoding', 'Venn Diagrams'],
      'General Awareness': ['Current Affairs', 'Indian Railways & GK', 'Science'],
    },
    maxMarks: 100,
    durationMinutes: 90,
    markingScheme: { correct: 1, wrong: -0.33 },
  },
  ibps: {
    id: 'ibps',
    name: 'IBPS / SBI PO',
    subjects: ['Reasoning Ability', 'English Language', 'Quantitative Aptitude', 'General Awareness'],
    topics: {
      'Reasoning Ability': ['Puzzles & Seating', 'Syllogism', 'Inequality', 'Blood Relations'],
      'English Language': ['Reading Comprehension', 'Cloze Test', 'Error Spotting'],
      'Quantitative Aptitude': ['Data Interpretation', 'Simplification', 'Quadratic Equations'],
      'General Awareness': ['Banking Awareness', 'Financial News', 'Static GK'],
    },
    maxMarks: 100,
    durationMinutes: 60,
    markingScheme: { correct: 1, wrong: -0.25 },
  },
  ca: {
    id: 'ca',
    name: 'CA Foundation',
    subjects: ['Accounting', 'Business Laws', 'Quantitative Aptitude', 'Business Economics'],
    topics: {
      Accounting: ['Journal & Ledger', 'Final Accounts', 'Partnership', 'Company Accounts'],
      'Business Laws': ['Indian Contract Act', 'Sale of Goods Act', 'Partnership Act'],
      'Quantitative Aptitude': ['Business Mathematics', 'Logical Reasoning', 'Statistics'],
      'Business Economics': ['Demand & Supply', 'Market Structures', 'Business Cycles'],
    },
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

export function getExamSubjects(examId, branch = 'CS') {
  const id = normalizeExamId(examId);
  const cfg = EXAM_CONFIG[id];
  if (!cfg) return [];
  if (id === 'gate' && cfg.branches?.[branch]) {
    return cfg.branches[branch].subjects;
  }
  return cfg.subjects || [];
}

export function getExamConfig(examId) {
  const id = normalizeExamId(examId);
  return EXAM_CONFIG[id] || null;
}
