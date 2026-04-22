export const classes = [
  { name: "Mathematics 8A", students: 32, room: "Room 204", progress: 74 },
  { name: "Science 9B", students: 28, room: "Lab 2", progress: 61 },
  { name: "History 7C", students: 30, room: "Room 106", progress: 83 },
];

export const myClassCards = [
  { id: "7A-math", className: "Class 7A", subject: "Science", covered: 72 },
  { id: "8B-sci", className: "Class 8B", subject: "Science", covered: 64 },
  { id: "9C-eng", className: "Class 9C", subject: "Science", covered: 81 },
  {
    id: "10A-sst",
    className: "Class 10A",
    subject: "Science",
    covered: 69,
  },
];

export const termNames = ["Unit Test 1", "Term 1", "Unit Test 2", "Term 2"];

export const calendarEvents = [
  { date: "10 Jun", label: "School Reopens" },
  { date: "15 Aug", label: "Public Holiday - Independence Day" },
  { date: "20 Sep", label: "Unit Test 1 Starts" },
  { date: "12 Dec", label: "Terminal Exam" },
  { date: "14 Jan", label: "Public Holiday - Pongal" },
  { date: "07 Feb", label: "Annual Function" },
  { date: "10 Mar", label: "Final Exam Revision Window" },
];

export const plannerTopicsBySubject = {
  Mathematics: [
    "Number Systems",
    "Algebraic Expressions",
    "Linear Equations",
    "Mensuration",
    "Data Handling",
    "Revision and Practice Papers",
  ],
  Science: [
    "Crop Production",
    "Microorganisms",
    "Force and Pressure",
    "Friction",
    "Conservation of Plants",
    "Model Question Solving",
  ],
  English: [
    "Poetry Foundations",
    "Grammar - Tenses",
    "Reading Comprehension",
    "Creative Writing",
    "Drama Text Study",
    "Exam Practice",
  ],
  "Social Studies": [
    "Resources and Development",
    "Rural Livelihood",
    "Constitution Basics",
    "India Through Maps",
    "Civics Projects",
    "Term-end Revision",
  ],
};

export const baseMenuItemClasses =
  "rounded-xl px-4 py-3 text-left text-sm font-medium transition hover:translate-x-1 hover:bg-white/10";

export const lessonPlanColumns = [
  { key: "keyConcept", label: "Chapter" },
  { key: "learningOutcomes", label: "Learning Outcomes" },
  { key: "methodology", label: "Methodology/Pedagogy" },
  { key: "teachingAids", label: "Teaching Aids" },
  { key: "assignment", label: "Assignment" },
  { key: "reference", label: "Reference" },
  { key: "activity", label: "Activity" },
  { key: "assessmentCriteria", label: "Assessment Criteria" },
];

export const createEmptyLessonPlanRow = () => ({
  keyConcept: "",
  learningOutcomes: "",
  methodology: "",
  teachingAids: "",
  assignment: "",
  reference: "",
  activity: "",
  assessmentCriteria: "",
});
