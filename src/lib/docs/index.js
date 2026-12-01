import { GETTING_STARTED_TOPICS, FINDING_THINGS_TOPICS, KEYBOARD_TOPICS } from './content/getting-started';
import { PROJECT_TOPICS } from './content/projects';
import { REGISTRY_TOPICS, RECOMMENDATION_TOPICS } from './content/registry';
import { TEAM_TOPICS, NOTIFICATION_TOPICS } from './content/team';
import { REPORT_TOPICS } from './content/reports';
import { AI_TOPICS } from './content/ai';
import { HELP_TOPICS } from './content/help';

/** Categories, in the order they appear in the documentation sidebar. */
export const DOC_CATEGORIES = [
  { id: 'getting-started', title: 'Getting started', description: 'Sign in, find your way around, and the Dashboard.' },
  { id: 'finding-things', title: 'Finding things', description: 'Search across projects and issues.' },
  { id: 'projects', title: 'Projects', description: 'Create, set up, view and delete projects.' },
  { id: 'registry', title: 'Issue registry', description: 'Register, find, change and close issues.' },
  { id: 'requirements', title: 'Recommendations, requirements and links', description: 'What fixes, requirements, evidence and links are, and how to add them.' },
  { id: 'reports', title: 'Reports, import and export', description: 'Reports, traceability, spreadsheets and the activity log.' },
  { id: 'team', title: 'Team and access', description: 'Roles, inviting people, and removing access.' },
  { id: 'notifications', title: 'Notifications and email', description: 'The bell, reminders and the emails HFDIR sends.' },
  { id: 'ai', title: 'AI assistant and settings', description: 'Using the assistant and setting up AI.' },
  { id: 'help', title: 'Help and glossary', description: 'Common problems and the meaning of the words used.' },
];

/** Every documentation topic, in order. Each one belongs to a category above. */
export const DOC_TOPICS = [
  ...GETTING_STARTED_TOPICS,
  ...KEYBOARD_TOPICS,
  ...FINDING_THINGS_TOPICS,
  ...PROJECT_TOPICS,
  ...REGISTRY_TOPICS,
  ...RECOMMENDATION_TOPICS,
  ...REPORT_TOPICS,
  ...TEAM_TOPICS,
  ...NOTIFICATION_TOPICS,
  ...AI_TOPICS,
  ...HELP_TOPICS,
];
