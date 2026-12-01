/** Team, roles, invitations and notifications topics. */
export const TEAM_TOPICS = [
  {
    id: 'roles',
    category: 'team',
    title: 'Roles: owner, editor and viewer',
    summary: 'What each person in a project is allowed to do.',
    keywords: ['role', 'permission', 'access', 'owner', 'editor', 'viewer', 'read only', 'rights'],
    body: [
      { type: 'p', text: 'Every person in a project has one role.' },
      {
        type: 'list',
        items: [
          'Owner: the person who created the project. Can do everything, including inviting and removing people, changing the project and deleting it.',
          'Editor: can change the project, its issues and requirements, invite people, and remove viewers.',
          'Viewer: can look at the project and its information, use filters, export the registry, read the history and join discussions, but cannot change issues, requirements, links or the project. Shown as read-only.',
        ],
      },
      { type: 'tip', text: 'Give people the viewer role unless they need to change things. It is easy to raise someone to editor later.' },
    ],
  },
  {
    id: 'invite-member',
    category: 'team',
    title: 'Inviting a team member',
    summary: 'Send an invitation by email, with a role and a short message.',
    keywords: ['invite', 'invitation', 'add person', 'add member', 'team', 'email', 'send invite'],
    body: [
      { type: 'p', text: 'Owners and editors can invite people. Open the Team members section of the project and click Invite member.' },
      {
        type: 'steps',
        items: [
          'Type the email address. If the person already has an account, their name and contact number fill in automatically.',
          'Check the first name, last name and contact number.',
          'Choose the role: editor or viewer.',
          'Optionally write a personal message. It is shown in the email.',
          'Click Send invitation. The person gets an email, and an in-app notification.',
        ],
      },
      { type: 'p', text: 'After the invite is sent, a link is also shown for you to copy and share. The link only works when the person signs in with the invited email address, and it expires after 14 days.' },
      { type: 'example', title: 'Example', text: 'Invite "nimal@example.com" as a viewer with the message "Please review the display section by Friday." Nimal gets the email and can accept it from the notifications bell.' },
    ],
  },
  {
    id: 'accept-invitation',
    category: 'team',
    title: 'Accepting or declining an invitation',
    summary: 'How to answer a project invitation.',
    keywords: ['accept', 'decline', 'invitation', 'join project', 'reply', 'respond', 'new user', 'register'],
    body: [
      { type: 'p', text: 'If you already have an account, sign in and open the notifications bell at the top of the page. Each invitation has Accept and Decline buttons.' },
      { type: 'p', text: 'If you do not have an account yet, follow the email link and create one with the invited email address. The invitation then appears in your notifications.' },
      { type: 'warning', text: 'The invitation only shows for the email address it was sent to. If you use a different email, ask the sender to invite that address.' },
    ],
  },
  {
    id: 'remove-member',
    category: 'team',
    title: 'Removing a member or cancelling an invitation',
    summary: 'Take away someone\'s access to a project.',
    keywords: ['remove', 'remove member', 'cancel invitation', 'kick out', 'access', 'delete member'],
    body: [
      { type: 'p', text: 'In the Team members section, click the Remove button next to a person. Their access ends immediately.' },
      { type: 'list', items: ['The owner can remove anyone.', 'An editor can remove viewers only.', 'The owner cannot be removed.', 'For a pending invitation, the button cancels the invitation.'] },
      { type: 'p', text: 'Removing someone does not delete what they wrote. Their comments and history stay in the project.' },
    ],
  },
];

export const NOTIFICATION_TOPICS = [
  {
    id: 'notifications-bell',
    category: 'notifications',
    title: 'The notifications bell',
    summary: 'Your in-app inbox: mentions, reminders and invitations.',
    keywords: ['notifications', 'bell', 'alerts', 'unread', 'mark all read', 'inbox'],
    body: [
      { type: 'p', text: 'The bell at the top right shows a dot when you have something new. Click it to see your notifications.' },
      {
        type: 'list',
        items: [
          'Project invitations: Accept or Decline right there.',
          'Mentions: someone used @ and your name in a comment.',
          'Due soon and overdue: an issue assigned to you needs attention.',
        ],
      },
      { type: 'p', text: 'Click Mark all read to clear the dot. Click one notification to go to the issue or project it is about.' },
      { type: 'p', text: 'Click Email settings at the bottom of the bell to choose which emails you receive.' },
    ],
  },
  {
    id: 'email-notifications',
    category: 'notifications',
    title: 'Emails HFDIR sends you',
    summary: 'Which emails you can receive, and when.',
    keywords: ['email', 'emails', 'mail', 'notification email', 'reminder', 'digest', 'spam', 'unsubscribe', 'opt out'],
    body: [
      { type: 'p', text: 'HFDIR sends these emails:' },
      {
        type: 'list',
        items: [
          'Invitation: someone invited you to a project.',
          'Mention: someone mentioned you in a comment.',
          'Assigned: an issue was assigned to you.',
          'Status changed: an issue you are responsible for was closed, reopened or moved.',
          'Due date reminder: once a day, for your open issues that are overdue or due within 3 days.',
          'Weekly digest: every Monday, a summary of new, closed and overdue issues in your projects.',
          'Project deleted: a project you were part of has been deleted, and who deleted it.',
        ],
      },
      { type: 'p', text: 'To choose which emails you get, go to Email settings. You can reach it from the bottom of the notifications bell. Each email type has its own on/off switch, and the change is saved straight away.' },
      { type: 'warning', text: 'Invitations to a project and notices that a project was deleted are always sent, because they tell you about your access.' },
      { type: 'tip', text: 'If an email does not arrive, check your spam folder first. Then check that your email address is correct in your account.' },
    ],
  },
];
