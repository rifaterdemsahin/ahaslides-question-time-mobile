// AI Basics for AI Agent Builders — Question Bank
window.AGENT_QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the core execution loop of an autonomous AI Agent?",
    options: [
      "Train → Deploy → Freeze weights",
      "Observe → Think (Reason) → Act (Tool Use) → Repeat",
      "Prompt → Cache → Return static text",
      "Embed → Chunk → Fine-tune"
    ],
    correctIndex: 1,
    explanation: "An AI agent runs in a feedback loop: it observes context/tool outputs, reasons about the next step, takes an action, and repeats until the goal is met.",
    simulatedVotes: [4, 38, 6, 3]
  },
  {
    id: 2,
    question: "In an LLM-powered agent, what does 'Tool Calling' (Function Calling) actually do?",
    options: [
      "The LLM compiles and executes Python inside its weights",
      "The LLM outputs structured JSON arguments so your code can run a function",
      "The LLM directly opens a TCP socket to external APIs",
      "The LLM replaces the need for any backend code"
    ],
    correctIndex: 1,
    explanation: "Models don't run tools directly; they emit structured tool name + JSON arguments, and your runtime executes the tool and feeds the result back.",
    simulatedVotes: [5, 34, 9, 3]
  },
  {
    id: 3,
    question: "Which memory type lets an AI agent remember user preferences across separate sessions?",
    options: [
      "Context window (short-term working memory)",
      "GPU VRAM cache",
      "Long-term persistent memory (e.g. vector or key-value store)",
      "Temperature parameter"
    ],
    correctIndex: 2,
    explanation: "The context window resets every session; persistent stores (databases, vector stores, memory files) give agents cross-session long-term memory.",
    simulatedVotes: [11, 4, 33, 3]
  },
  {
    id: 4,
    question: "What problem does RAG (Retrieval-Augmented Generation) solve for an agent?",
    options: [
      "Making the model's weights smaller on disk",
      "Grounding answers in fresh, private, or domain-specific data without retraining",
      "Increasing token generation speed by 10x",
      "Eliminating the need for a system prompt"
    ],
    correctIndex: 1,
    explanation: "RAG retrieves relevant documents at runtime and injects them into context so the agent stays accurate and up-to-date.",
    simulatedVotes: [3, 41, 5, 2]
  },
  {
    id: 5,
    question: "In the ReAct prompting pattern, what does the agent alternate between?",
    options: [
      "Reasoning (Thought) and Acting (Action + Observation)",
      "React.js components and CSS styles",
      "Pre-training and Reinforcement Learning",
      "Tokenizing and Detokenizing"
    ],
    correctIndex: 0,
    explanation: "ReAct stands for Reason + Act: the agent writes a thought, chooses an action, observes the tool output, and reasons again.",
    simulatedVotes: [36, 4, 7, 4]
  },
  {
    id: 6,
    question: "Why should you always set a max_iterations (step budget) on an agent loop?",
    options: [
      "To make the UI font look cleaner",
      "To prevent infinite loops, runaway API costs, and stuck retries",
      "Because LLMs cannot count past 5",
      "To disable tool calling completely"
    ],
    correctIndex: 1,
    explanation: "Without a step budget, a confused agent can retry a failing tool forever, burning tokens and latency.",
    simulatedVotes: [2, 43, 4, 2]
  },
  {
    id: 7,
    question: "What is the biggest security risk of giving an agent unguarded shell or DB write access?",
    options: [
      "Higher CSS bundle size",
      "Prompt injection or unintended destructive actions",
      "Slower Wi-Fi speeds",
      "Lower screen brightness"
    ],
    correctIndex: 1,
    explanation: "Untrusted text (emails, web pages, user inputs) can hijack agent instructions (prompt injection) and trigger dangerous writes if unguarded.",
    simulatedVotes: [1, 45, 3, 2]
  },
  {
    id: 8,
    question: "What is MCP (Model Context Protocol) designed to standardize?",
    options: [
      "How AI models connect to external tools, data resources, and prompts",
      "How browsers render HTML5 canvas",
      "How GPUs cool down during inference",
      "How passwords are hashed in SQL"
    ],
    correctIndex: 0,
    explanation: "MCP provides a standard protocol (like USB-C for AI) so any compatible host/agent can plug into external tool and data servers.",
    simulatedVotes: [39, 5, 4, 3]
  },
  {
    id: 9,
    question: "When does a multi-agent architecture beat a single-agent loop?",
    options: [
      "For simple 1-turn Q&A",
      "When tasks benefit from specialized roles, isolated contexts, or parallel work",
      "Whenever you want to increase latency unnecessarily",
      "Only when you have no tools"
    ],
    correctIndex: 1,
    explanation: "Splitting work across focused subagents prevents context bloat and lets independent subtasks run in parallel.",
    simulatedVotes: [6, 37, 5, 3]
  },
  {
    id: 10,
    question: "What are 'evals' (evaluations) in AI agent engineering?",
    options: [
      "Manual guesses made right before launch",
      "Automated tests measuring task success, tool accuracy, latency, and safety",
      "JavaScript eval() statements inside prompts",
      "Marketing landing pages"
    ],
    correctIndex: 1,
    explanation: "Evals are the unit & integration tests of AI engineering—letting you measure whether prompt, model, or tool changes actually improved the agent.",
    simulatedVotes: [4, 40, 5, 2]
  }
];

window.AGENT_AVATARS = ["🧑‍🚒", "🤖", "🧠", "🚀", "🦊", "⚡", "🛠️", "👾", "🦾", "🛰️"];

window.SIMULATED_PLAYERS = [
  { name: "Ada Lovelace", avatar: "🧠", score: 785 },
  { name: "Alan Turing", avatar: "🤖", score: 740 },
  { name: "Grace Hopper", avatar: "🚀", score: 710 },
  { name: "Andrej K.", avatar: "⚡", score: 660 },
  { name: "Fei-Fei L.", avatar: "🛰️", score: 620 }
];
