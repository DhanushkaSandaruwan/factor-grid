/** Troubleshooting and glossary. */
export const HELP_TOPICS = [
  {
    id: 'troubleshooting',
    category: 'help',
    title: 'Common problems and what to do',
    summary: 'Quick fixes for the problems people meet most often.',
    keywords: ['problem', 'error', 'not working', 'cannot', "can't", 'help', 'trouble', 'fix', 'not found', 'read only', 'no access'],
    body: [
      {
        type: 'list',
        items: [
          '"Project not found": you are not a member of it, or your access was removed. Ask the owner to invite you again.',
          '"Read-only access": you have the viewer role. Ask the owner to make you an editor if you need to change things.',
          'I cannot find an invitation: check that you are signed in with the invited email address, and look in the notifications bell.',
          'The invitation link says it expired: links last 14 days. Ask for a new invitation.',
          'I cannot close an issue: one or more of its requirements is still open. Close them first.',
          'The email did not arrive: check your spam folder and the email address on your account.',
          'A file did not upload: check your connection and the file size (50 MB limit by default).',
          'A number on the overview looks old: refresh the page.',
        ],
      },
      { type: 'tip', text: 'If something still does not work, note the page you were on and what you clicked, and send it to your project owner or administrator.' },
    ],
  },
  {
    id: 'glossary',
    category: 'help',
    title: 'Glossary: words used in HFDIR',
    summary: 'What the short words in the app mean.',
    keywords: ['glossary', 'meaning', 'terms', 'definition', 'hfdr', 'psid', 'hf', 'what is', 'baseline', 'evidence', 'stepper', 'package'],
    body: [
      {
        type: 'list',
        items: [
          'Issue: one human-factors problem found in a product or system.',
          'Recommendation: a suggested fix for an issue.',
          'Requirement: a clear, checkable statement under a recommendation.',
          'Evidence: a file that proves a requirement was met, such as a test report.',
          'HFDR: a human-factors design record, an outside item that an issue can link to.',
          'PSID: an outside item identifier used the same way as HFDR.',
          'HF attribute: a human-factors detail recorded on each issue.',
          'Risk attribute: a number, such as likelihood, that describes risk.',
          'Action attribute: a detail of the action taken, such as the action owner.',
          'Package: a reusable piece of analysis that projects can share.',
          'Baseline: a frozen copy of a project at one moment in time.',
          'Sign-off: your typed name, saved when you close an issue.',
          'Traceability: following each requirement to its links and evidence.',
          'Stepper: the + and - buttons that change a number.',
          'Mention: a comment that names a person with @, so they are told about it.',
        ],
      },
    ],
  },
];
