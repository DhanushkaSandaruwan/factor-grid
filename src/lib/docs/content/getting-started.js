/** Getting started topics. Simple English; each topic explains one thing. */
export const GETTING_STARTED_TOPICS = [
  {
    id: 'sign-in',
    category: 'getting-started',
    title: 'Signing in and creating your account',
    summary: 'How to sign in, sign up and fill in your profile the first time.',
    keywords: ['login', 'log in', 'sign up', 'register', 'account', 'password', 'profile'],
    body: [
      { type: 'p', text: 'HFDIR uses a secure sign-in service. You sign in with your email address.' },
      {
        type: 'steps',
        items: [
          'Open the sign-in page and enter your email. Choose Sign up if you have no account.',
          'Verify your email address when the sign-in service asks you to.',
          'The first time you sign in, you are asked for your profile details (name, company and similar). Fill them in and continue.',
          'You arrive at the Dashboard. You only need to fill in the profile once.',
        ],
      },
      { type: 'tip', text: 'Use the same email address that others use to invite you. Invitations are matched to your account by email.' },
      { type: 'tip', text: 'You do not need to sign in to read this documentation. Go to /docs at any time.' },
      { type: 'warning', text: 'If you sign in with a different email from the one an invitation was sent to, you will not see that invitation.' },
    ],
  },
  {
    id: 'top-bar',
    category: 'getting-started',
    title: 'The top bar: what each button does',
    summary: 'The bar across the top of every page, from left to right.',
    keywords: ['navigation', 'menu', 'header', 'toolbar', 'icons', 'buttons'],
    body: [
      { type: 'p', text: 'The top bar is always visible. From left to right:' },
      {
        type: 'list',
        items: [
          'Company name and logo: click it to return to the Dashboard.',
          'Search box (wide screens): search projects and issues. See "Searching in HFDIR".',
          'New project (folder with a plus sign): start the new project wizard.',
          'My work (checklist icon): every issue assigned to you, most urgent first. See "My work".',
          'Documentation (book icon): opens this help page. The help page is public, so you can also read it without signing in at /docs.',
          'Settings (gear icon): the organization name and logo, and the AI assistant. See "Settings" and "Organization name and logo".',
          'Notifications (bell): mentions, due dates and project invitations. See "The notifications bell".',
        ],
      },
    ],
  },
  {
    id: 'organization-logo',
    category: 'getting-started',
    title: 'Organization name and logo',
    summary: 'The name and logo shown at the top of every page. Only the administrator can change them.',
    keywords: ['organization', 'company', 'logo', 'name', 'branding', 'brand', 'image', 'top bar', 'change logo', 'upload'],
    body: [
      { type: 'p', text: 'The organization name and logo appear in the top bar, for everyone who uses this installation.' },
      {
        type: 'steps',
        items: [
          'Open Settings with the gear icon in the top bar, then choose Organization on the left.',
          'To change the name, type it and click Save name.',
          'To change the logo, click Upload logo (or Replace logo), and choose a PNG, JPEG or WebP image.',
          'To go back to the default logo, click Use default.',
        ],
      },
      { type: 'list', items: ['Logos must be 2 MB or smaller.', 'A square image works best.', 'SVG files are not accepted.'] },
      { type: 'warning', text: 'Only the deployment administrator (the first person who finished onboarding) can change the organization. Everyone else sees it read-only.' },
    ],
  },
  {
    id: 'dashboard',
    category: 'getting-started',
    title: 'The Dashboard',
    summary: 'Your home page: a card for each project you own or belong to, with its activity and quick actions.',
    keywords: ['home', 'projects list', 'overview', 'start page'],
    body: [
      { type: 'p', text: 'The Dashboard shows every project you own or are an active member of. Each project card shows:' },
      {
        type: 'list',
        items: [
          'The client name and the project title, with the issue ID prefix (for example HF).',
          'The number of HF, risk and action attributes, and of packages.',
          'The number of issues, how many are open, closed, and recommendations.',
          'A bar showing the share of issues that are closed.',
        ],
      },
      { type: 'p', text: 'Use the buttons at the bottom of a card: View opens the project overview, Registry opens its Issue Registry, and the pencil icon opens Edit project.' },
      { type: 'p', text: 'Use the search box above the list to find a project. Every word you type must match the title, client, prefix or description. Use the Sort box to order the list by newest, oldest, title A–Z, or most open issues.' },
      { type: 'p', text: 'Click Compare (shown when you have two or more projects) to see projects side by side. See "Comparing projects".' },
      { type: 'p', text: 'If you have no projects yet, the page shows a short message and a button to create your first project.' },
      { type: 'example', title: 'Example', text: 'Ayesha is an editor on two projects and owns one. All three appear on her Dashboard. Projects she was invited to but has not accepted yet do not appear here; they show in her notifications.' },
    ],
  },
];

export const KEYBOARD_TOPICS = [
  {
    id: 'keyboard-shortcuts',
    category: 'getting-started',
    title: 'Keyboard shortcuts',
    summary: 'Move around the app without the mouse.',
    keywords: ['keyboard', 'shortcut', 'hotkey', 'keys', 'quick', 'fast', 'navigate'],
    body: [
      { type: 'p', text: 'These shortcuts work anywhere in the app, except while you are typing in a box.' },
      {
        type: 'list',
        items: [
          '/ : move the cursor to the search box.',
          'g then d : go to the Dashboard.',
          'g then w : go to My work.',
          'g then s : go to Settings.',
          '? : show the list of shortcuts.',
        ],
      },
      { type: 'tip', text: 'Press g, then the second key, within about a second. For example, g then w opens My work.' },
    ],
  },
];

export const FINDING_THINGS_TOPICS = [
  {
    id: 'my-work',
    category: 'finding-things',
    title: 'My work',
    summary: 'Every issue assigned to you, across all your projects, most urgent first.',
    keywords: ['my work', 'assigned', 'mine', 'to do', 'tasks', 'due', 'overdue', 'my issues', 'inbox'],
    body: [
      { type: 'p', text: 'Open My work from the checklist icon in the top bar. It lists the open issues assigned to you, in three groups:' },
      {
        type: 'list',
        items: [
          'Overdue: the due date has passed.',
          'Due in the next 7 days.',
          'Later, or with no due date.',
        ],
      },
      { type: 'p', text: 'Click an issue to open its project\'s Issue Registry. Closed issues are not listed, only counted. You only see issues in projects you still belong to.' },
      { type: 'tip', text: 'Check My work at the start of each day, so overdue issues do not slip.' },
    ],
  },
  {
    id: 'searching',
    category: 'finding-things',
    title: 'Searching in HFDIR',
    summary: 'Find a project or an issue quickly from the top bar.',
    keywords: ['search', 'find', 'look up', 'keyboard', 'arrow keys', 'results'],
    body: [
      { type: 'p', text: 'Use the search box in the top bar to find projects and issues by name, ID or title.' },
      {
        type: 'steps',
        items: [
          'Click the search box and type a few letters.',
          'Use the Up and Down arrow keys to move through the results.',
          'Press Enter to open the highlighted result.',
          'Press Escape to close the results.',
        ],
      },
      { type: 'example', title: 'Example', text: 'Type "HF-012" to jump to issue HF-012, or type "cockpit" to find every project and issue with that word in its name.' },
      { type: 'tip', text: 'The search box is hidden on small screens. Use the Dashboard to find projects there.' },
    ],
  },
];
