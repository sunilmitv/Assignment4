/**
 * memoryEngine.js
 * Simulates a context-aware AI memory store.
 * Stores facts extracted from user prompts and uses them to
 * personalize future responses — demonstrating the "before vs after"
 * memory improvement pattern.
 */

export const INITIAL_MEMORY = {
  userName: null,
  preferredLanguage: null,
  role: null,
  projectName: null,
  goals: [],
  pastTopics: [],
  preferences: {},
};

/**
 * Extracts key facts from a user message and updates the memory store.
 * Returns { updatedMemory, extractedFacts }
 */
export function learnFromMessage(message, memory) {
  const lower = message.toLowerCase();
  const updatedMemory = { ...memory };
  const extractedFacts = [];

  // Name extraction
  const nameMatch = message.match(/(?:my name is|i(?:'m| am) called|call me)\s+([A-Z][a-z]+)/i);
  if (nameMatch) {
    updatedMemory.userName = nameMatch[1];
    extractedFacts.push(`Name → "${nameMatch[1]}"`);
  }

  // Role / profession
  const roleMatch = message.match(/i(?:'m| am) a(?:n)?\s+([\w\s]+?)(?:\s+(?:and|who|,|\.)|$)/i);
  if (roleMatch) {
    const role = roleMatch[1].trim();
    if (role.length < 40) {
      updatedMemory.role = role;
      extractedFacts.push(`Role → "${role}"`);
    }
  }

  // Preferred language
  const langMatch = message.match(/(?:i (?:use|prefer|work with|code in)|my (?:preferred|favourite|favorite) language is)\s+(python|javascript|java|typescript|go|rust|c\+\+|ruby|php|swift)/i);
  if (langMatch) {
    updatedMemory.preferredLanguage = langMatch[1];
    extractedFacts.push(`Language → "${langMatch[1]}"`);
  }

  // Project name
  const projectMatch = message.match(/(?:working on|my project is|project called|project named)\s+["""]?([A-Za-z0-9_\- ]+?)["""]?(?:\s|$|\.)/i);
  if (projectMatch) {
    updatedMemory.projectName = projectMatch[1].trim();
    extractedFacts.push(`Project → "${updatedMemory.projectName}"`);
  }

  // Goals
  const goalMatch = message.match(/(?:my goal is|i want to|i'm trying to|i need to)\s+(.+?)(?:\.|$)/i);
  if (goalMatch) {
    const goal = goalMatch[1].trim();
    if (!updatedMemory.goals.includes(goal)) {
      updatedMemory.goals = [...updatedMemory.goals.slice(-4), goal];
      extractedFacts.push(`Goal → "${goal}"`);
    }
  }

  // Track topics discussed
  const topicKeywords = {
    debugging: ['debug', 'error', 'bug', 'fix', 'crash'],
    performance: ['slow', 'performance', 'optimize', 'fast', 'speed'],
    testing: ['test', 'unit test', 'jest', 'mocha', 'pytest'],
    deployment: ['deploy', 'production', 'docker', 'kubernetes', 'ci/cd'],
    architecture: ['design', 'architecture', 'pattern', 'structure', 'refactor'],
    'machine learning': ['ml', 'model', 'train', 'neural', 'ai', 'dataset'],
  };

  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    if (keywords.some(k => lower.includes(k))) {
      if (!updatedMemory.pastTopics.includes(topic)) {
        updatedMemory.pastTopics = [...updatedMemory.pastTopics.slice(-6), topic];
        extractedFacts.push(`Topic noted → "${topic}"`);
      }
    }
  }

  return { updatedMemory, extractedFacts };
}

/**
 * Generates a simulated AI response.
 * withMemory=true  → personalised using the memory store
 * withMemory=false → generic, stateless response
 */
export function generateResponse(message, memory, withMemory) {
  const lower = message.toLowerCase();

  if (!withMemory) {
    return generateGenericResponse(lower);
  }

  return generatePersonalisedResponse(message, lower, memory);
}

function generateGenericResponse(lower) {
  if (lower.includes('help') || lower.includes('how')) {
    return "I can help with that. Could you provide more context about your specific situation, programming language, and what you're trying to achieve?";
  }
  if (lower.includes('error') || lower.includes('bug') || lower.includes('debug')) {
    return "To debug this issue, please share the error message and relevant code. Without more context I cannot provide a specific solution.";
  }
  if (lower.includes('recommend') || lower.includes('best') || lower.includes('suggest')) {
    return "There are several approaches depending on your use case. Could you tell me more about your requirements, tech stack, and constraints?";
  }
  if (lower.includes('code') || lower.includes('function') || lower.includes('write')) {
    return "I can write code for you. What language should I use, and what should the code do exactly?";
  }
  if (lower.includes('deploy') || lower.includes('production')) {
    return "Deployment depends on your infrastructure setup. What environment are you deploying to?";
  }
  if (lower.includes('test')) {
    return "Testing is important. What framework are you using and what do you want to test?";
  }
  if (lower.includes('optimiz') || lower.includes('performance') || lower.includes('speed')) {
    return "Performance optimisation depends on your current bottlenecks. Can you share profiling data or describe the slow part?";
  }
  return "That's an interesting question. Could you provide more details about your environment, goals, and what you've already tried?";
}

function generatePersonalisedResponse(message, lower, memory) {
  const name = memory.userName ? `, ${memory.userName}` : '';
  const lang = memory.preferredLanguage || 'your preferred language';
  const project = memory.projectName ? `your ${memory.projectName} project` : 'your project';
  const recentTopic = memory.pastTopics.length > 0 ? memory.pastTopics[memory.pastTopics.length - 1] : null;

  if (lower.includes('error') || lower.includes('bug') || lower.includes('debug')) {
    const langHint = memory.preferredLanguage
      ? `Since you work in ${memory.preferredLanguage}, I'd recommend checking for ${getPlatformDebuggingTip(memory.preferredLanguage)}.`
      : '';
    const projectHint = memory.projectName ? ` For ${project}, enabling verbose logging is usually the fastest path to root cause.` : '';
    return `Let me help you debug this${name}. ${langHint}${projectHint} Share the stack trace and I\u2019ll give you a targeted fix${recentTopic === 'debugging' ? ' \u2014 we\u2019ve tackled this area before, so I already have context' : ''}.`;
  }

  if (lower.includes('recommend') || lower.includes('best') || lower.includes('suggest')) {
    const roleHint = memory.role ? ` As a ${memory.role},` : '';
    return `${roleHint} based on your background${name}, I'd recommend solutions optimised for ${lang}. ${memory.goals.length > 0 ? `Given your goal to "${memory.goals[memory.goals.length - 1]}", ` : ''}the best approach here is to keep it idiomatic and well-tested.`;
  }

  if (lower.includes('code') || lower.includes('function') || lower.includes('write')) {
    return `Here's a ${lang} implementation tailored for ${name ? name.slice(2) + "'s " : ''}${project}:\n\n\`\`\`${lang.toLowerCase()}\n${getCodeSnippet(lang, lower)}\n\`\`\`\n\nThis follows patterns suited to your ${lang} workflow.`;
  }

  if (lower.includes('deploy') || lower.includes('production')) {
    return `For deploying ${project}${name}, since you've previously discussed ${recentTopic || 'software delivery'}, I'd suggest a CI/CD pipeline with automated tests before each release. ${memory.preferredLanguage ? `The ${memory.preferredLanguage} ecosystem has great tools for this.` : ''}`;
  }

  if (lower.includes('test')) {
    const framework = getTestFramework(memory.preferredLanguage);
    return `For ${project}${name}, I recommend ${framework} for your ${lang} codebase. ${memory.goals.length > 0 ? `This aligns well with your goal to "${memory.goals[memory.goals.length - 1]}".` : ''}`;
  }

  if (lower.includes('optimiz') || lower.includes('performance') || lower.includes('speed')) {
    return `Performance optimisation in ${lang}${name}: since we've previously discussed ${recentTopic || 'your work'}, focus first on profiling ${project} to find the real bottleneck before optimising. Premature optimisation wastes time.`;
  }

  if (lower.includes('help') || lower.includes('how')) {
    return `Happy to help${name}! Based on our conversation, you're working on ${project} as a ${memory.role || 'developer'} using ${lang}. ${memory.goals.length > 0 ? `Your stated goal is to "${memory.goals[memory.goals.length - 1]}". ` : ''}What specific aspect do you need help with?`;
  }

  return `Got it${name}. Based on our conversation history — ${project}, ${lang}, ${memory.role ? 'role: ' + memory.role : 'your setup'} — I can give you a contextual answer. Could you clarify exactly what outcome you need?`;
}

function getPlatformDebuggingTip(lang) {
  const tips = {
    python: 'type errors with mypy or pdb breakpoints',
    javascript: 'async/await unhandled promise rejections or undefined values',
    typescript: 'type assertion mismatches in your interfaces',
    java: 'null pointer exceptions and checked exception handling',
    go: 'error return values that may have been silently ignored',
    rust: 'borrow checker violations or unwrap() panics',
    ruby: 'nil method calls or missing require statements',
    swift: 'optional unwrapping and retain cycles',
  };
  return tips[lang.toLowerCase()] || 'common edge cases';
}

function getTestFramework(lang) {
  const frameworks = {
    python: 'pytest with fixtures and parametrize',
    javascript: 'Jest with React Testing Library',
    typescript: 'Vitest or Jest with ts-jest',
    java: 'JUnit 5 with Mockito',
    go: 'the built-in testing package with table-driven tests',
    rust: "Rust's built-in #[test] attribute with cargo test",
    ruby: 'RSpec with FactoryBot',
    swift: 'XCTest with Quick/Nimble',
  };
  return frameworks[lang?.toLowerCase()] || 'a modern testing framework';
}

function getCodeSnippet(lang, context) {
  const snippets = {
    python: `def process_data(items: list) -> list:\n    return [item for item in items if item is not None]`,
    javascript: `const processData = (items) => items.filter(item => item !== null && item !== undefined);`,
    typescript: `const processData = <T>(items: (T | null)[]): T[] => items.filter((item): item is T => item !== null);`,
    java: `public List<T> processData(List<T> items) {\n    return items.stream().filter(Objects::nonNull).collect(Collectors.toList());\n}`,
    go: `func processData(items []interface{}) []interface{} {\n    result := make([]interface{}, 0)\n    for _, item := range items {\n        if item != nil { result = append(result, item) }\n    }\n    return result\n}`,
    rust: `fn process_data<T>(items: Vec<Option<T>>) -> Vec<T> {\n    items.into_iter().flatten().collect()\n}`,
  };
  return snippets[lang?.toLowerCase()] || `// Example in ${lang}\nfunction processData(items) {\n  return items.filter(Boolean);\n}`;
}
