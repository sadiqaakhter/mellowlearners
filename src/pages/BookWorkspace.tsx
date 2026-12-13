import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Code2,
  Cuboid,
  Database,
  ExternalLink,
  Hammer,
  Lightbulb,
  MonitorPlay,
  NotebookPen,
  Play,
  Rocket,
  Sparkles,
  Trophy,
  Video,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { books, characters } from '../data/melluna';
import MellunaAI from '../components/MellunaAI';
import SafeImage from '../components/SafeImage';
import MoonwalkerEmbed from '../components/MoonwalkerEmbed';

type StageId = 'story' | 'wonder' | 'challenge' | 'tutorial' | 'tasks' | 'reflection';

type Stage = {
  id: StageId;
  label: string;
  shortLabel: string;
  helper: string;
  objective: string;
  icon: typeof BookOpen;
  pages: string[];
  prompts: string[];
  activityTitle: string;
  activityFields: string[];
  quiz: {
    question: string;
    options: string[];
    answer: string;
    feedback: string;
  };
};

type PathwayId = 'ai' | 'code' | 'scratch' | 'data' | 'design' | 'build' | 'media' | 'mobile' | 'research';

type Pathway = {
  id: PathwayId;
  title: string;
  label: string;
  tool: string;
  bestFor: string;
  icon: typeof Brain;
  color: string;
  url: string;
  why: string;
  steps: string[];
  evidence: string;
};

type TutorialGuide = {
  bigIdea: string;
  materials: string[];
  teachFirst: string[];
  guidedSteps: string[];
  sampleSolution: string;
  commonFixes: string[];
  evidence: string;
};

type Flight = { speed: number; success: boolean };

type MissionDraft = {
  lastFlight?: Flight;
  stageAnswers: Record<string, string>;
  quizAnswers: Record<string, string>;
  activePath: PathwayId;
  checkedSteps: Record<string, boolean>;
  evidenceLink: string;
  reflection: string;
  completed: boolean;
};

const defaultDraft: MissionDraft = {
  stageAnswers: {},
  quizAnswers: {},
  activePath: 'build',
  checkedSteps: {},
  evidenceLink: '',
  reflection: '',
  completed: false,
};

const bookPages = Array.from({ length: 16 }, (_, index) => `assets/book1/page-${String(index + 1).padStart(2, '0')}.jpg`);

const stages: Stage[] = [
  {
    id: 'story',
    label: 'Story',
    shortLabel: 'Read',
    helper: 'Meet Giffy and discover why landing on the Moon is not as easy as buying a rocket ticket.',
    objective: 'Understand the story problem: the Moon has no air, so parachutes will not work.',
    icon: BookOpen,
    pages: ['assets/book1/page-02.jpg', 'assets/book1/page-03.jpg', 'assets/book1/page-04.jpg', 'assets/book1/page-05.jpg', 'assets/book1/page-06.jpg'],
    prompts: ['What problem does Giffy notice?', 'Why is the Moon different from Earth?', 'What does Melluna help Giffy understand?'],
    activityTitle: 'Story checkpoint',
    activityFields: ['Giffy wants to go to the Moon, but the real problem is...', 'One thing I noticed about safe landing is...'],
    quiz: {
      question: 'Why can’t a Moon lander use a parachute the same way it can on Earth?',
      options: ['The Moon has no air', 'The Moon has too many clouds', 'Parachutes are too colorful'],
      answer: 'The Moon has no air',
      feedback: 'Correct. Parachutes need air resistance. On the Moon, landers need engines, careful speed control, and stable design.',
    },
  },
  {
    id: 'wonder',
    label: 'Think & Wonder',
    shortLabel: 'Wonder',
    helper: 'Collect questions before choosing a solution.',
    objective: 'Ask useful science and engineering questions before building.',
    icon: Lightbulb,
    pages: ['assets/book1/page-07.jpg'],
    prompts: ['What do you already know about rockets?', 'What do you need to find out?', 'What would you test first?'],
    activityTitle: 'Question board',
    activityFields: ['My strongest question is...', 'I think the first test should be...'],
    quiz: {
      question: 'Which question is most useful for an engineer?',
      options: ['What color should the lander be?', 'What makes the lander tip over?', 'Can Giffy pack snacks?'],
      answer: 'What makes the lander tip over?',
      feedback: 'Yes. Engineers ask questions that help them test, measure, and improve a design.',
    },
  },
  {
    id: 'challenge',
    label: 'Challenge',
    shortLabel: 'Data',
    helper: 'Study real landing examples and decide how a new lander can survive.',
    objective: 'Use mission data to predict safe landing, crash risk, and design needs.',
    icon: Brain,
    pages: ['assets/book1/page-08.jpg'],
    prompts: ['Which landers landed safely?', 'What speed is safe?', 'What pattern do you notice in the table?'],
    activityTitle: 'Flight controller decision',
    activityFields: ['A lander approaching at 3.5 m/s will probably...', 'My evidence from the table is...'],
    quiz: {
      question: 'The booklet says the safe zone is about:',
      options: ['2 m/s or less', '20 m/s or less', '58 m/s or less'],
      answer: '2 m/s or less',
      feedback: 'Exactly. A safe landing needs a low speed near the surface.',
    },
  },
  {
    id: 'tutorial',
    label: 'Design Thinking',
    shortLabel: 'Plan',
    helper: 'Move through empathy, problem definition, ideas, prototype, test, and self-check.',
    objective: 'Turn a story problem into a clear design process.',
    icon: ClipboardCheck,
    pages: ['assets/book1/page-09.jpg', 'assets/book1/page-10.jpg', 'assets/book1/page-11.jpg', 'assets/book1/page-12.jpg'],
    prompts: ['Who needs help?', 'What is the real problem?', 'Which idea is strongest and why?'],
    activityTitle: 'Problem statement builder',
    activityFields: ['The user who needs help is...', 'They need a way to...', 'The main constraint is...'],
    quiz: {
      question: 'Which design-thinking step comes before building a prototype?',
      options: ['Ideate possible solutions', 'Celebrate only', 'Ignore constraints'],
      answer: 'Ideate possible solutions',
      feedback: 'Right. Strong makers think of several ideas before choosing one to build.',
    },
  },
  {
    id: 'tasks',
    label: 'Mission Tasks',
    shortLabel: 'Make',
    helper: 'Choose one pathway or combine more than one.',
    objective: 'Create evidence: a model, code, AI training result, design, or experiment data.',
    icon: Hammer,
    pages: ['assets/book1/page-13.jpg', 'assets/book1/page-14.jpg', 'assets/book1/page-15.jpg'],
    prompts: ['Which pathway will you choose?', 'What tool or material will you use?', 'How will you know if your idea worked?'],
    activityTitle: 'Mission build plan',
    activityFields: ['I chose this pathway because...', 'My evidence will be...'],
    quiz: {
      question: 'What should you change after a failed test?',
      options: ['One variable at a time', 'Everything at once', 'Nothing at all'],
      answer: 'One variable at a time',
      feedback: 'Yes. Changing one variable helps you understand what caused the improvement.',
    },
  },
  {
    id: 'reflection',
    label: 'Reflection',
    shortLabel: 'Debrief',
    helper: 'Finish the mission with evidence, learning, and next-step ideas.',
    objective: 'Explain what worked, what failed, and what you would improve.',
    icon: NotebookPen,
    pages: ['assets/book1/page-16.jpg'],
    prompts: ['What did you build or test?', 'What worked best?', 'What would you improve next?'],
    activityTitle: 'Mission report',
    activityFields: ['The most important thing I learned was...', 'Next time, I would improve...'],
    quiz: {
      question: 'What is the best evidence that a lander design improved?',
      options: ['Test results and observations', 'A lucky guess', 'The first sketch only'],
      answer: 'Test results and observations',
      feedback: 'Correct. STEM decisions become stronger when they use evidence.',
    },
  },
];

