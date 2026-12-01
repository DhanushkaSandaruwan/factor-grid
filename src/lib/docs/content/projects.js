/** Project topics: creating, setting up, viewing and deleting projects. */
export const PROJECT_TOPICS = [
  {
    id: 'compare-projects',
    category: 'projects',
    title: 'Comparing projects',
    summary: 'See up to four projects side by side.',
    keywords: ['compare', 'comparison', 'side by side', 'benchmark', 'projects table', 'metrics'],
    body: [
      { type: 'p', text: 'Click Compare on the Dashboard. Tick up to four projects, then click Compare. A table shows each project\'s setup and numbers in columns.' },
      {
        type: 'list',
        items: [
          'Setup: client, issue ID prefix, attribute and package counts, and the number of people.',
          'Issues: total, open, closed, and the closed percentage.',
          'Recommendations, requirements, and evidence or import files.',
        ],
      },
      { type: 'tip', text: 'Use the project names in the table header to open each project.' },
    ],
  },
  {
    id: 'new-project',
    category: 'projects',
    title: 'Creating a project',
    summary: 'Use the three-step wizard to start a new project.',
    keywords: ['create project', 'new project', 'wizard', 'start', 'set up'],
    body: [
      { type: 'p', text: 'A project is the place where one product or study keeps its issues, requirements and team. Create one with the folder-and-plus button in the top bar, or from the Dashboard.' },
      {
        type: 'steps',
        items: [
          'Basics: enter the project title, the client name, a short description, and the issue ID prefix (for example HF). Issue IDs will look like HF-001.',
          'Attributes: choose which human-factors, risk and action attributes this project tracks. You can see the choices in the Attributes topic.',
          'Packages: choose the analysis packages that apply to this project. Packages are reusable and can be used in several projects.',
          'Review and create. You are taken to the project overview.',
        ],
      },
      { type: 'example', title: 'Example', text: 'For a cockpit display study for client Acme, use the title "Cockpit Display Review", client "Acme Aviation", prefix "CDR". The first issue will be CDR-001.' },
      { type: 'tip', text: 'Choose the issue ID prefix carefully. It cannot be changed later without affecting existing issue IDs.' },
    ],
  },
  {
    id: 'edit-project',
    category: 'projects',
    title: 'Editing a project',
    summary: 'Change the title, client, description, attributes or packages.',
    keywords: ['edit', 'change', 'update', 'settings of project', 'rename'],
    body: [
      { type: 'p', text: 'Owners and editors can change a project. Open the project and click Edit project. The same wizard opens, filled in with the current values.' },
      { type: 'p', text: 'Viewers do not see the Edit project button.' },
      { type: 'tip', text: 'Decide the attributes before your team starts entering data. Changing them later can confuse people who are used to seeing certain columns.' },
    ],
  },
  {
    id: 'project-overview',
    category: 'projects',
    title: 'The project overview',
    summary: 'The summary page: numbers, charts, trends, team, and the buttons to every project tool.',
    keywords: ['overview', 'metrics', 'charts', 'summary', 'dashboard of project', 'numbers', 'counts'],
    body: [
      { type: 'p', text: 'Opening a project shows its overview. It has these parts:' },
      {
        type: 'list',
        items: [
          'Header: the project title and client, with buttons for Issue Registry, Report, Import, Activity, Traceability and Edit project.',
          'Metric cards: counts of issues, recommendations, requirements, and files, with open and closed numbers.',
          'Monthly Issue Breakdown and Issues Report charts.',
          'Issue Trends: how the number of issues has changed over time.',
          'Team members: who is in the project and their role. See "Roles".',
          'Baselines: saved snapshots of the project. See "Baselines".',
        ],
      },
      { type: 'tip', text: 'The numbers update when you come back to the page. If a number looks old, refresh the page.' },
    ],
  },
  {
    id: 'packages',
    category: 'projects',
    title: 'Packages',
    summary: 'Reusable analysis packages that you attach to projects and issues.',
    keywords: ['package', 'analysis', 'related packages', 'reusable', 'tag'],
    body: [
      { type: 'p', text: 'A package is a named piece of analysis that many projects can use. For example, a package may be called "Workload assessment" or "Alarm review".' },
      { type: 'p', text: 'Packages are chosen in step 3 of the project wizard. On an issue, the "Related Packages" chips show which packages apply to it.' },
      { type: 'warning', text: 'Deleting a project does not delete its packages, because other projects may still use them.' },
    ],
  },
  {
    id: 'attributes',
    category: 'projects',
    title: 'Attributes: what they are and where they appear',
    summary: 'Three kinds of extra information you can track on each issue.',
    keywords: ['attributes', 'risk assessment', 'hf attributes', 'action attributes', 'stepper', 'values', 'fields'],
    body: [
      { type: 'p', text: 'Attributes are extra things you can record on each issue. Choose them when you create or edit the project.' },
      {
        type: 'list',
        items: [
          'Human-factors (HF) attributes: Recommendation, Requirement, Links and Evidence are built in. They are filled in automatically from the issue. You can also add your own on/off flags.',
          'Risk assessment attributes: numbers such as Usability, Safety, Consequences or Likelihood. Each issue has a value that you change with the + and - buttons (the stepper).',
          'Action attributes: details of the action taken, such as Source, Action Owner, Action Type or Artifact Type. You type or pick a value for each issue.',
        ],
      },
      { type: 'example', title: 'Example', text: 'If "Likelihood" is a risk attribute, set it to 3 on an issue by clicking + three times from 0. The value is saved to that issue only.' },
    ],
  },
  {
    id: 'baselines',
    category: 'projects',
    title: 'Baselines (saved snapshots)',
    summary: 'Freeze the project as it is today, and download it later.',
    keywords: ['baseline', 'snapshot', 'freeze', 'version', 'backup', 'download', 'review'],
    body: [
      { type: 'p', text: 'A baseline is a frozen copy of the whole project at one moment: issues, requirements, evidence list and links. Use one before a review or sign-off so you can show exactly what was agreed.' },
      {
        type: 'steps',
        items: [
          'Open the project overview and find the Baselines card.',
          'Type a name, for example "Review 1 - December", and click Create baseline.',
          'The baseline appears in the list with the date, who made it, and the number of issues.',
          'Click the download icon to save it. Baselines cannot be edited.',
        ],
      },
      { type: 'warning', text: 'A project can hold up to 2,000 issues in one baseline. Larger projects cannot be snapshotted yet.' },
    ],
  },
  {
    id: 'delete-project',
    category: 'projects',
    title: 'Deleting a project',
    summary: 'Only the owner can delete a project. It cannot be undone.',
    keywords: ['delete', 'remove project', 'destroy', 'owner', 'recover', 'undo'],
    body: [
      { type: 'warning', text: 'Deleting a project cannot be undone. There is no recovery and no backup.' },
      { type: 'p', text: 'Only the project owner can delete a project. The Delete button is on the project header and at the bottom of the Edit project page.' },
      {
        type: 'steps',
        items: [
          'Open the delete page. It lists exactly what will be lost: issues, requirements, files, comments, baselines, links, templates and history.',
          'Type the project name exactly as shown, to confirm.',
          'Click Delete project permanently.',
        ],
      },
      { type: 'p', text: 'Everyone who had access (members, pending invitees and the owner) receives an email saying the project was deleted and who deleted it. Packages are kept, because other projects may use them.' },
    ],
  },
];
