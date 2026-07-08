/**
 * examplePrompts.js
 * Pre-defined scenario sets that demonstrate the "before vs after memory" pattern.
 * Each scenario has a sequence of turns; turn 0 sets up context (memory learning),
 * subsequent turns show improved responses once memory is populated.
 */

export const SCENARIOS = [
  {
    id: "scenario_dev",
    title: "Software Developer Context",
    description: "A developer introduces themselves, then asks follow-up questions. Watch how memory personalises responses.",
    icon: "Code",
    color: "blue",
    turns: [
      {
        id: "t1",
        label: "Turn 1 — Context Setup",
        isContextSetup: true,
        prompt: "Hi! My name is Alex. I'm a senior Python developer working on a project called DataPipeline. My goal is to build a scalable ETL system.",
        note: "This turn teaches the AI: name, role, language, project, and goal.",
      },
      {
        id: "t2",
        label: "Turn 2 — Help Request",
        isContextSetup: false,
        prompt: "I have a bug in my code. Can you help me debug it?",
        note: "After memory: the AI knows name, language (Python), and project — giving a targeted response.",
      },
      {
        id: "t3",
        label: "Turn 3 — Code Request",
        isContextSetup: false,
        prompt: "Can you write me a function to process data?",
        note: "After memory: the AI generates Python code directly — no need to ask what language.",
      },
      {
        id: "t4",
        label: "Turn 4 — Recommendation",
        isContextSetup: false,
        prompt: "What testing framework do you recommend?",
        note: "After memory: recommends pytest (Python-specific) and ties back to the ETL project goal.",
      },
    ],
  },
  {
    id: "scenario_ml",
    title: "ML Engineer Workflow",
    description: "An ML engineer sets up context about their stack, then asks increasingly specific questions.",
    icon: "Brain",
    color: "purple",
    turns: [
      {
        id: "t1",
        label: "Turn 1 — Context Setup",
        isContextSetup: true,
        prompt: "I'm a machine learning engineer. My name is Priya. I use Python and I'm working on a project called SentimentAI. My goal is to train a sentiment classification model.",
        note: "Establishes: name, role, language, project, goal, and triggers 'machine learning' topic.",
      },
      {
        id: "t2",
        label: "Turn 2 — Performance Issue",
        isContextSetup: false,
        prompt: "My model training is too slow. How can I optimize it?",
        note: "After memory: AI references Python ML context, SentimentAI project, and training goals.",
      },
      {
        id: "t3",
        label: "Turn 3 — Best Practice",
        isContextSetup: false,
        prompt: "What's the best way to handle this?",
        note: "After memory: AI uses Priya's name, role as ML engineer, and Python background for a precise answer.",
      },
      {
        id: "t4",
        label: "Turn 4 — Deployment",
        isContextSetup: false,
        prompt: "How should I deploy my model to production?",
        note: "After memory: tailors deployment advice to Python/ML, mentions the SentimentAI project specifically.",
      },
    ],
  },
  {
    id: "scenario_web",
    title: "Frontend Developer Journey",
    description: "A frontend dev shares their stack and goals, then gets context-aware guidance throughout.",
    icon: "Monitor",
    color: "green",
    turns: [
      {
        id: "t1",
        label: "Turn 1 — Context Setup",
        isContextSetup: true,
        prompt: "Hey, I'm Jordan, a frontend developer. I prefer JavaScript and I'm working on a project called ShopUI. My goal is to improve the performance of the checkout flow.",
        note: "Establishes: name, role, language (JavaScript), project, and goal.",
      },
      {
        id: "t2",
        label: "Turn 2 — Performance Question",
        isContextSetup: false,
        prompt: "The app is really slow. How do I optimize it?",
        note: "After memory: AI tailors advice to JavaScript/React performance, mentions ShopUI checkout goal.",
      },
      {
        id: "t3",
        label: "Turn 3 — Error Help",
        isContextSetup: false,
        prompt: "I'm getting an error in my code. What should I check?",
        note: "After memory: AI suggests JavaScript-specific debugging (async/await, undefined values) for ShopUI.",
      },
      {
        id: "t4",
        label: "Turn 4 — Code Generation",
        isContextSetup: false,
        prompt: "Write me a function to process the cart data.",
        note: "After memory: generates JavaScript code immediately, no clarifying questions needed.",
      },
    ],
  },
];

export const ACCURACY_METRICS = [
  { label: "Response Relevance", without: 34, with: 91 },
  { label: "Language Specificity", without: 12, with: 96 },
  { label: "Project Context", without: 0, with: 88 },
  { label: "Role Awareness", without: 8, with: 85 },
  { label: "Goal Alignment", without: 5, with: 79 },
  { label: "Personalisation", without: 2, with: 94 },
];