const stageGuides: Partial<Record<StageId, TutorialGuide>> = {
  challenge: {
    bigIdea: 'Students are acting like flight controllers. They do not need to memorize the table; they need to use it to make a decision with evidence.',
    materials: ['Book page 6 challenge table', 'Notebook or digital journal', 'Optional calculator'],
    teachFirst: [
      'A safe landing depends on speed near the surface.',
      'In this mission, the safe zone is 2 m/s or less.',
      'A prediction is stronger when it points to a number or pattern from the data.',
    ],
    guidedSteps: [
      'Circle every safe landing in the table.',
      'Find the fastest safe landing and compare it with the crashed landing.',
      'Write the rule in plain language: if landing speed is more than 2 m/s, the lander is unsafe.',
      'Apply the rule to the new lander approaching at 3.5 m/s.',
      'Explain what the lander should do next: fire thrusters, slow down, or redesign.',
    ],
    sampleSolution:
      'A lander approaching at 3.5 m/s will probably crash unless it slows down, because the safe zone is 2 m/s or less and 3.5 m/s is above the safe limit.',
    commonFixes: ['If students guess, ask them to point to the number that proves it.', 'If they say safe, ask them to compare 3.5 with 2.', 'If they focus only on names of missions, bring them back to speed.'],
    evidence: 'A one-sentence prediction plus the number from the table that supports it.',
  },
  tutorial: {
    bigIdea: 'Design thinking gives children a calm structure before they build. It prevents random making and turns the story problem into an engineering plan.',
    materials: ['Notebook or digital journal', 'Pencil', 'Book pages 7-10'],
    teachFirst: [
      'Empathize means asking who or what must stay safe.',
      'Define means writing the real problem in one sentence.',
      'Ideate means making several possible solutions before choosing one.',
    ],
    guidedSteps: [
      'List the user: astronaut, lander, camera, or sample container.',
      'List constraints: no air, rough surface, too much speed, tipping risk.',
      'Write a problem statement using: User needs a way to do what because of constraint.',
      'Sketch three ideas before choosing one.',
      'Choose one idea and explain why it is testable.',
    ],
    sampleSolution:
      'Astronauts need a way to land gently and stay upright on the Moon because there is no air for parachutes and the ground can be uneven.',
    commonFixes: ['If the problem statement is too broad, add the Moon constraint.', 'If the idea cannot be tested, simplify it.', 'If students only decorate, ask what problem the design solves.'],
    evidence: 'A problem statement, three mini ideas, and one chosen design reason.',
  },
};

