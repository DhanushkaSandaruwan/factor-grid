/** AI assistant and AI settings topics. */
export const AI_TOPICS = [
  {
    id: 'ai-assistant',
    category: 'ai',
    title: 'The AI assistant',
    summary: 'Ask questions in plain words, and let the assistant find or change things for you.',
    keywords: ['ai', 'assistant', 'chat', 'ask', 'help', 'questions', 'chatbot', 'floating button'],
    body: [
      { type: 'p', text: 'The AI assistant is the round button in the corner of the screen. Click it to open a chat.' },
      { type: 'p', text: 'You can ask it things like these:' },
      {
        type: 'list',
        items: [
          '"Which projects do I have?"',
          '"List open issues in the cockpit project."',
          '"Show me issue HF-012."',
          '"Create an issue called Font too small in the pilot notes."',
          '"Invite nimal@example.com as a viewer."',
          '"Take me to the traceability page."',
        ],
      },
      { type: 'warning', text: 'The assistant makes changes directly when you ask. It does not ask you to confirm first. Check what it did, and use History or the Activity log to see changes or to undo them by hand.' },
      { type: 'p', text: 'The assistant can list, read, create and update projects, issues, links, packages and members, and it can delete links. It only sees projects you have access to.' },
    ],
  },
  {
    id: 'ai-settings',
    category: 'ai',
    title: 'AI settings',
    summary: 'Set up the AI provider, its keys, its model and its tools.',
    keywords: ['settings', 'ai settings', 'api key', 'model', 'temperature', 'tokens', 'system prompt', 'tools', 'provider', 'groq'],
    body: [
      { type: 'p', text: 'Open Settings with the gear icon in the top bar. Use the sidebar on the left to switch between sections: API keys, Model, System prompt, Tools and Organization.' },
      {
        type: 'list',
        items: [
          'API keys: add a provider key with a name. Keys are stored encrypted. Each key shows its status: active, or rate-limited with the time it can be used again. Reset makes a rate-limited key active again. Delete removes it.',
          'Model: the provider address, the model name, the temperature (0 is most exact, 2 is most creative) and the maximum length of each answer (1 to 8192 tokens).',
          'System prompt: the standing instructions the assistant follows in every chat.',
          'Tools: switch each assistant ability on or off, for example turn off the ability to create issues.',
        ],
      },
      { type: 'tip', text: 'Keep the temperature low (around 0.3) for careful, factual answers.' },
      { type: 'warning', text: 'Settings apply to the whole installation. Ask your administrator before changing them.' },
    ],
  },
];
