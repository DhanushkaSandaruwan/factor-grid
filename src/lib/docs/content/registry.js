/** Issue Registry topics: the main place where issues are recorded and worked on. */
export const REGISTRY_TOPICS = [
  {
    id: 'registry-overview',
    category: 'registry',
    title: 'The Issue Registry: the three columns',
    summary: 'Where you see, pick and work on issues.',
    keywords: ['registry', 'issue list', 'columns', 'layout', 'screen', 'open registry'],
    body: [
      { type: 'p', text: 'Open the Issue Registry from the project overview. The screen has three columns:' },
      {
        type: 'list',
        items: [
          'Left: the list of issues, with the search filters above it. Click an issue to select it.',
          'Middle: the details of the selected issue: status, assignee, due date, type, discussion, history, description, consequences and standards.',
          'Right: the recommendations and requirements of the issue, and its attribute values.',
        ],
      },
      { type: 'tip', text: 'On smaller screens the columns scroll sideways, so you can reach every panel.' },
    ],
  },
  {
    id: 'new-issue',
    category: 'registry',
    title: 'Registering a new issue',
    summary: 'Create an issue. The ID is given automatically.',
    keywords: ['new issue', 'create issue', 'add issue', 'register', 'issue id', 'title', 'add'],
    body: [
      { type: 'p', text: 'Click New Issue at the top of the issue list. The Issue ID is shown at the top of the form and is given automatically, for example HF-014.' },
      {
        type: 'steps',
        items: [
          'Source: where the problem was found, such as "User testing session 3". Start typing to pick a source you used before.',
          'Title (required, at least 3 characters): a short name for the problem.',
          'Related Packages: tap the packages that apply.',
          'Description: what happened, in detail.',
          'Consequences: what could go wrong because of it.',
          'Standards: the standard clauses this issue relates to. See "Standards".',
          'Click Create Issue.',
        ],
      },
      { type: 'p', text: 'While you type the title, a note appears if an existing issue looks similar, and lists its ID. Check it before you create a duplicate. The note never stops you from saving.' },
      { type: 'example', title: 'Example', text: 'Title: "Pilot cannot read altitude in bright sun". Source: "Flight simulator trial, June". Consequence: "Late reaction to altitude changes".' },
    ],
  },
  {
    id: 'issue-templates',
    category: 'registry',
    title: 'Issue templates',
    summary: 'Save a common issue once, and start new issues from it.',
    keywords: ['template', 'reuse', 'save template', 'copy', 'pre-fill', 'start from'],
    body: [
      { type: 'p', text: 'A template is a saved starting point for new issues. It fills in the form for you, but does not create an issue by itself.' },
      {
        type: 'steps',
        items: [
          'To use a template: open New Issue, and choose it from "Start from a template".',
          'To save one: fill in the form, type a name in "Save these fields as a template", and click Save.',
          'To delete one: choose it in the picker, then click the trash icon next to it.',
        ],
      },
      { type: 'p', text: 'Templates keep the title, source, description, consequences and standards. Only owners and editors can save or delete templates. Everyone in the project can use them.' },
    ],
  },
  {
    id: 'source',
    category: 'registry',
    title: 'Source',
    summary: 'Record where each problem came from.',
    keywords: ['source', 'origin', 'where found', 'suggestions'],
    body: [
      { type: 'p', text: 'The Source field says where the problem was found. Type it freely, or start typing to pick a source already used on another issue. This keeps the wording consistent.' },
      { type: 'example', title: 'Example', text: 'Two issues came from "Audit review 2026". Typing "Au" suggests that source, so both issues use exactly the same text.' },
    ],
  },
  {
    id: 'standards',
    category: 'registry',
    title: 'Standards: linking issues to standard clauses',
    summary: 'Record which standard clauses an issue relates to.',
    keywords: ['standards', 'clause', 'iso', 'mil-std', 'compliance', 'tags', 'reference'],
    body: [
      { type: 'p', text: 'Use Standards to note which standard clauses an issue relates to. Separate several with commas.' },
      { type: 'example', title: 'Example', text: 'ISO 9241-210 §6.2, MIL-STD-1472 5.4.2' },
      { type: 'list', items: ['Up to 20 standards per issue.', 'Each one can be up to 120 characters.', 'Repeats are removed, ignoring capital letters.', 'Standards appear in the issue details and on the printed report.'] },
      { type: 'warning', text: 'Standards are not included in the spreadsheet (CSV) export or the spreadsheet import yet.' },
    ],
  },
  {
    id: 'saved-views',
    category: 'registry',
    title: 'Saved views',
    summary: 'Keep a filter combination under a name and return to it in one click.',
    keywords: ['saved views', 'saved filters', 'bookmark', 'favourite', 'filter', 'view', 'remember filters'],
    body: [
      { type: 'p', text: 'A saved view is a named set of registry filters, such as "Open safety issues". Only you see your views, in each project.' },
      {
        type: 'steps',
        items: [
          'Set the Status, Type and Package filters the way you want them.',
          'Click the bookmark icon above the list. In the small panel, click Save current filters, type a name (up to 60 characters), and click Save.',
          'To return to it later, click the bookmark icon and choose the name. The filters are applied straight away.',
          'To remove a view, click the bookmark icon, choose the view, and click the trash icon in the panel.',
        ],
      },
      { type: 'tip', text: 'Give views names that say what they show, for example "My open requirements" or "Safety, overdue".' },
    ],
  },
  {
    id: 'filters-and-stats',
    category: 'registry',
    title: 'Finding issues: filters and counts',
    summary: 'Narrow the list by status, type or package.',
    keywords: ['filter', 'find', 'status filter', 'type filter', 'package filter', 'counts', 'total', 'open', 'closed'],
    body: [
      { type: 'p', text: 'Above the issue list you can filter by:' },
      {
        type: 'list',
        items: [
          'Status: all, open, closed or transferred.',
          'Type: all, usability, safety or both.',
          'Package: only the issues that use one package.',
        ],
      },
      { type: 'p', text: 'The counts at the top show totals for issues, recommendations, requirements and files, with open and closed numbers. The count next to the list shows how many issues match your filters.' },
      { type: 'example', title: 'Example', text: 'To see every open safety issue, set Status to open and Type to safety.' },
      { type: 'tip', text: 'To keep a filter combination for later, use the bookmark icon and Save current filters. See "Saved views".' },
    ],
  },
  {
    id: 'issue-status',
    category: 'registry',
    title: 'Issue status: open, closed and transferred',
    summary: 'What each status means and how to change it.',
    keywords: ['status', 'open', 'closed', 'transferred', 'change status', 'reopen'],
    body: [
      {
        type: 'list',
        items: [
          'Open: the issue is still being worked on.',
          'Closed: the issue is finished and has been signed off. See "Closing an issue and sign-off".',
          'Transferred: the issue has been handed on to someone else or another team. Use it to show that the issue is no longer being worked on here.',
        ],
      },
      { type: 'p', text: 'Change the status in the issue details. Reopening a closed issue removes its sign-off.' },
    ],
  },
  {
    id: 'closing-issue',
    category: 'registry',
    title: 'Closing an issue and sign-off',
    summary: 'Closing needs every requirement closed and your typed name.',
    keywords: ['close', 'closing', 'sign-off', 'signed', 'signature', 'name', 'finish', 'done'],
    body: [
      { type: 'p', text: 'You cannot close an issue until every one of its requirements is closed. The app tells you which ones are still open.' },
      {
        type: 'steps',
        items: [
          'Close every requirement of the issue (use the switch next to each requirement).',
          'Choose Closed as the status.',
          'Type your full name in the sign-off box. It must be at least 3 characters.',
          'Confirm. The date, your name and the typed name are saved with the issue.',
        ],
      },
      { type: 'warning', text: 'The typed name is your sign-off. Only type a name that is really yours.' },
    ],
  },
  {
    id: 'assignee-and-due-date',
    category: 'registry',
    title: 'Assignee and due date',
    summary: 'Who is responsible for an issue, and when it should be done.',
    keywords: ['assignee', 'assign', 'owner', 'responsible', 'due date', 'deadline', 'overdue', 'reminder'],
    body: [
      { type: 'p', text: 'Each issue can have one assignee, chosen from the project members. The assignee is the person responsible for the issue.' },
      { type: 'p', text: 'A due date is the day the issue should be closed. When an open issue passes its due date, it shows an Overdue badge.' },
      {
        type: 'list',
        items: [
          'The assignee gets an in-app reminder and a daily email when the due date is within 3 days or has passed.',
          'If there is no assignee, the project owner gets the reminder.',
          'Clear the due date to stop the reminders for that issue.',
        ],
      },
    ],
  },
  {
    id: 'issue-type',
    category: 'registry',
    title: 'Issue type: usability, safety or both',
    summary: 'Mark whether an issue affects usability, safety, or both.',
    keywords: ['type', 'usability', 'safety', 'both', 'category'],
    body: [
      { type: 'p', text: 'Every issue can be labelled usability, safety, or both. Choose it in the issue details. Changing it is saved to the history.' },
      { type: 'example', title: 'Example', text: 'A confusing button label is usability. A display that hides a warning in an emergency is safety. A confusing warning that is also hard to read in an emergency is both.' },
    ],
  },
  {
    id: 'bulk-changes',
    category: 'registry',
    title: 'Changing many issues at once',
    summary: 'Tick several issues and change their status, assignee or due date together.',
    keywords: ['bulk', 'many', 'multiple', 'select', 'tick', 'checkbox', 'mass update'],
    body: [
      {
        type: 'steps',
        items: [
          'Tick the checkbox next to each issue in the list. The action bar appears above the list.',
          'Choose what to change: Set status, Assign to, or Set due date.',
          'Pick the new value and click Apply.',
          'Issues that could not be changed are kept ticked, and the message says why.',
        ],
      },
      { type: 'warning', text: 'Bulk changes cannot close issues. Each issue needs its own sign-off, so close them one by one.' },
      { type: 'tip', text: 'To clear the due date on several issues, choose Set due date and leave the date empty.' },
    ],
  },
  {
    id: 'delete-issue',
    category: 'registry',
    title: 'Deleting an issue',
    summary: 'Permanently remove an issue and everything under it. Owners and editors only.',
    keywords: ['delete', 'remove', 'issue', 'erase', 'destroy', 'evidence', 'undo'],
    body: [
      { type: 'warning', text: 'Deleting an issue cannot be undone. Its recommendations, requirements, evidence files, comments and reminders are removed for good.' },
      {
        type: 'steps',
        items: [
          'Select the issue and scroll to the bottom of the details column.',
          'Click Delete issue. The window lists exactly what will be removed.',
          'Type the issue ID (for example HF-014) to confirm.',
          'Click Delete issue again. The issue disappears from the list.',
        ],
      },
      { type: 'p', text: 'Links to HFDR or PSID items stay in the project, but they no longer point to the deleted issue. The activity log keeps a record that the issue was deleted.' },
      { type: 'tip', text: 'If you only want to stop working on an issue, set its status to Transferred or Closed instead of deleting it.' },
    ],
  },
  {
    id: 'issue-description',
    category: 'registry',
    title: 'Editing the description, consequences and title',
    summary: 'Change the text of an issue.',
    keywords: ['edit', 'description', 'consequences', 'title', 'change text', 'update'],
    body: [
      { type: 'p', text: 'In the issue details, click the pencil icon next to Description or Consequences. The Edit form opens with all the text fields, including the title, source and standards.' },
      { type: 'p', text: 'Long text is cut short in the panel. Click View more to read all of it.' },
    ],
  },
  {
    id: 'discussion-and-mentions',
    category: 'registry',
    title: 'Discussion and @mentions',
    summary: 'Talk about an issue with your team, and call people by name.',
    keywords: ['comment', 'discussion', 'mention', '@', 'talk', 'chat', 'notes'],
    body: [
      { type: 'p', text: 'Click Discussion in the issue details to open the comment thread. Everyone in the project can read and comment.' },
      { type: 'p', text: 'To tell someone to look at a comment, type @ and their name, for example "@Nimal please check the threshold". That person gets a notification and an email.' },
      { type: 'p', text: 'To discuss one requirement instead of the whole issue, use the speech bubble icon on that requirement. See "Discussing a requirement".' },
      { type: 'p', text: 'You can delete your own comments. Owners and editors can delete any comment.' },
    ],
  },
  {
    id: 'issue-history',
    category: 'registry',
    title: 'History of an issue',
    summary: 'See who changed what, and when, with the old and new values.',
    keywords: ['history', 'audit', 'changes', 'log', 'who changed', 'before after', 'old value'],
    body: [
      { type: 'p', text: 'Click History in the issue details. Each entry shows the person, the time, and what changed, such as "Status: Open → Closed" or "Due date: empty → 2026-03-05".' },
      { type: 'p', text: 'History cannot be edited or removed. It is kept for audits.' },
      { type: 'tip', text: 'Use History before a review to check that changes were made by the right people.' },
    ],
  },
  {
    id: 'ai-suggestions',
    category: 'registry',
    title: 'AI suggestions for an issue',
    summary: 'Ask the AI to suggest recommendations or a category. You decide what to keep.',
    keywords: ['ai', 'suggestion', 'recommendation', 'classify', 'draft', 'assistant'],
    body: [
      { type: 'p', text: 'Open AI suggestions in the issue details. Choose Recommendations to get draft recommendations, or Classify to get a suggested type.' },
      { type: 'p', text: 'Suggestions are drafts. Nothing is saved until you click accept.' },
      { type: 'warning', text: 'The issue text is sent to the AI provider you have configured. Do not use this with confidential text unless your organisation allows it.' },
    ],
  },
];