const pathways: Pathway[] = [
  {
    id: 'build',
    title: 'Cushion the Crash',
    label: 'Build Path',
    tool: 'Paper cup lander',
    bestFor: 'Hands-on engineering',
    icon: Hammer,
    color: 'text-brand-orange',
    url: 'https://www.nasa.gov/learning-resources/join-artemis',
    why: 'Best first path for classrooms because it uses simple materials and produces visible test evidence.',
    steps: ['Build a cup lander with legs and padding', 'Drop from 30 cm, 60 cm, then 1 m', 'Record upright, tipped, damage, and one design change'],
    evidence: 'Photo of lander plus a small test table',
  },
  {
    id: 'code',
    title: 'Micro:bit Speed Alert',
    label: 'Code Path',
    tool: 'MakeCode + micro:bit',
    bestFor: 'Sensors and physical computing',
    icon: Code2,
    color: 'text-brand-green',
    url: 'https://makecode.microbit.org/',
    why: 'MakeCode is a block-based route into real hardware. It can later progress to Python.',
    steps: ['Create a MakeCode project', 'Use gesture free fall or acceleration strength', 'Show an alert when the lander is falling too fast'],
    evidence: 'Screenshot of blocks, .hex file, or short test video',
  },
  {
    id: 'scratch',
    title: 'Landing Simulator',
    label: 'Scratch Path',
    tool: 'Scratch',
    bestFor: 'Variables, decisions, and visual coding',
    icon: MonitorPlay,
    color: 'text-orange-500',
    url: 'https://scratch.mit.edu/projects/editor/?tutorial=getStarted',
    why: 'Scratch turns the landing problem into a visible simulation where learners can test speed, fuel, and thruster choices.',
    steps: ['Create a Moon backdrop, lander sprite, and Giffy helper sprite', 'Add speed, altitude, and fuel variables', 'Use an if/else rule to show SAFE at 2 m/s or less and CRASH above that'],
    evidence: 'Shared Scratch link or screenshot of the code and final landing screen',
  },
  {
    id: 'ai',
    title: 'Gesture Control AI',
    label: 'AI Path',
    tool: 'Teachable Machine',
    bestFor: 'Beginner machine learning',
    icon: Brain,
    color: 'text-brand-purple',
    url: 'https://teachablemachine.withgoogle.com/',
    why: 'Students train a simple model and immediately see how examples affect accuracy.',
    steps: ['Create an image project', 'Train STOP, SAFE, and FORWARD gesture classes', 'Test with different backgrounds and lighting'],
    evidence: 'Screenshot or share link of trained model',
  },
  {
    id: 'design',
    title: '3D Lunar Lander',
    label: 'Design Path',
    tool: 'Tinkercad',
    bestFor: '3D design and circuits',
    icon: Cuboid,
    color: 'text-brand-blue',
    url: 'https://www.tinkercad.com/',
    why: 'Tinkercad is beginner-friendly for 3D CAD and can extend into circuits and microcontrollers.',
    steps: ['Create a short, wide body', 'Add four outward legs and wide footpads', 'Check if the base is wider than half the body height'],
    evidence: 'Screenshot or public share link of the lander',
  },
  {
    id: 'data',
    title: 'Landing Data Detective',
    label: 'Data Path',
    tool: 'Spreadsheet or Code.org',
    bestFor: 'Prediction and evidence',
    icon: Database,
    color: 'text-emerald-600',
    url: 'https://code.org/ai',
    why: 'Students connect AI literacy with data patterns, prediction, and decision-making.',
    steps: ['Sort mission speeds into safe and crash groups', 'Predict the 3.5 m/s lander result', 'Explain the rule your model used'],
    evidence: 'Small table, chart, or prediction rule',
  },
  {
    id: 'media',
    title: 'Mission Timeline',
    label: 'Media Path',
    tool: 'Canva Education',
    bestFor: 'Visual communication',
    icon: Video,
    color: 'text-pink-500',
    url: 'https://www.canva.com/education/',
    why: 'Students communicate science through posters, videos, infographics, and presentations.',
    steps: ["Research Apollo, Chandrayaan, Chang'e, and Artemis", 'Create a timeline or explainer poster', 'Add one landing fact and one design lesson for each'],
    evidence: 'Poster, video, or presentation link',
  },
  {
    id: 'mobile',
    title: 'Tilt-to-Land Game',
    label: 'Mobile Coding Path',
    tool: 'OctoStudio',
    bestFor: 'Phone/tablet creative coding',
    icon: MonitorPlay,
    color: 'text-cyan-600',
    url: 'https://octostudio.org/',
    why: 'Useful when students have mobile devices but no laptops. Learners can code with tilt, shake, sound, and photos.',
    steps: ['Create a Moon background and lander sprite', 'Use tilt or shake to move the lander', 'Record a GIF or video of a safe landing'],
    evidence: 'Short game video or exported project',
  },
  {
    id: 'research',
    title: 'NASA Mission Explorer',
    label: 'Research Path',
    tool: 'NASA Eyes',
    bestFor: 'Authentic space context',
    icon: Rocket,
    color: 'text-slate-700',
    url: 'https://science.nasa.gov/eyes/',
    why: 'NASA Eyes lets learners explore real NASA data and missions in an interactive browser experience.',
    steps: ['Open NASA Eyes', 'Explore the Moon or a NASA mission', 'Record one real fact that helps your lander design'],
    evidence: 'One mission fact plus a screenshot or note',
  },
];

