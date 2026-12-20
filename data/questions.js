// Courses and modules catalog for grouping questions
window.AGENT_QUIZ_COURSES = [
  {
    id: "ai-agent-basics",
    title: "AI Agent Basics",
    modules: [
      { id: "agent-foundations", title: "Module 1: Foundations & Loops" },
      { id: "memory-and-rag", title: "Module 2: Memory & Knowledge" },
      { id: "safety-and-production", title: "Module 3: Safety, Scale & Evals" }
    ]
  },
  {
    id: "building-your-agents-for-business",
    title: "Building Your Agents for Business",
    modules: [
      { id: "byab-01-bot-vs-agent", title: "01 · What Is a Bot & an Agent — New Ways of Working", description: "Understand the shift from static scripts & chatbots to autonomous, goal-driven AI agents" },
      { id: "byab-02-bottlenecks", title: "02 · Identifying Business Bottlenecks & Weak Links", description: "Spot high-friction workflows where AI agents create immediate leverage" },
      { id: "byab-03-business-memory", title: "03 · Grounding AI Agents in Business Memory & Context", description: "Connect agents to company knowledge, docs, and institutional memory" },
      { id: "byab-04-custom-tools", title: "04 · Architecting Custom Tools for Agent Workflows", description: "Give agents safe, reliable tools and APIs to take real action" },
      { id: "byab-05-multi-agent-teams", title: "05 · Designing Multi-Agent Teams for End-to-End Processes", description: "Orchestrate specialized agents collaborating across complete workflows" },
      { id: "byab-06-continuous-loops", title: "06 · Moving from One-Off Prompts to Continuous Execution Loops", description: "Upgrade from manual prompting to repeatable, self-improving agent loops" },
      { id: "byab-07-human-in-the-loop", title: "07 · Keeping People as Pilots: Human-in-the-Loop Governance", description: "Design workflows where humans stay in command of key decisions" },
      { id: "byab-08-safety-approval-gates", title: "08 · Establishing Safety Boundaries & Approval Gates", description: "Set clear guardrails, permissions, and sign-off gates before execution" },
      { id: "byab-09-first-experiment", title: "09 · Launching & Testing Your First Small AI Experiment", description: "Ship a focused pilot and review agents hands-on with frontline teams" },
      { id: "byab-10-measuring-growth", title: "10 · Measuring Real Business Growth & Iterating", description: "Track ROI, real business outcomes, and continuously refine your agents" }
    ]
  }
];

