/** Reports, data, activity and import/export topics. */
export const REPORT_TOPICS = [
  {
    id: 'export-csv',
    category: 'reports',
    title: 'Exporting the registry to a spreadsheet (CSV)',
    summary: 'Download all issues as a file you can open in Excel.',
    keywords: ['export', 'csv', 'excel', 'spreadsheet', 'download', 'registry export'],
    body: [
      { type: 'p', text: 'In the Issue Registry toolbar, click Export CSV. The file contains every issue, with its recommendations, requirements and links, one row per requirement.' },
      { type: 'tip', text: 'The file has the same layout as the import format, so you can edit it and import it back. See "Importing issues from a spreadsheet".' },
    ],
  },
  {
    id: 'printable-report',
    category: 'reports',
    title: 'Printable report',
    summary: 'A readable summary of the project, ready to print or save as PDF.',
    keywords: ['report', 'print', 'pdf', 'summary', 'document', 'share'],
    body: [
      { type: 'p', text: 'Open Report from the project header. It shows a summary, then every issue with its details, recommendations, requirements, standards and sign-off.' },
      { type: 'steps', items: ['Click Print / Save as PDF.', 'In the print window, choose Save as PDF as the destination if you want a file.'] },
    ],
  },
  {
    id: 'traceability',
    category: 'reports',
    title: 'Traceability page: finding gaps',
    summary: 'See every requirement with its links and evidence, and what is missing.',
    keywords: ['traceability', 'gaps', 'missing', 'coverage', 'links', 'evidence', 'check', 'audit'],
    body: [
      { type: 'p', text: 'Open Traceability from the project header. Each row is one requirement, with its issue, owner, status, linked HFDR or PSID items and number of evidence files.' },
      {
        type: 'list',
        items: [
          'Issue has no owner: nobody is assigned to the issue.',
          'No linked HFDR/PSID: the requirement does not point to any outside item.',
          'Closed without evidence: the requirement is closed, but no evidence file is attached.',
          'Issue has no requirements: the issue has nothing under it yet.',
        ],
      },
      { type: 'tip', text: 'Check this page before a review. Fix each gap, or write down why it is acceptable.' },
    ],
  },
  {
    id: 'import-spreadsheet',
    category: 'reports',
    title: 'Importing issues from a spreadsheet',
    summary: 'Load many issues at once from an Excel or CSV file.',
    keywords: ['import', 'upload', 'excel', 'csv', 'spreadsheet', 'bulk', 'template', 'check file', 'preview'],
    body: [
      { type: 'p', text: 'Open Import from the project header. The file must have the same layout as the registry export.' },
      {
        type: 'steps',
        items: [
          'Download the template from the Format section, or start from an export.',
          'Fill in one block per issue. The first row of each issue holds its details; extra recommendations and requirements go in the rows below.',
          'Choose the file and click Check file. The app lists any problems row by row.',
          'Fix the problems in your file, check again, and then click Import N issues.',
        ],
      },
      { type: 'tip', text: 'Every uploaded file is kept, so you can download it again later for an audit.' },
      { type: 'warning', text: 'Closed issues cannot be imported. Import them as open or transferred, then close them in the app with a sign-off.' },
    ],
  },
  {
    id: 'activity-log',
    category: 'reports',
    title: 'Activity log',
    summary: 'A list of everything that happened in the project, newest first.',
    keywords: ['activity', 'log', 'history', 'audit', 'who did what', 'changes', 'timeline'],
    body: [
      { type: 'p', text: 'Open Activity from the project header. Each line shows the time, who did it, and what happened, such as "Created the issue", "Assigned to Ayesha" or "Invited a team member".' },
      { type: 'p', text: 'Activity cannot be edited or removed. To see the history of one issue only, use History in the issue details.' },
    ],
  },
];