const tutorialGuides: Record<PathwayId, TutorialGuide> = {
  build: {
    bigIdea: 'Students learn stability and impact absorption by testing a physical lander. This is the easiest path to make STEM visible.',
    materials: ['Paper cup or small box', 'Straws', 'Tape', 'Cotton/tissue/sponge', 'Small coin or marble astronaut', 'Ruler or measuring tape'],
    teachFirst: ['A wider base makes tipping less likely.', 'Soft materials absorb some impact energy.', 'Changing one variable at a time makes the test fair.'],
    guidedSteps: [
      'Put the astronaut inside the cup or pod.',
      'Tape four legs around the pod, angled outward.',
      'Add wide footpads at the bottom of each leg.',
      'Add soft padding under or inside the pod.',
      'Drop from 30 cm, then 60 cm, then 1 m.',
      'After each drop, record: upright, tipped, damaged, and change made.',
      'Improve one thing and test again.',
    ],
    sampleSolution: 'A safer lander usually has four wide legs, large footpads, a low body, and padding around the astronaut. If it tips, widen the legs before adding decoration.',
    commonFixes: ['Legs too narrow: tilt them outward.', 'Astronaut falls out: add a soft inner ring.', 'Lander bounces sideways: add wider footpads or lower the body.'],
    evidence: 'Photo of the model plus a three-row drop-test table.',
  },
  code: {
    bigIdea: 'Students use the micro:bit accelerometer as a simple sensor system, like a tiny warning device for a lander.',
    materials: ['BBC micro:bit', 'USB cable', 'Computer or tablet', 'MakeCode editor'],
    teachFirst: ['A sensor detects motion.', 'An algorithm is a rule the device follows.', 'A threshold decides when a warning should appear.'],
    guidedSteps: [
      'Open MakeCode and create a new micro:bit project.',
      'Beginner version: add a forever loop and check if gesture free fall is true.',
      'If free fall is true, show a warning icon. Otherwise, show a check icon.',
      'Advanced version: use acceleration strength and set a threshold around 200-300 mg.',
      'Download to the micro:bit and test with gentle movement and quick movement.',
      'Adjust the threshold if the warning appears too often or too late.',
    ],
    sampleSolution: 'A working beginner solution shows a warning during fast fall or shake, and a check when the micro:bit is still or moving gently.',
    commonFixes: ['False alarms: raise the threshold.', 'No warning: lower the threshold.', 'Device not updating: check that the forever loop surrounds the rule.'],
    evidence: 'Screenshot of blocks, short test video, or downloaded .hex file.',
  },
  scratch: {
    bigIdea: 'Students turn the landing problem into a simulation. This is excellent for learners who are new to code because they can see the cause and effect.',
    materials: ['Scratch editor', 'Moon backdrop', 'Lander sprite', 'Keyboard controls'],
    teachFirst: ['Variables store changing numbers.', 'Conditions make decisions.', 'A simulation is a safe model of a real-world problem.'],
    guidedSteps: [
      'Create variables called speed, altitude, and fuel.',
      'Set altitude high and speed low at the start.',
      'Make the lander fall by decreasing altitude and increasing speed.',
      'Use the up arrow or space key as thrusters to reduce speed and use fuel.',
      'At touchdown, check the speed.',
      'If speed is 2 or less, show SAFE. If speed is more than 2, show CRASH.',
    ],
    sampleSolution: 'A simple Scratch solution lets the player press a thruster key to slow the lander before touchdown. Safe landing happens only when final speed is 2 m/s or less.',
    commonFixes: ['Lander falls too fast: lower speed increase.', 'Game never ends: add an altitude <= 0 condition.', 'Fuel never changes: reduce fuel only when thrusters fire.'],
    evidence: 'Shared Scratch project link or screenshots of variables and final result.',
  },
  ai: {
    bigIdea: 'Students train a small image model and experience why AI needs clear examples, testing, and improvement.',
    materials: ['Computer with webcam', 'Teachable Machine', 'Good lighting'],
    teachFirst: ['AI learns from examples.', 'More varied examples can improve recognition.', 'Testing shows whether the model is reliable.'],
    guidedSteps: [
      'Open Teachable Machine and create an image project.',
      'Create three classes: STOP, SAFE, and FORWARD.',
      'Record 20-30 images for each hand signal.',
      'Train the model and test each signal.',
      'If it guesses wrong, add more examples with different angles or backgrounds.',
      'Explain when an AI helper should not be trusted yet.',
    ],
    sampleSolution: 'A good model recognizes the three signals most of the time under the same lighting, but students should retrain if it confuses hands or backgrounds.',
    commonFixes: ['Confused classes: add more varied images.', 'Poor lighting: face the light source.', 'Background mistakes: record examples in a cleaner space.'],
    evidence: 'Screenshot or share link of the trained model and one testing note.',
  },
  design: {
    bigIdea: 'Students use 3D design to reason about structure before building a physical object.',
    materials: ['Tinkercad account', 'Computer or tablet', 'Book lander examples'],
    teachFirst: ['A low center of gravity helps stability.', 'Evenly spaced legs prevent tipping.', 'Wide footpads spread the force.'],
    guidedSteps: [
      'Create a short, wide cylinder or capsule for the body.',
      'Add four legs tilted outward.',
      'Add flat footpads at the end of each leg.',
      'Add thrusters under the body and a small window or hatch.',
      'Use align and duplicate tools to space parts evenly.',
      'Check that the base width is wider than half the body height.',
    ],
    sampleSolution: 'A stable 3D lander has a wide stance, equal leg spacing, and a short body. It should look balanced even before decoration.',
    commonFixes: ['Too tall: shorten the body.', 'Uneven legs: duplicate and rotate consistently.', 'Tiny feet: flatten cylinders into wider pads.'],
    evidence: 'Screenshot or public Tinkercad share link.',
  },
  data: {
    bigIdea: 'Students use a small dataset to create a rule and make a justified prediction.',
    materials: ['Book landing data table', 'Spreadsheet, notebook, or Code.org AI activity', 'Calculator optional'],
    teachFirst: ['Data can reveal a pattern.', 'A model is only as useful as its evidence.', 'Prediction should include the rule used.'],
    guidedSteps: [
      'Copy mission names, years, speeds, and results into a table.',
      'Mark speeds 2 m/s or less as safe.',
      'Mark speeds above 2 m/s as unsafe unless the lander slows down.',
      'Predict the 3.5 m/s lander outcome.',
      'Write the rule in one sentence.',
      'Optional: turn the table into a small bar chart.',
    ],
    sampleSolution: 'The rule is: landing speed must be 2 m/s or less. Since 3.5 m/s is higher than 2, the lander is not safe unless it fires thrusters and slows down.',
    commonFixes: ['Mixed units: keep all speeds in m/s.', 'Missing evidence: include the safe-zone number.', 'Overcomplicated chart: use a simple safe/unsafe label first.'],
    evidence: 'A table, chart, or one-sentence prediction rule.',
  },
  media: {
    bigIdea: 'Students communicate science clearly by turning research into a visual timeline or explainer.',
    materials: ['Canva Education or slides', 'Mission facts', 'Images or icons with permission'],
    teachFirst: ['A good explainer has fewer words and stronger visuals.', 'Every mission fact should connect to the design lesson.', 'Communication is part of STEM work.'],
    guidedSteps: [
      'Choose Apollo, Chandrayaan, Chang’e, and Artemis.',
      'Find one landing fact for each mission.',
      'Add one design lesson for each: speed, stability, fuel, or landing site.',
      'Create a four-part timeline or poster.',
      'End with one sentence: What should Giffy learn from real missions?',
    ],
    sampleSolution: 'A strong poster shows that different missions solved landing in different ways, but all needed careful speed control and engineering evidence.',
    commonFixes: ['Too much text: turn paragraphs into labels.', 'Missing lesson: add what the mission teaches.', 'Hard to read: use large headings and contrast.'],
    evidence: 'Poster, video, or presentation link.',
  },
  mobile: {
    bigIdea: 'Students can create a small interactive landing game on a phone or tablet, useful for low-device classrooms.',
    materials: ['OctoStudio app', 'Phone or tablet', 'Moon background', 'Lander sprite'],
    teachFirst: ['Mobile sensors can become creative controls.', 'Tilt and shake can represent movement.', 'A game can model a STEM idea.'],
    guidedSteps: [
      'Create a Moon background.',
      'Add or draw a lander sprite.',
      'Use tilt to move the lander left and right.',
      'Use a tap or shake action for thrusters.',
      'Create a safe landing zone.',
      'Record a short video of the game working.',
    ],
    sampleSolution: 'A simple mobile game lets the player tilt to guide the lander and tap for thrusters, then shows a success message when it lands gently.',
    commonFixes: ['Controls too sensitive: reduce movement amount.', 'Sprite leaves the screen: add boundary rules.', 'No clear win: add a landing zone.'],
    evidence: 'Short game video or exported project.',
  },
  research: {
    bigIdea: 'Students connect the story to real missions so the activity feels authentic, not imaginary only.',
    materials: ['NASA Eyes or NASA learning resources', 'Notebook or digital journal'],
    teachFirst: ['Real missions use data, testing, and careful design.', 'Research should answer the mission question.', 'One strong fact is better than many copied facts.'],
    guidedSteps: [
      'Open NASA Eyes or a NASA learning resource.',
      'Choose the Moon, Artemis, or a lander-related mission.',
      'Find one fact about landing, speed, surface, or engineering.',
      'Write how that fact helps Giffy’s lander.',
      'Add the fact to your mission report.',
    ],
    sampleSolution: 'If a real mission needs careful speed control near the surface, then Giffy’s lander should include a way to slow down before touchdown.',
    commonFixes: ['Copied paragraph: rewrite one fact in your own words.', 'Fact not connected: explain how it helps the design.', 'Too broad: focus on landing.'],
    evidence: 'One mission fact plus a screenshot or note.',
  },
};

