// All sample data of StudyHub. Components receive it through props; they hold no content themselves.
// The invented student is Noor Janssens, with courses from the second and third year.

// "Today" is fixed, so the countdown and the dates in the demo do not move.
export const TODAY = new Date('2026-10-30T09:00:00')

export const student = {
  name: 'Noor Janssens',
  firstName: 'Noor',
  initials: 'NJ',
  track: 'Web Development · years 2 + 3',
  email: 'noor.janssens@student.example',
  number: 's0123456',
}

export const navItems = [
  { id: 'overview', label: 'Overview', icon: 'home' },
  { id: 'courses', label: 'Courses', icon: 'book' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar' },
  { id: 'assignments', label: 'Assignments', shortLabel: 'Tasks', icon: 'tasks' },
  { id: 'results', label: 'Results', icon: 'chart', mobileHidden: true },
  { id: 'messages', label: 'Messages', icon: 'message' },
  { id: 'planning', label: 'Study plan', icon: 'clock', mobileHidden: true },
  { id: 'settings', label: 'Settings', icon: 'settings', mobileHidden: true, bottom: true },
  { id: 'help', label: 'Help', icon: 'help', mobileHidden: true, bottom: true },
]

// accent refers to the colour family in tokens.css (--color-course-<accent>-bg/text)
export const courses = [
  {
    id: 'afsd',
    name: 'Advanced Full Stack Development',
    teacher: 'Mr Peeters',
    moment: 'Mon 09:00',
    year: 3,
    ects: 6,
    progress: 58,
    accent: 'blue',
    tab: 'current',
  },
  {
    id: 'backend',
    name: 'Back-End Development',
    teacher: 'Ms Vermeulen',
    moment: 'Tue 13:00',
    year: 2,
    ects: 6,
    progress: 71,
    accent: 'green',
    tab: 'current',
  },
  {
    id: 'ixd',
    name: 'Interaction Design',
    teacher: 'Mr Peeters',
    moment: 'Wed 10:30',
    year: 2,
    ects: 5,
    progress: 83,
    accent: 'purple',
    tab: 'current',
  },
  {
    id: 'team',
    name: 'Team Project',
    teacher: 'Ms Jacobs',
    moment: 'Thu 08:30',
    year: 3,
    ects: 8,
    progress: 46,
    accent: 'orange',
    tab: 'current',
  },
  {
    id: 'motion',
    name: 'Motion Design',
    teacher: 'Mr Claes',
    moment: 'finished in 2025',
    year: 2,
    ects: 4,
    progress: 100,
    accent: 'orange',
    tab: 'archived',
  },
  {
    id: 'web1',
    name: 'Web Fundamentals',
    teacher: 'Ms Smets',
    moment: 'finished in 2024',
    year: 1,
    ects: 6,
    progress: 100,
    accent: 'blue',
    tab: 'archived',
  },
  {
    id: 'industry',
    name: 'Industry Project',
    teacher: 'Mr Wouters',
    moment: 'starts in February',
    year: 3,
    ects: 10,
    progress: 0,
    accent: 'green',
    tab: 'upcoming',
  },
  {
    id: 'ai',
    name: 'Applied AI',
    teacher: 'Ms Aerts',
    moment: 'starts in February',
    year: 3,
    ects: 4,
    progress: 0,
    accent: 'purple',
    tab: 'upcoming',
  },
]

export const courseTabs = [
  { id: 'current', label: 'Current' },
  { id: 'archived', label: 'Archived' },
  { id: 'upcoming', label: 'Upcoming' },
]

// type decides the colour and the label (Lecture, Lab, Exam); the label is always shown as text
export const agenda = [
  {
    id: 'a1',
    start: '09:00',
    end: '10:30',
    title: 'Advanced Full Stack Development',
    place: 'B.1.02 · Peeters',
    type: 'Lecture',
  },
  {
    id: 'a2',
    start: '11:00',
    end: '12:30',
    title: 'Interaction Design',
    place: 'Lab 2.07 · Peeters',
    type: 'Lab',
  },
  {
    id: 'a3',
    start: '14:00',
    end: '15:30',
    title: 'Back-End Development',
    place: 'A.2.14 · Vermeulen',
    type: 'Lecture',
  },
  {
    id: 'a4',
    start: '16:00',
    end: '17:00',
    title: 'Team Project · sprint review',
    place: 'Team room 1 · Jacobs',
    type: 'Lecture',
  },
]

export const eventTypeAccent = { Lecture: 'blue', Lab: 'purple', Exam: 'orange', Study: 'teal' }

export const deadlineStatusLabel = { todo: 'To do', done: 'Handed in', late: 'Late' }

// featured: shown on Overview (the four that matter most); the rest is only on Assignments
export const deadlines = [
  {
    id: 'd1',
    title: 'Wireframes Team Project',
    courseId: 'team',
    course: 'Team Project',
    due: 'Mon 26 Oct, 23:59',
    status: 'late',
    featured: true,
  },
  {
    id: 'd2',
    title: 'Live coding exercise 3',
    courseId: 'backend',
    course: 'Back-End',
    due: 'Tue 3 Nov, 17:00',
    status: 'todo',
    featured: true,
  },
  {
    id: 'd3',
    title: 'Lab 5: forms',
    courseId: 'ixd',
    course: 'Interaction',
    due: 'Fri 6 Nov, 23:59',
    status: 'todo',
    featured: true,
  },
  {
    id: 'd4',
    title: 'API documentation (OpenAPI)',
    courseId: 'afsd',
    course: 'Full Stack',
    due: 'Fri 13 Nov, 23:59',
    status: 'todo',
  },
  {
    id: 'd5',
    title: 'Sprint report 2',
    courseId: 'team',
    course: 'Team Project',
    due: 'Thu 19 Nov, 12:00',
    status: 'todo',
  },
  {
    id: 'd6',
    title: 'Figma file + React dashboard',
    courseId: 'ixd',
    course: 'Interaction',
    due: 'Thu 10 Dec, 23:59',
    status: 'todo',
  },
  {
    id: 'd7',
    title: 'Individual reflection',
    courseId: 'afsd',
    course: 'Full Stack',
    due: 'Thu 29 Oct, 12:00',
    status: 'done',
    featured: true,
  },
  {
    id: 'd8',
    title: 'Lab 4: accessibility',
    courseId: 'ixd',
    course: 'Interaction',
    due: 'Fri 23 Oct, 23:59',
    status: 'done',
  },
]

// Average score (%) per course, for the week and for the whole semester
export const scores = [
  {
    id: 'afsd',
    label: 'Full Stack',
    shortLabel: 'AFSD',
    series: 1,
    week: 78,
    semester: 72,
    trend: 6,
  },
  {
    id: 'backend',
    label: 'Back-End',
    shortLabel: 'BE',
    series: 2,
    week: 64,
    semester: 69,
    trend: -2,
  },
  {
    id: 'ixd',
    label: 'Interaction',
    shortLabel: 'IxD',
    series: 3,
    week: 71,
    semester: 75,
    trend: 3,
  },
  { id: 'team', label: 'Team', series: 4, week: 85, semester: 80, trend: 5 },
]

export const scoreTarget = 70

export const rangeOptions = [
  { id: 'week', label: 'Week', caption: 'This week' },
  { id: 'semester', label: 'Semester', caption: 'This semester' },
]

export const messages = [
  {
    id: 'm1',
    initials: 'MV',
    sender: 'Ms Vermeulen',
    role: 'Back-End Development',
    time: '09:41',
    when: 'Today at 09:41',
    read: false,
    subject: 'Feedback on your wireframes is ready',
    body: [
      'Hi Noor,',
      'I looked at your wireframes. The structure is clear and the navigation is well chosen. Two points to work on: the contrast of the grey help text and the space between the cards on the dashboard.',
      'Read my comments in the attached file and hand in the new version before Tuesday 3 November.',
      'Kind regards, Ms Vermeulen',
    ],
    attachment: { name: 'feedback-wireframes.pdf', size: '240 kB' },
  },
  {
    id: 'm2',
    initials: 'DP',
    sender: 'Mr Peeters',
    role: 'Interaction Design',
    time: 'yesterday',
    when: 'Yesterday at 16:12',
    read: false,
    subject: 'Reminder: Interaction Design practice exam',
    body: [
      'Hi Noor,',
      'A short reminder: the practice exam for Interaction Design is ready on the course site. Do it without help, so you see what you can already explain.',
      'Kind regards, Mr Peeters',
    ],
  },
  {
    id: 'm3',
    initials: 'SS',
    sender: 'Student office',
    role: 'Administration',
    time: '28 Oct',
    when: '28 October at 10:05',
    read: false,
    subject: 'January exam schedule published',
    body: [
      'Dear student,',
      'The exam schedule for January is online. Check your personal schedule on the course site and report clashes before 13 November.',
    ],
  },
  {
    id: 'm4',
    initials: 'MJ',
    sender: 'Ms Jacobs',
    role: 'Team Project',
    time: '27 Oct',
    when: '27 October at 14:30',
    read: true,
    subject: 'Minutes of the Team Project sprint planning',
    body: [
      'Hi team,',
      'Attached are the minutes of the sprint planning. If you have an action point, put it on the board before Thursday.',
    ],
    attachment: { name: 'minutes-sprint-2.pdf', size: '96 kB' },
  },
  {
    id: 'm5',
    initials: 'DW',
    sender: 'Mr Wouters',
    role: 'Industry Project',
    time: '24 Oct',
    when: '24 October at 11:20',
    read: true,
    subject: 'Meet the companies of the Industry Project in February',
    body: [
      'Hi everyone,',
      'The Industry Project starts in February. We are organising a day to meet the companies. The date will follow.',
    ],
  },
  {
    id: 'm6',
    initials: 'IT',
    sender: 'Campus IT',
    role: 'IT department',
    time: '22 Oct',
    when: '22 October at 08:00',
    read: true,
    subject: 'Course site maintenance on Saturday 7 November',
    body: [
      'Dear student,',
      'On Saturday 7 November the course site is down for maintenance between 06:00 and 10:00.',
    ],
  },
]

export const exams = [
  {
    id: 'e1',
    date: '2027-01-12',
    day: '12',
    month: 'JAN',
    title: 'Back-End Development',
    meta: '09:00 · A.2.14 · written + live coding',
  },
  {
    id: 'e2',
    date: '2027-01-14',
    day: '14',
    month: 'JAN',
    title: 'Interaction Design',
    meta: '13:30 · B.1.02 · oral',
  },
  {
    id: 'e3',
    date: '2027-01-19',
    day: '19',
    month: 'JAN',
    title: 'Advanced Full Stack Development',
    meta: '09:00 · C.0.03 · project defence',
  },
  {
    id: 'e4',
    date: '2027-01-21',
    day: '21',
    month: 'JAN',
    title: 'Team Project',
    meta: '14:00 · Team room 1 · final presentation',
  },
]

export const goals = [
  { id: 'g1', label: 'Hand in the Full Stack reflection', done: true },
  { id: 'g2', label: 'Finish lab 4', done: true },
  { id: 'g3', label: 'Read Back-End chapter 5', done: true },
  { id: 'g4', label: 'Improve the wireframes', done: false },
  { id: 'g5', label: 'Interaction Design practice exam', done: false },
]

// Figures for the tiles on Overview
export const stats = {
  credits: { earned: 42, total: 60 },
  attendance: { percent: 94, excused: 2 },
}

// Timetable (week 44). day 0 = Monday. The type decides the colour and the label.
export const weekDays = [
  { id: 0, short: 'Mon', label: 'Mon 26', long: 'Monday 26 October' },
  { id: 1, short: 'Tue', label: 'Tue 27', long: 'Tuesday 27 October' },
  { id: 2, short: 'Wed', label: 'Wed 28', long: 'Wednesday 28 October' },
  { id: 3, short: 'Thu', label: 'Thu 29', long: 'Thursday 29 October' },
  { id: 4, short: 'Fri', label: 'Fri 30', long: 'Friday 30 October' },
]
export const TODAY_DAY = 4
export const WEEK_START_HOUR = 8
export const WEEK_END_HOUR = 18

export const weekEvents = [
  {
    id: 'w1',
    day: 0,
    start: '09:00',
    end: '10:30',
    title: 'Advanced Full Stack',
    place: 'B.1.02',
    type: 'Lecture',
  },
  {
    id: 'w2',
    day: 0,
    start: '14:00',
    end: '16:00',
    title: 'Study: weekly goals',
    place: 'Library',
    type: 'Study',
  },
  {
    id: 'w3',
    day: 1,
    start: '13:00',
    end: '14:30',
    title: 'Back-End Development',
    place: 'A.2.14',
    type: 'Lecture',
  },
  {
    id: 'w4',
    day: 1,
    start: '16:00',
    end: '17:00',
    title: 'Team meeting',
    place: 'Team room 1',
    type: 'Study',
  },
  {
    id: 'w5',
    day: 2,
    start: '10:30',
    end: '12:30',
    title: 'Interaction Design',
    place: 'Lab 2.07',
    type: 'Lab',
  },
  {
    id: 'w6',
    day: 2,
    start: '14:00',
    end: '15:30',
    title: 'Back-End study group',
    place: 'Library',
    type: 'Study',
  },
  {
    id: 'w7',
    day: 3,
    start: '08:30',
    end: '10:30',
    title: 'Team Project',
    place: 'Team room 1',
    type: 'Lecture',
  },
  {
    id: 'w8',
    day: 3,
    start: '13:00',
    end: '14:00',
    title: 'IxD practice exam',
    place: 'At home',
    type: 'Study',
  },
  {
    id: 'w9',
    day: 4,
    start: '09:00',
    end: '10:30',
    title: 'Advanced Full Stack',
    place: 'B.1.02',
    type: 'Lecture',
  },
  {
    id: 'w10',
    day: 4,
    start: '11:00',
    end: '12:30',
    title: 'Interaction Design',
    place: 'Lab 2.07',
    type: 'Lab',
  },
  {
    id: 'w11',
    day: 4,
    start: '14:00',
    end: '15:30',
    title: 'Back-End Development',
    place: 'A.2.14',
    type: 'Lecture',
  },
  {
    id: 'w12',
    day: 4,
    start: '16:00',
    end: '17:00',
    title: 'Team sprint review',
    place: 'Team room 1',
    type: 'Lecture',
  },
]

// Study time per day (hours) and the weekly goal
export const studyDays = [
  { id: 'Mon', hours: 3.5 },
  { id: 'Tue', hours: 2 },
  { id: 'Wed', hours: 4 },
  { id: 'Thu', hours: 1.5 },
  { id: 'Fri', hours: 2.5, today: true },
  { id: 'Sat', hours: 0 },
  { id: 'Sun', hours: 0 },
]
export const studyGoalHours = 15

// Pomodoro: seconds per phase
export const pomodoro = { focus: 25 * 60, pause: 5 * 60, sessions: 4 }

// ---------------------------------------------------------------------------------------------
// Extra data for the detail screens (course, assignment, exam). It is kept apart from the lists
// above, so a list stays short and a detail screen still has enough to show.
// ---------------------------------------------------------------------------------------------

export const courseDetails = {
  afsd: {
    description:
      'You build a complete web application: a Vue front end, a GraphQL API with NestJS and a MongoDB database, with sign-in, tests and Docker.',
    room: 'B.1.02',
    contact: 'peeters@school.example',
    topics: ['GraphQL', 'NestJS', 'MongoDB', 'Docker'],
  },
  backend: {
    description:
      'You learn to design and build an API: routes, validation, databases and documentation. There is a live coding exercise every week.',
    room: 'A.2.14',
    contact: 'vermeulen@school.example',
    topics: ['REST', 'Validation', 'SQL', 'OpenAPI'],
  },
  ixd: {
    description:
      'You design an interface in Figma and build it in React: design system, accessibility, animation and modern CSS.',
    room: 'Lab 2.07',
    contact: 'peeters@school.example',
    topics: ['Design systems', 'Accessibility', 'Animation', 'React'],
  },
  team: {
    description:
      'You work for a real client in a team of five, in sprints of two weeks, with a review at the end of each sprint.',
    room: 'Team room 1',
    contact: 'jacobs@school.example',
    topics: ['Scrum', 'Teamwork', 'Delivery'],
  },
  motion: {
    description:
      'This course is finished. You made moving images and a short motion reel for your own brand.',
    room: 'Studio 1',
    contact: 'claes@school.example',
    topics: ['Animation', 'Timing', 'Storyboard'],
  },
  web1: {
    description:
      'This course is finished. You learned HTML, CSS and JavaScript from scratch and built a first website.',
    room: 'A.1.05',
    contact: 'smets@school.example',
    topics: ['HTML', 'CSS', 'JavaScript'],
  },
  industry: {
    description:
      'This course starts in February. You work on a real project for a company for one semester, with a mentor from that company.',
    room: 'not known yet',
    contact: 'wouters@school.example',
    topics: ['Company project', 'Mentor', 'Reporting'],
  },
  ai: {
    description:
      'This course starts in February. You apply machine learning to your own dataset and learn its limits and risks.',
    room: 'not known yet',
    contact: 'aerts@school.example',
    topics: ['Machine learning', 'Datasets', 'Ethics'],
  },
}

export const deadlineDetails = {
  d1: {
    description:
      'Hand in the wireframes of your dashboard as one PDF. Every page has a title, the navigation and a short explanation of your choices.',
    effort: 6,
    steps: [
      'Sketch the six most important screens',
      'Work out the navigation',
      'Write one sentence of explanation for each screen',
      'Export everything as a PDF',
    ],
  },
  d2: {
    description:
      'A two hour exercise during the lesson. Bring your laptop and make sure your development tools work.',
    effort: 2,
    steps: [
      'Install the development tools',
      'Practise with the sample exercise',
      'Read the exercise in advance',
    ],
  },
  d3: {
    description:
      'Make the form from the lab: labels, validation, and error messages that clearly say what is wrong and how to fix it.',
    effort: 4,
    steps: [
      'Build the form with real labels',
      'Add validation',
      'Test with only the keyboard',
      'Hand it in on the course site',
    ],
  },
  d4: {
    description:
      'Describe your API in OpenAPI: routes, parameters, responses and one example per route.',
    effort: 5,
    steps: ['List all routes', 'Describe the parameters', 'Add examples', 'Validate the file'],
  },
  d5: {
    description:
      'Write the report of sprint 2 with your team: what worked, what did not, and what you will do differently.',
    effort: 3,
    steps: [
      'Collect the points of the team',
      'Write the first version',
      'Ask a teammate to read it',
    ],
  },
  d6: {
    description:
      'The design in Figma and the dashboard in React. Hand in the Figma file as .fig and the code as a zip without node_modules.',
    effort: 30,
    steps: [
      'Make the design with tokens and components',
      'Build the dashboard in React',
      'Check contrast and keyboard',
      'Write the README',
      'Hand it in on the course site',
    ],
  },
  d7: {
    description:
      'A short reflection on how you approached the project: what worked, what you learned and what you will do differently next time.',
    effort: 2,
    steps: ['Write the reflection', 'Hand it in'],
  },
  d8: {
    description: 'The lab about accessibility: keyboard, contrast and a screen reader.',
    effort: 3,
    steps: ['Do the lab', 'Hand it in'],
  },
}

export const examDetails = {
  e1: {
    prep: ['Read chapters 1 to 5', 'Do two practice exams', 'Practise live coding with a timer'],
    note: 'Bring your student card. A laptop is not allowed.',
  },
  e2: {
    prep: [
      'Explain the two CSS features out loud',
      'Be able to show Figma and code side by side',
      'Go through the course questions',
    ],
    note: 'You show your own work and answer questions. AI is not allowed during the oral exam.',
  },
  e3: {
    prep: [
      'Run the demo on a fresh database',
      'Know why you show each flow',
      'Prepare questions about your code',
    ],
    note: 'You defend your project in twenty minutes. Make sure everything runs locally.',
  },
  e4: {
    prep: [
      'Agree on the presentation with the team',
      'Rehearse the demo',
      'Finish the last sprint',
    ],
    note: 'Every team member presents a part. Agree on the order in advance.',
  },
}

// Who you can send a message to (teachers of your current courses and the student office)
export const recipients = [
  {
    id: 'peeters',
    name: 'Mr Peeters',
    role: 'Interaction Design and Advanced Full Stack Development',
  },
  { id: 'vermeulen', name: 'Ms Vermeulen', role: 'Back-End Development' },
  { id: 'jacobs', name: 'Ms Jacobs', role: 'Team Project' },
  { id: 'office', name: 'Student office', role: 'Administration' },
]

export const eventTypes = ['Lecture', 'Lab', 'Exam', 'Study']