export const RECOMMENDATION_TOPICS = [
  {
    id: 'recommendations',
    category: 'requirements',
    title: 'Recommendations',
    summary: 'The suggested fixes for an issue. An issue can have several.',
    keywords: ['recommendation', 'fix', 'solution', 'suggestion', 'proposal'],
    body: [
      { type: 'p', text: 'A recommendation says what should be done about an issue. Add one from the recommendations panel on the right, using Add recommendation.' },
      { type: 'p', text: 'Click a recommendation to see its requirements. Use the delete option to remove a recommendation and everything under it.' },
      { type: 'example', title: 'Example', text: 'Issue: "Altitude hard to read in sun". Recommendation: "Increase contrast of the altitude digits to at least 7:1". Requirements under it: "Contrast ratio measured at 10,000 lux" and "Pilot test passed".' },
    ],
  },
  {
    id: 'requirements',
    category: 'requirements',
    title: 'Requirements',
    summary: 'Specific, testable statements under a recommendation. Each can be open or closed.',
    keywords: ['requirement', 'test', 'measure', 'open', 'closed', 'switch', 'status'],
    body: [
      { type: 'p', text: 'A requirement is a clear statement that can be checked. Add requirements under a recommendation.' },
      { type: 'steps', items: ['Select the recommendation.', 'Click New Requirement, type the requirement and save it.', 'Use the switch to mark it open or closed when it is done.', 'Link it to the HFDR or PSID items that support it, and attach evidence files.', 'Discuss it with the speech bubble icon on the row. See "Discussing a requirement".'] },
      { type: 'tip', text: 'Write requirements so that someone else could check them. "Button is at least 44 pixels high" is clear. "Button is better" is not.' },
    ],
  },
  {
    id: 'requirement-comments',
    category: 'requirements',
    title: 'Discussing a requirement',
    summary: 'Talk about one requirement, next to the requirement itself.',
    keywords: ['comment', 'discussion', 'requirement', 'speech bubble', 'talk', 'question', 'review'],
    body: [
      { type: 'p', text: 'Each requirement row has a speech bubble icon. Click it to open a discussion about that one requirement.' },
      { type: 'p', text: 'Comments on a requirement stay with it, and do not appear in the issue discussion. Everyone in the project can read and comment, including viewers. Use @Name to tell someone to look.' },
      { type: 'warning', text: 'If the requirement is deleted, its comments are deleted with it.' },
    ],
  },
  {
    id: 'evidence-files',
    category: 'requirements',
    title: 'Evidence files',
    summary: 'Attach photos, documents or test results to a requirement.',
    keywords: ['evidence', 'file', 'upload', 'attach', 'photo', 'document', 'test result', 'download', 'storage'],
    body: [
      { type: 'p', text: 'Attach evidence to a requirement to prove it was met: a test report, a photo or a recording.' },
      {
        type: 'steps',
        items: [
          'Open the requirement and click Upload evidence.',
          'Pick the file from your computer. Large files are refused; the limit is 50 MB by default.',
          'The file appears in the list. Click it to download it again later.',
          'Remove a file with the delete icon next to it if it was attached by mistake.',
        ],
      },
      { type: 'warning', text: 'A closed requirement with no evidence is flagged on the Traceability page.' },
    ],
  },
  {
    id: 'links',
    category: 'requirements',
    title: 'Links to HFDR and PSID items',
    summary: 'Connect requirements to the outside records they come from.',
    keywords: ['link', 'hfdr', 'psid', 'doors', 'reference', 'connect', 'code', 'lead'],
    body: [
      { type: 'p', text: 'A link records an outside item that an issue or requirement refers to. There are two types: HFDR and PSID.' },
      {
        type: 'list',
        items: [
          'Type: HFDR or PSID.',
          'Code: the reference number of the item.',
          'Description: a short note about it.',
          'Lead: the person who owns the item.',
          'DOORS ID: the matching identifier in IBM DOORS, if there is one. It is typed in by hand.',
          'Packages and issues: which packages and issues the link belongs to.',
        ],
      },
      { type: 'tip', text: 'Use the Links dialog on a requirement to pick existing links instead of typing them again.' },
    ],
  },
  {
    id: 'risk-values',
    category: 'requirements',
    title: 'Setting risk and action values on an issue',
    summary: 'Use the + and - buttons to set numbers, and type or pick text for actions.',
    keywords: ['risk', 'value', 'stepper', 'plus', 'minus', 'action value', 'attribute value', 'number'],
    body: [
      { type: 'p', text: 'In the attributes panel of an issue, each risk attribute shows a number. Click + or - to change it. The value is saved straight away.' },
      { type: 'p', text: 'Action attributes are text or a choice from a list. Pick the value for the issue.' },
      { type: 'example', title: 'Example', text: 'Likelihood is 2 and you think it is more likely. Click + once, and it becomes 3.' },
    ],
  },
];