const stageIndex: Record<StageId, number> = stages.reduce((acc, stage, index) => {
  acc[stage.id] = index;
  return acc;
}, {} as Record<StageId, number>);

function loadDraft(): MissionDraft {
  try {
    const stored = window.localStorage.getItem('mellow-giffy-mission-draft');
    return stored ? { ...defaultDraft, ...JSON.parse(stored) } : defaultDraft;
  } catch {
    return defaultDraft;
  }
}

export default function BookWorkspace() {
  const { bookId = 'b1', stage = 'story' } = useParams<{ bookId: string; stage: StageId }>();
  const book = books.find((item) => item.id === bookId) || books[0];
  const character = characters.find((item) => item.id === book.characterId);
  const activeStage = stages.find((item) => item.id === stage) || stages[0];
  const [pageIndex, setPageIndex] = useState(0);
  const [bookSpreadIndex, setBookSpreadIndex] = useState(0);
  const [draft, setDraft] = useState<MissionDraft>(() => loadDraft());

  useEffect(() => {
    setPageIndex(0);
  }, [activeStage.id]);

  useEffect(() => {
    window.localStorage.setItem('mellow-giffy-mission-draft', JSON.stringify(draft));
  }, [draft]);

  const recordFlight = useCallback((speed: number, success: boolean) => {
    setDraft((current) => ({ ...current, lastFlight: { speed, success } }));
  }, []);
  const showMoonwalker = book.id === 'b1' && activeStage.id === 'challenge';

  const activePage = activeStage.pages[Math.min(pageIndex, activeStage.pages.length - 1)];
  const currentStageNumber = stageIndex[activeStage.id] + 1;
  const nextStage = stages[currentStageNumber] || stages[0];
  const previousStage = stages[currentStageNumber - 2] || stages[stages.length - 1];
  const activePath = pathways.find((pathway) => pathway.id === draft.activePath) || pathways[0];
  const ActivePathIcon = activePath.icon;
  const activeTutorial = tutorialGuides[activePath.id];
  const activeStageGuide = stageGuides[activeStage.id];
  const spreadStart = bookSpreadIndex * 2;
  const visibleBookPages = bookPages.slice(spreadStart, spreadStart + 2);
  const maxSpreadIndex = Math.ceil(bookPages.length / 2) - 1;

  const completedStages = useMemo(() => stages.slice(0, currentStageNumber - 1), [currentStageNumber]);
  const quizCorrect = draft.quizAnswers[activeStage.id] === activeStage.quiz.answer;
  const checkedCount = activePath.steps.filter((step) => draft.checkedSteps[`${activePath.id}-${step}`]).length;
  const progressPercent = Math.round(
    ((Object.values(draft.quizAnswers).filter(Boolean).length + Object.values(draft.stageAnswers).filter(Boolean).length + checkedCount + (draft.reflection ? 1 : 0)) /
      (stages.length + 10)) *
      100,
  );

  const updateStageAnswer = (key: string, value: string) => {
    setDraft((current) => ({ ...current, stageAnswers: { ...current.stageAnswers, [key]: value } }));
  };

  const goToPage = (direction: 'previous' | 'next') => {
    setPageIndex((current) => {
      if (direction === 'previous') return Math.max(0, current - 1);
      return Math.min(activeStage.pages.length - 1, current + 1);
    });
  };

  const goToSpread = (direction: 'previous' | 'next') => {
    setBookSpreadIndex((current) => {
      if (direction === 'previous') return Math.max(0, current - 1);
      return Math.min(maxSpreadIndex, current + 1);
    });
  };

  return (
    <div className="min-h-screen bg-[#f7fbff] pb-16">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/lms/learner" className="rounded-full p-3 text-slate-500 hover:bg-slate-100" aria-label="Back to learner dashboard">
              <ArrowLeft size={20} />
            </Link>
            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-widest text-brand-green">Interactive Book 1</p>
              <h1 className="truncate text-lg font-black tracking-tight text-slate-950 sm:text-2xl">{book.title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden rounded-full bg-slate-100 px-4 py-3 text-xs font-black uppercase tracking-widest text-slate-600 sm:block">
              {Math.min(progressPercent, 100)}% mission draft
            </div>
            <Link to={`/lms/book/${book.id}/guides/${previousStage.id}`} className="rounded-full border border-slate-200 px-4 py-3 text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50">
              Prev
            </Link>
            <Link to={`/lms/book/${book.id}/guides/${nextStage.id}`} className="rounded-full bg-slate-950 px-4 py-3 text-xs font-black uppercase tracking-widest text-white hover:bg-slate-800">
              Next Stage
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
            <div className="grid gap-0 xl:grid-cols-[1.05fr_0.95fr]">
              <div className="bg-slate-950 p-4">
                <div className="relative overflow-hidden rounded-[20px] bg-slate-900">
                  <div className="aspect-video">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,#38bdf8_0%,transparent_28%),radial-gradient(circle_at_80%_80%,#84cc16_0%,transparent_25%)] opacity-30" />
                    <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-white">
                      <div>
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                          <Play size={26} fill="currentColor" />
                        </div>
                        <h2 className="text-2xl font-black sm:text-3xl">Book 1 workbook & guides</h2>
                        <p className="mx-auto mt-2 max-w-sm text-sm font-medium text-white/70">
                          Browse the full booklet and step-by-step project ideas. For the five-step online mission, return to the playground.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-7">
                <div className="mb-5 flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-blue text-white">
                    <Rocket size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">{character?.name} mission control</p>
                    <h2 className="text-2xl font-black text-slate-950">{activeStage.label}</h2>
                  </div>
                </div>
                <p className="mb-5 text-sm font-semibold leading-relaxed text-slate-600">{activeStage.helper}</p>
                <div className="mb-5 rounded-2xl border border-brand-blue/15 bg-brand-blue/5 p-4">
                  <p className="mb-1 text-xs font-black uppercase tracking-widest text-brand-blue">Mission objective</p>
                  <p className="text-sm font-bold leading-relaxed text-slate-800">{activeStage.objective}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {stages.map((item, index) => {
                    const Icon = item.icon;
                    const isActive = item.id === activeStage.id;
                    const isComplete = completedStages.some((done) => done.id === item.id);
                    return (
                      <Link
                        key={item.id}
                        to={`/lms/book/${book.id}/guides/${item.id}`}
                        className={`min-h-20 rounded-2xl border p-3 transition-all ${
                          isActive
                            ? 'border-brand-blue bg-brand-blue text-white shadow-lg shadow-brand-blue/20'
                            : isComplete
                              ? 'border-brand-green/25 bg-brand-green/5 text-slate-800 hover:bg-white'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-green hover:bg-white'
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <Icon size={20} />
                          <span className="text-[10px] font-black opacity-70">0{index + 1}</span>
                        </div>
                        <p className="text-sm font-black">{item.shortLabel}</p>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <aside className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/70">
            <SafeImage src={book.coverImage} alt={book.title} className="mb-5 aspect-[4/5] w-full rounded-[20px] object-cover" />
            <h2 className="mb-2 text-2xl font-black text-slate-950">{book.title}</h2>
            <p className="mb-5 text-sm font-semibold leading-relaxed text-slate-600">{book.description}</p>
            <div className="mb-4 grid grid-cols-3 gap-2 text-center">
              {['Age 10-13', '50 mins', 'Free'].map((item) => (
                <div key={item} className="rounded-2xl bg-slate-50 px-3 py-4 text-xs font-black text-slate-600">
                  {item}
                </div>
              ))}
            </div>
            {draft.completed && (
              <div className="rounded-2xl border border-brand-green/20 bg-brand-green/10 p-4 text-sm font-black text-brand-green">
                Mission report completed
              </div>
            )}
          </aside>
        </section>

        {showMoonwalker && (
          <section aria-labelledby="moonwalker-title" className="mb-8 rounded-[28px] border border-slate-200 bg-white p-3 shadow-xl shadow-slate-200/70 sm:p-5">
            <div className="px-2 pb-4 pt-2">
              <p className="text-xs font-black uppercase tracking-widest text-brand-green">Flight practice</p>
              <h2 id="moonwalker-title" className="text-2xl font-black text-slate-950">Fly Moonwalker</h2>
              <p className="mt-1 text-sm font-semibold text-slate-600">Steer toward the pad and use your thrusters to slow down. Try a second flight and compare your touchdown speed.</p>
            </div>
            <MoonwalkerEmbed onLanding={recordFlight} />
            <p role="status" className="mt-3 rounded-xl bg-slate-100 p-3 text-sm font-bold text-slate-800">
              {draft.lastFlight
                ? `Last flight: ${draft.lastFlight.speed.toFixed(1)} m/s. ${draft.lastFlight.success ? 'Soft landing!' : 'Not a safe landing. Review the game feedback and try again.'}`
                : 'Your last flight result will appear here.'}
            </p>
          </section>
        )}

        <section className="mb-8 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-brand-green">Flip-book reader</p>
              <h2 className="text-2xl font-black tracking-tight text-slate-950">Read the full booklet like a digital book</h2>
              <p className="mt-1 max-w-2xl text-sm font-semibold leading-relaxed text-slate-600">
                Learners can read the story first, then jump into the stage activities below. This is the place where a PDF-style flip book lives on the learning platform.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => goToSpread('previous')} disabled={bookSpreadIndex === 0} className="rounded-full border border-slate-200 p-3 text-slate-600 disabled:opacity-30" aria-label="Previous spread">
                <ChevronLeft size={18} />
              </button>
              <div className="rounded-full bg-slate-100 px-4 py-3 text-xs font-black uppercase tracking-widest text-slate-600">
                Spread {bookSpreadIndex + 1} / {maxSpreadIndex + 1}
              </div>
              <button type="button" onClick={() => goToSpread('next')} disabled={bookSpreadIndex === maxSpreadIndex} className="rounded-full border border-slate-200 p-3 text-slate-600 disabled:opacity-30" aria-label="Next spread">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          <div className="bg-[#fff8df] p-3 sm:p-5">
            <div className="grid gap-3 lg:grid-cols-2">
              {visibleBookPages.map((page, index) => (
                <div key={page} className="relative overflow-hidden rounded-[18px] bg-white shadow-lg shadow-slate-300/40">
                  <SafeImage src={page} alt={`Book page ${spreadStart + index + 1}`} className="h-full max-h-[720px] w-full object-contain" />
                  <div className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-600 shadow-sm">
                    Page {spreadStart + index + 1}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <motion.section
          key={activeStage.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]"
        >
          <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-brand-green">Book viewer</p>
                <h2 className="text-xl font-black text-slate-950">
                  Page {pageIndex + 1} of {activeStage.pages.length}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => goToPage('previous')} disabled={pageIndex === 0} className="rounded-full border border-slate-200 p-3 text-slate-600 disabled:opacity-30" aria-label="Previous page">
                  <ChevronLeft size={18} />
                </button>
                <button type="button" onClick={() => goToPage('next')} disabled={pageIndex === activeStage.pages.length - 1} className="rounded-full border border-slate-200 p-3 text-slate-600 disabled:opacity-30" aria-label="Next page">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
            <div className="bg-[#fff8df] p-3 sm:p-5">
              <SafeImage src={activePage} alt={`${activeStage.label} page`} className="mx-auto max-h-[760px] w-full rounded-[18px] object-contain shadow-sm" />
            </div>
          </section>

          <section className="space-y-6">
            <div className="rounded-[28px] border border-slate-200 bg-white p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-green text-white">
                  <Sparkles size={22} />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400">Interactive checkpoint</p>
                  <h2 className="text-2xl font-black text-slate-950">{activeStage.activityTitle}</h2>
                </div>
              </div>

              <div className="mb-5 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-3 text-sm font-black text-slate-900">{activeStage.quiz.question}</p>
                <div className="grid gap-2">
                  {activeStage.quiz.options.map((option) => {
                    const isSelected = draft.quizAnswers[activeStage.id] === option;
                    const isCorrect = option === activeStage.quiz.answer;
                    return (
                      <button
                        type="button"
                        key={option}
                        onClick={() => setDraft((current) => ({ ...current, quizAnswers: { ...current.quizAnswers, [activeStage.id]: option } }))}
                        className={`rounded-2xl border px-4 py-3 text-left text-sm font-bold transition-all ${
                          isSelected && isCorrect
                            ? 'border-brand-green bg-brand-green/10 text-slate-900'
                            : isSelected
                              ? 'border-brand-orange bg-brand-orange/10 text-slate-900'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-brand-blue'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
                {draft.quizAnswers[activeStage.id] && (
                  <p className={`mt-3 rounded-2xl p-3 text-sm font-bold ${quizCorrect ? 'bg-brand-green/10 text-slate-700' : 'bg-brand-orange/10 text-slate-700'}`}>
                    {quizCorrect ? activeStage.quiz.feedback : 'Try again. Look back at the book page and choose the answer with the strongest evidence.'}
                  </p>
                )}
              </div>

              <div className="grid gap-3">
                {activeStage.activityFields.map((field) => (
                  <label key={field} className="block">
                    <span className="mb-2 block text-sm font-black text-slate-700">{field}</span>
                    <textarea
                      value={draft.stageAnswers[`${activeStage.id}-${field}`] || ''}
                      onChange={(event) => updateStageAnswer(`${activeStage.id}-${field}`, event.target.value)}
                      className="min-h-20 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-700 outline-none focus:border-brand-blue focus:bg-white"
                      placeholder="Type your idea here..."
                    />
                  </label>
                ))}
              </div>
            </div>

            {activeStageGuide && (
              <div className="rounded-[28px] border border-slate-200 bg-white p-5 sm:p-7">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-purple text-white">
                    <BookOpen size={22} />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">Guided lesson</p>
                    <h2 className="text-2xl font-black text-slate-950">Teacher-style explanation and sample answer</h2>
                  </div>
                </div>
                <p className="mb-5 rounded-3xl border border-brand-purple/15 bg-brand-purple/5 p-4 text-sm font-bold leading-relaxed text-slate-700">
                  {activeStageGuide.bigIdea}
                </p>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <p className="mb-3 text-xs font-black uppercase tracking-widest text-brand-green">Teach this first</p>
                    <ul className="space-y-2">
                      {activeStageGuide.teachFirst.map((item) => (
                        <li key={item} className="flex gap-2 text-sm font-bold leading-relaxed text-slate-700">
                          <CheckCircle2 className="mt-0.5 shrink-0 text-brand-green" size={16} /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <p className="mb-3 text-xs font-black uppercase tracking-widest text-brand-blue">Materials</p>
                    <div className="flex flex-wrap gap-2">
                      {activeStageGuide.materials.map((item) => (
                        <span key={item} className="rounded-full bg-white px-3 py-2 text-xs font-black text-slate-600">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-5">
                  <p className="mb-3 text-xs font-black uppercase tracking-widest text-brand-orange">Step-by-step route</p>
                  <ol className="space-y-3">
                    {activeStageGuide.guidedSteps.map((item, index) => (
                      <li key={item} className="flex gap-3 text-sm font-bold leading-relaxed text-slate-700">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-950 text-xs text-white">{index + 1}</span>
                        {item}
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-3xl border border-brand-green/20 bg-brand-green/10 p-5">
                    <p className="mb-2 text-xs font-black uppercase tracking-widest text-brand-green">Sample solution</p>
                    <p className="text-sm font-bold leading-relaxed text-slate-700">{activeStageGuide.sampleSolution}</p>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <p className="mb-2 text-xs font-black uppercase tracking-widest text-slate-500">Common fixes</p>
                    <ul className="space-y-2">
                      {activeStageGuide.commonFixes.map((item) => (
                        <li key={item} className="text-sm font-bold leading-relaxed text-slate-700">{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400">Evidence students should submit</p>
                  <p className="mt-1 text-sm font-bold text-slate-700">{activeStageGuide.evidence}</p>
                </div>
              </div>
            )}

            {activeStage.id === 'tasks' && (
              <div className="rounded-[28px] border border-slate-200 bg-white p-5 sm:p-7">
                <h2 className="mb-2 text-2xl font-black text-slate-950">Choose your technology pathway</h2>
                <p className="mb-5 text-sm font-semibold leading-relaxed text-slate-600">
                  Pick the path that matches your tools. You can combine paths if you have more time.
                </p>
                <div className="mb-5 grid gap-3 md:grid-cols-2">
                  {pathways.map((pathway) => {
                    const Icon = pathway.icon;
                    const isSelected = draft.activePath === pathway.id;
                    return (
                      <button
                        type="button"
                        key={pathway.id}
                        onClick={() => setDraft((current) => ({ ...current, activePath: pathway.id }))}
                        className={`rounded-3xl border p-4 text-left transition-all ${
                          isSelected ? 'border-brand-blue bg-brand-blue text-white shadow-lg shadow-brand-blue/20' : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-green hover:bg-white'
                        }`}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <Icon className={isSelected ? 'text-white' : pathway.color} size={26} />
                          <span className="text-[10px] font-black uppercase tracking-widest opacity-75">{pathway.label}</span>
                        </div>
                        <h3 className="text-lg font-black">{pathway.title}</h3>
                        <p className={`mt-1 text-xs font-bold ${isSelected ? 'text-white/75' : 'text-slate-500'}`}>{pathway.tool}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="mb-1 text-xs font-black uppercase tracking-widest text-brand-green">{activePath.bestFor}</p>
                      <h3 className="text-2xl font-black text-slate-950">{activePath.title}</h3>
                      <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-600">{activePath.why}</p>
                    </div>
                    <ActivePathIcon className={activePath.color} size={34} />
                  </div>
                  <div className="space-y-2">
                    {activePath.steps.map((step) => {
                      const key = `${activePath.id}-${step}`;
                      return (
                        <label key={key} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                          <input
                            type="checkbox"
                            checked={Boolean(draft.checkedSteps[key])}
                            onChange={(event) => setDraft((current) => ({ ...current, checkedSteps: { ...current.checkedSteps, [key]: event.target.checked } }))}
                            className="mt-1 h-4 w-4"
                          />
                          <span className="text-sm font-bold leading-relaxed text-slate-700">{step}</span>
                        </label>
                      );
                    })}
                  </div>
                  <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">Evidence to collect</p>
                    <p className="mt-1 text-sm font-bold text-slate-700">{activePath.evidence}</p>
                  </div>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <a href={activePath.url} target="_blank" rel="noreferrer" className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-xs font-black uppercase tracking-widest text-white hover:bg-slate-800">
                      Open {activePath.tool} <ExternalLink size={16} />
                    </a>
                    <input
                      value={draft.evidenceLink}
                      onChange={(event) => setDraft((current) => ({ ...current, evidenceLink: event.target.value }))}
                      className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-brand-blue"
                      placeholder="Paste evidence link or note"
                    />
                  </div>
                </div>

                <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-5">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white">
                      <ClipboardCheck size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-slate-400">Tutorial and solution guide</p>
                      <h3 className="text-2xl font-black text-slate-950">{activePath.title}</h3>
                    </div>
                  </div>
                  <p className="mb-5 rounded-3xl border border-brand-blue/15 bg-brand-blue/5 p-4 text-sm font-bold leading-relaxed text-slate-700">
                    {activeTutorial.bigIdea}
                  </p>
                  <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="space-y-4">
                      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                        <p className="mb-3 text-xs font-black uppercase tracking-widest text-brand-green">Before students begin</p>
                        <ul className="space-y-2">
                          {activeTutorial.teachFirst.map((item) => (
                            <li key={item} className="flex gap-2 text-sm font-bold leading-relaxed text-slate-700">
                              <CheckCircle2 className="mt-0.5 shrink-0 text-brand-green" size={16} /> {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                        <p className="mb-3 text-xs font-black uppercase tracking-widest text-brand-blue">Materials</p>
                        <div className="flex flex-wrap gap-2">
                          {activeTutorial.materials.map((item) => (
                            <span key={item} className="rounded-full bg-white px-3 py-2 text-xs font-black text-slate-600">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                      <p className="mb-3 text-xs font-black uppercase tracking-widest text-brand-orange">Do this step by step</p>
                      <ol className="space-y-3">
                        {activeTutorial.guidedSteps.map((item, index) => (
                          <li key={item} className="flex gap-3 text-sm font-bold leading-relaxed text-slate-700">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-xs font-black text-slate-700">{index + 1}</span>
                            {item}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <div className="rounded-3xl border border-brand-green/20 bg-brand-green/10 p-5">
                      <p className="mb-2 text-xs font-black uppercase tracking-widest text-brand-green">Sample solution path</p>
                      <p className="text-sm font-bold leading-relaxed text-slate-700">{activeTutorial.sampleSolution}</p>
                    </div>
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                      <p className="mb-2 text-xs font-black uppercase tracking-widest text-slate-500">If students get stuck</p>
                      <ul className="space-y-2">
                        {activeTutorial.commonFixes.map((item) => (
                          <li key={item} className="text-sm font-bold leading-relaxed text-slate-700">{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">Submission evidence</p>
                    <p className="mt-1 text-sm font-bold text-slate-700">{activeTutorial.evidence}</p>
                  </div>
                </div>
              </div>
            )}

            {activeStage.id === 'reflection' && (
              <div className="rounded-[28px] border border-slate-200 bg-white p-5 sm:p-7">
                <h2 className="mb-4 text-2xl font-black text-slate-950">Final mission report</h2>
                <textarea
                  value={draft.reflection}
                  onChange={(event) => setDraft((current) => ({ ...current, reflection: event.target.value }))}
                  className="min-h-44 w-full resize-none rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm font-semibold text-slate-700 outline-none focus:border-brand-blue focus:bg-white"
                  placeholder="Write 4-5 lines: what you built, what worked, what changed, and what you would improve next."
                />
                <button
                  type="button"
                  onClick={() => setDraft((current) => ({ ...current, completed: true }))}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-green px-6 py-4 text-sm font-black uppercase tracking-widest text-white hover:bg-brand-green-dark"
                >
                  Complete Mission Report <Trophy size={18} />
                </button>
                {draft.completed && (
                  <div className="mt-4 rounded-3xl border border-brand-green/25 bg-brand-green/10 p-5">
                    <div className="mb-2 flex items-center gap-2 text-brand-green">
                      <BadgeCheck size={24} />
                      <h3 className="text-xl font-black">Mission badge earned</h3>
                    </div>
                    <p className="text-sm font-bold leading-relaxed text-slate-700">
                      Giffy’s Moon Mission is complete. Your next version can save this report to a student account or teacher dashboard.
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-[28px] border border-slate-200 bg-white p-5 sm:p-7">
              <h2 className="mb-4 text-2xl font-black text-slate-950">Technology map</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {pathways.slice(0, 6).map((pathway) => (
                  <a key={pathway.id} href={pathway.url} target="_blank" rel="noreferrer" className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 hover:border-brand-blue hover:bg-white">
                    <pathway.icon className={pathway.color} size={22} />
                    <div>
                      <p className="text-sm font-black text-slate-900">{pathway.tool}</p>
                      <p className="text-xs font-semibold text-slate-500">{pathway.label}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link to={`/lms/book/${book.id}/guides/${previousStage.id}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50">
                <ArrowLeft size={18} /> {previousStage.label}
              </Link>
              <Link to={`/lms/book/${book.id}/guides/${nextStage.id}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-green px-6 py-4 text-sm font-black uppercase tracking-widest text-white hover:bg-brand-green-dark">
                {nextStage.label} <ArrowRight size={18} />
              </Link>
            </div>
          </section>
        </motion.section>
      </main>

      <MellunaAI />
    </div>
  );
}