// AI Basics for AI Agent Builders — Question Bank
window.AGENT_QUIZ_QUESTIONS = [
  {
    id: 1,
    courseId: "ai-agent-basics",
    moduleId: "agent-foundations",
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
    courseId: "ai-agent-basics",
    moduleId: "agent-foundations",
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
    courseId: "ai-agent-basics",
    moduleId: "memory-and-rag",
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
    courseId: "ai-agent-basics",
    moduleId: "memory-and-rag",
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
    courseId: "ai-agent-basics",
    moduleId: "agent-foundations",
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
    courseId: "ai-agent-basics",
    moduleId: "safety-and-production",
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
    courseId: "ai-agent-basics",
    moduleId: "safety-and-production",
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
    courseId: "ai-agent-basics",
    moduleId: "memory-and-rag",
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
    courseId: "ai-agent-basics",
    moduleId: "safety-and-production",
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
    courseId: "ai-agent-basics",
    moduleId: "safety-and-production",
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
  },
  // Building Your Agents for Business
  {
    id: 11,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-01-bot-vs-agent",
    question: "What fundamentally separates an AI agent from a traditional rule-based bot or static chatbot?",
    options: [
      "An agent can only respond with pre-written FAQ templates",
      "An agent pursues a goal by reasoning, choosing tools, and adapting across multiple steps",
      "A chatbot always runs faster because it uses autonomous planning",
      "An agent replaces the need for clear business objectives"
    ],
    correctIndex: 1,
    explanation: "Unlike static scripts that follow fixed if/else paths, goal-driven AI agents evaluate context, decide on actions, use tools, and adapt until the goal is achieved.",
    simulatedVotes: [3, 41, 4, 2]
  },
  {
    id: 12,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-02-bottlenecks",
    question: "Which business workflow is usually the best first candidate for AI agent automation?",
    options: [
      "A once-a-year board strategy retreat",
      "A high-friction, repetitive workflow with clear inputs, rules, and measurable delay",
      "An ambiguous process nobody on the team understands yet",
      "A brand-new product line with zero historical data or volume"
    ],
    correctIndex: 1,
    explanation: "High-frequency bottlenecks with clear inputs and measurable friction deliver immediate leverage and fast ROI without risking critical strategic ambiguity.",
    simulatedVotes: [2, 42, 4, 2]
  },
  {
    id: 13,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-03-business-memory",
    question: "Why must business agents be grounded in company docs and institutional memory?",
    options: [
      "To make the AI model's font match brand guidelines",
      "So responses reflect real policies, up-to-date facts, and internal context instead of guesses",
      "To eliminate the need for access controls on sensitive files",
      "Because general LLMs cannot read English text"
    ],
    correctIndex: 1,
    explanation: "Grounding agents in verified company knowledge reduces hallucinations and ensures decisions follow your actual policies, products, and processes.",
    simulatedVotes: [1, 44, 3, 2]
  },
  {
    id: 14,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-04-custom-tools",
    question: "What makes a custom tool reliable and safe for an AI agent to call in production?",
    options: [
      "A single catch-all tool with full admin permissions to every system",
      "Clear input schemas, narrow least-privilege permissions, validation, and predictable error messages",
      "Hiding tool failures so the agent never retries or escalates",
      "Letting the model invent undocumented API endpoints on the fly"
    ],
    correctIndex: 1,
    explanation: "Well-scoped tools with strict schemas, least-privilege access, and clear error feedback let agents act reliably and recover gracefully when something fails.",
    simulatedVotes: [2, 43, 3, 2]
  },
  {
    id: 15,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-05-multi-agent-teams",
    question: "Why do end-to-end business processes often work better with a team of specialized agents than one giant prompt?",
    options: [
      "Specialized agents have focused instructions, cleaner context, and clear handoffs between steps",
      "Multiple agents automatically guarantee zero errors without testing",
      "One giant prompt cannot call any APIs",
      "Teams of agents never need orchestration or monitoring"
    ],
    correctIndex: 0,
    explanation: "Splitting an end-to-end workflow across focused roles (e.g., triage, research, drafting, QA) keeps each agent reliable, testable, and easy to govern.",
    simulatedVotes: [40, 4, 3, 3]
  },
  {
    id: 16,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-06-continuous-loops",
    question: "What is the main advantage of moving from one-off prompts to a continuous execution loop?",
    options: [
      "It forces staff to copy and paste prompts every morning",
      "It creates a repeatable workflow that runs, checks results, and improves over time",
      "It removes the need for any feedback or evaluation metrics",
      "It only works for generating images"
    ],
    correctIndex: 1,
    explanation: "Continuous execution loops turn ad-hoc prompting into reliable operational systems that monitor outcomes, handle follow-through, and compound in value.",
    simulatedVotes: [2, 42, 4, 2]
  },
  {
    id: 17,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-07-human-in-the-loop",
    question: "In Human-in-the-Loop governance, what role should people keep?",
    options: [
      "Manually retyping every single agent draft from scratch",
      "Pilots in command who review edge cases, set intent, and own high-stakes decisions",
      "No role at all once an agent is deployed",
      "Only restarting the server when it crashes"
    ],
    correctIndex: 1,
    explanation: "Humans stay as pilots—delegating routine execution to agents while retaining judgment, accountability, and final sign-off on high-impact decisions.",
    simulatedVotes: [3, 43, 2, 2]
  },
  {
    id: 18,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-08-safety-approval-gates",
    question: "When is an approval gate mandatory before an agent executes an action?",
    options: [
      "When summarizing a public blog post into bullet points",
      "Before irreversible or high-risk actions like refunds, external sends, or data deletions",
      "When formatting a draft inside a private scratchpad",
      "Never, because approval gates slow down every experiment"
    ],
    correctIndex: 1,
    explanation: "Guardrails and sign-off gates protect customers and the business from costly mistakes on irreversible, financial, or externally visible actions.",
    simulatedVotes: [3, 44, 2, 1]
  },
  {
    id: 19,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-09-first-experiment",
    question: "How should you launch and test your first business AI agent experiment?",
    options: [
      "Roll it out company-wide on day one with no pilot phase",
      "Ship a small, focused pilot and review real runs hands-on with frontline teams",
      "Keep frontline users out until the agent is 100% perfect in isolation",
      "Build ten interconnected agents before testing the first one"
    ],
    correctIndex: 1,
    explanation: "A small pilot with frontline feedback surfaces real edge cases quickly, builds trust, and reduces risk before scaling across the organization.",
    simulatedVotes: [2, 43, 3, 2]
  },
  {
    id: 20,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-10-measuring-growth",
    question: "Which metric best proves an AI agent is driving real business growth?",
    options: [
      "Total number of prompts written in a week",
      "Measurable outcomes like time saved, faster resolution, conversion lift, or verified ROI",
      "Length of the system prompt in characters",
      "How trendy the underlying model name sounds"
    ],
    correctIndex: 1,
    explanation: "Activity metrics don't equal value—tie agent iterations to concrete business outcomes, cost-to-serve, and ROI.",
    simulatedVotes: [3, 44, 2, 1]
  },
  // Additional Module 02 questions generated from Session 02 PDF: Identifying Business Bottlenecks & Weak Links
  {
    id: 21,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-02-bottlenecks",
    question: "Which of these is one of the 3 high-value weak links that signal a workflow needs an AI agent?",
    options: [
      "Copy-Paste Bridges where humans manually move data between emails, spreadsheets, CRMs, and Slack",
      "Quarterly team offsite lunches",
      "Annual office lease renewals",
      "Designing a company logo once every five years"
    ],
    correctIndex: 0,
    explanation: "The 3 high-value weak links are Copy-Paste Bridges, Approval & Triage Queues, and Repetitive Drafting & Summaries.",
    simulatedVotes: [43, 3, 2, 2]
  },
  {
    id: 22,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-02-bottlenecks",
    question: "According to the Prioritization Lens, which 4 criteria define the best workflow to automate first?",
    options: [
      "Yearly frequency, 1 tool, high risk, and 2-year payback",
      "Manual-only steps, executive visibility, complex legal exposure, and no metrics",
      "Daily frequency, 3+ tool handoffs, low-medium risk level, and under 30-day payback",
      "Occasional use, zero integrations, experimental tech, and unlimited budget"
    ],
    correctIndex: 2,
    explanation: "Prioritize workflows with Daily Frequency, 3+ Tool Handoffs, Low-Med Risk Level, and <30d Payback to capture quick, safe leverage.",
    simulatedVotes: [2, 3, 42, 3]
  },
  {
    id: 23,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-02-bottlenecks",
    question: "In the translation industry example, how does the human role change as AI agents automate the workflow?",
    options: [
      "Humans spend more hours copy-pasting files between portals",
      "Humans shift from manual first-draft translation to oversight, taste, and post-editing",
      "Turnaround times increase from seconds to 48 hours",
      "Quality standards are removed completely"
    ],
    correctIndex: 1,
    explanation: "AI agents absorb copy-paste handoffs, triage queues, and routine drafting, freeing humans to focus on oversight, judgment, and taste.",
    simulatedVotes: [2, 42, 3, 3]
  },
  {
    id: 24,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-02-bottlenecks",
    question: "What is the primary focus of a 'Delivery Pilot' in enterprise AI adoption?",
    options: [
      "Managing office seating charts and hardware inventory",
      "Writing low-level GPU kernel drivers",
      "Replacing every department head with a static chatbot",
      "Steering AI value discovery and completing the delivery cycle across business workflows"
    ],
    correctIndex: 3,
    explanation: "Delivery Pilots focus on understanding and delivering the value of AI—moving from Discover Value to Delivery Complete as AI handles integration.",
    simulatedVotes: [2, 3, 2, 43]
  },
  {
    id: 25,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-02-bottlenecks",
    question: "How does a Forward Deployed Engineer (FDE) complement a Delivery Pilot?",
    options: [
      "By embedding with teams to harden, integrate, and ship reliable production systems from field learnings",
      "By only creating slide decks without touching real systems",
      "By avoiding legacy systems and customer feedback",
      "By pausing every project until a 3-year roadmap is approved"
    ],
    correctIndex: 0,
    explanation: "FDEs turn field learnings into hardened, integrated, live production systems directly embedded with customer workflows.",
    simulatedVotes: [44, 2, 2, 2]
  },
  {
    id: 26,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-02-bottlenecks",
    question: "In CI / CD / CD, what distinguishes Continuous Deployment from Continuous Delivery?",
    options: [
      "Continuous Deployment skips all automated tests",
      "Continuous Delivery only works on mobile apps",
      "Continuous Deployment automatically releases every passing change straight to live production",
      "Continuous Delivery never builds deployable artifacts"
    ],
    correctIndex: 2,
    explanation: "Continuous Delivery keeps every verified build release-ready (with a manual gate); Continuous Deployment automatically pushes passing changes straight to live production.",
    simulatedVotes: [3, 2, 43, 2]
  },
  {
    id: 27,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-02-bottlenecks",
    question: "What does the core rule 'Don't Automate Noise. Fix the Bottleneck.' mean?",
    options: [
      "Automate every minor task even if nobody benefits",
      "Identify where time, attention, and revenue actually leak before building an AI agent",
      "Turn off notifications before deploying any software",
      "Wait until all manual spreadsheets are deleted before mapping workflows"
    ],
    correctIndex: 1,
    explanation: "Start by mapping real workflows to uncover high-leverage weak links rather than automating low-value noise.",
    simulatedVotes: [2, 44, 2, 2]
  },
  {
    id: 28,
    courseId: "building-your-agents-for-business",
    moduleId: "byab-02-bottlenecks",
    question: "In the I-Shaped → T-Shaped → X-Shaped transformation, what characterizes an X-Shaped professional?",
    options: [
      "Deep in only one narrow silo focused solely on repetitive execution",
      "Generalist knowledge with zero domain depth",
      "Someone who refuses to collaborate across disciplines",
      "A creative, multi-disciplinary leader focused on meaningful problems and real outcomes"
    ],
    correctIndex: 3,
    explanation: "As AI automates routine siloed tasks (I-Shaped), talent evolves toward cross-team collaboration (T-Shaped) and creative, multi-disciplinary leadership (X-Shaped).",
    simulatedVotes: [3, 2, 2, 43]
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
