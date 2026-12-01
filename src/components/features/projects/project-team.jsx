'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, Mail, UserMinus, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { OptionChip } from './option-chip';

const ROLE_OPTIONS = [
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];

const EMPTY_FORM = {
  email: '',
  role: 'viewer',
  firstName: '',
  lastName: '',
  contactNumber: '',
  personalMessage: '',
};

function RoleBadge({ role }) {
  return (
    <Badge tone="accent" className="capitalize">
      {role}
    </Badge>
  );
}

function StatusBadge({ status, linkExpired }) {
  if (status === 'active') return <Badge tone="primary">Active</Badge>;
  return <Badge tone="neutral">{linkExpired ? 'Link expired' : 'Invited'}</Badge>;
}

/**
 * Remove a team member, or cancel a pending invitation. Access ends at once;
 * the project's history stays.
 */
function RemoveMemberButton({ projectId, member }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const name = `${member.firstName} ${member.lastName}`.trim() || member.email;
  const invited = member.status === 'invited';

  async function remove() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/projects/${projectId}/members/${member._id}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.error ?? 'Could not remove this person. Please try again.');
        return;
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError('');
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" aria-label={`Remove ${name}`}>
          <UserMinus data-icon="inline-start" />
          Remove
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {invited ? `Cancel the invitation for ${name}?` : `Remove ${name} from the project?`}
          </DialogTitle>
          <DialogDescription>
            {invited
              ? 'The invitation link stops working straight away.'
              : 'They lose access to this project straight away. Their past comments, changes and the activity log stay in the project, and issues assigned to them keep their name.'}
          </DialogDescription>
        </DialogHeader>
        {error && <p className="text-destructive text-sm">{error}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>
            Keep access
          </Button>
          <Button variant="destructive" onClick={remove} disabled={busy}>
            {busy ? <Spinner className="size-3.5" /> : null}
            {invited ? 'Cancel invitation' : 'Remove from project'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Full address of an invitation link on this installation. */
function inviteUrl(token) {
  return `${window.location.origin}/invite/${token}`;
}

/** Copy text to the clipboard; resolves to true when it worked. */
const EMAIL_FAILURE_MESSAGES = {
  email_not_configured: 'Email is not set up on this server, so no email was sent.',
  app_url_not_configured: 'APP_URL is not set on this server, so no email was sent.',
  project_not_found: 'The invitation email could not be prepared for this project.',
};

/**
 * Turn the invite response's `email` result into a notice for the user.
 * @param {{ sent: boolean, reason?: string } | undefined} result
 * @param {string} address
 * @returns {{ tone: 'success' | 'warning', text: string }}
 */
function describeEmailResult(result, address) {
  if (result?.sent) {
    return { tone: 'success', text: `Invitation email sent to ${address}.` };
  }
  const reason = EMAIL_FAILURE_MESSAGES[result?.reason] ?? 'The invitation email could not be sent.';
  return { tone: 'warning', text: `${reason} Share the invitation link below instead.` };
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function MemberRow({ name, email, badges }) {
  return (
    <li className="border-border/60 flex items-center justify-between gap-3 border-b py-2.5 last:border-b-0 last:pb-0">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="bg-accent text-accent-foreground flex size-7 shrink-0 items-center justify-center rounded-full text-[0.65rem] font-semibold uppercase">
          {name.trim().charAt(0) || '?'}
        </span>
        <div className="min-w-0 space-y-0.5">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="text-muted-foreground truncate text-xs">{email}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">{badges}</div>
    </li>
  );
}

/**
 * Project team section — owner and members with an invite dialog. The
 * invite form auto-populates the member's details when the email belongs
 * to a registered platform user.
 * @param {{ projectId: string, team: {owner: object, members: object[]}, canManage: boolean }} props
 */
export function ProjectTeam({ projectId, team, canManage, isOwner = false }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [registeredHint, setRegisteredHint] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdLink, setCreatedLink] = useState(null);
  const [copied, setCopied] = useState(false);
  const [emailNotice, setEmailNotice] = useState(null);

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  };

  // Look up the email against registered users and populate the details.
  const handleEmailBlur = async () => {
    const email = form.email.trim();
    if (!email || !email.includes('@')) return;
    try {
      const response = await fetch(`/api/users/lookup?email=${encodeURIComponent(email)}`);
      const data = await response.json();
      if (response.ok && data.found) {
        setForm((current) => ({
          ...current,
          firstName: data.firstName || current.firstName,
          lastName: data.lastName || current.lastName,
          contactNumber: data.contactNumber || current.contactNumber,
        }));
        setRegisteredHint('Registered user — details populated automatically.');
      } else {
        setRegisteredHint('');
      }
    } catch {
      setRegisteredHint('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError('');
    setFieldErrors({});
    try {
      const response = await fetch(`/api/projects/${projectId}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => null);
      if (response.ok) {
        const member = data?.member;
        setEmailNotice(describeEmailResult(data?.email, member?.email ?? form.email));
        if (member?.inviteToken) {
          setCreatedLink({
            name: `${member.firstName} ${member.lastName}`.trim(),
            email: member.email,
            url: inviteUrl(member.inviteToken),
          });
          setCopied(false);
        }
        setOpen(false);
        setForm(EMPTY_FORM);
        setRegisteredHint('');
        router.refresh();
        return;
      }
      if (response.status === 400 && data?.errors) {
        setFieldErrors(data.errors);
      } else {
        setFormError(data?.error ?? 'Failed to send the invitation.');
      }
    } catch {
      setFormError('Failed to send the invitation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="shadow-project [--card-spacing:--spacing(4)]">
      <CardHeader>
        <CardTitle>Team members</CardTitle>
        <CardDescription>People with access to this project.</CardDescription>
        {canManage && (
          <CardAction>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <UserPlus data-icon="inline-start" />
                  Invite member
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-xl">
                <DialogHeader>
                  <DialogTitle>Invite a team member</DialogTitle>
                  <DialogDescription>
                    They get an email with the invitation, and an in-platform notification to accept or
                    decline. An invitation link is also created for you to share. If the email belongs to a
                    registered user, their details are filled in automatically.
                  </DialogDescription>
                </DialogHeader>
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="invite-email">Email address</Label>
                      <Input
                        id="invite-email"
                        type="email"
                        required
                        placeholder="member@company.com"
                        value={form.email}
                        onChange={setField('email')}
                        onBlur={handleEmailBlur}
                        aria-invalid={Boolean(fieldErrors.email)}
                      />
                      {fieldErrors.email ? (
                        <p className="text-destructive text-xs">{fieldErrors.email}</p>
                      ) : (
                        registeredHint && (
                          <p className="text-primary flex items-center gap-1 text-xs">
                            <Check className="size-3" />
                            {registeredHint}
                          </p>
                        )
                      )}
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <Label>Project role</Label>
                      <div className="flex gap-2">
                        {ROLE_OPTIONS.map((option) => (
                          <OptionChip
                            key={option.value}
                            label={option.label}
                            selected={form.role === option.value}
                            onToggle={() => setForm((current) => ({ ...current, role: option.value }))}
                          />
                        ))}
                      </div>
                      <p className="text-muted-foreground text-xs">
                        Editors can update the project; viewers have read-only access.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="invite-first-name">First name</Label>
                      <Input
                        id="invite-first-name"
                        required
                        value={form.firstName}
                        onChange={setField('firstName')}
                        aria-invalid={Boolean(fieldErrors.firstName)}
                      />
                      {fieldErrors.firstName && (
                        <p className="text-destructive text-xs">{fieldErrors.firstName}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="invite-last-name">Last name</Label>
                      <Input
                        id="invite-last-name"
                        required
                        value={form.lastName}
                        onChange={setField('lastName')}
                        aria-invalid={Boolean(fieldErrors.lastName)}
                      />
                      {fieldErrors.lastName && (
                        <p className="text-destructive text-xs">{fieldErrors.lastName}</p>
                      )}
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="invite-contact">Contact number</Label>
                      <Input
                        id="invite-contact"
                        type="tel"
                        required
                        placeholder="+94 77 123 4567"
                        value={form.contactNumber}
                        onChange={setField('contactNumber')}
                        aria-invalid={Boolean(fieldErrors.contactNumber)}
                      />
                      {fieldErrors.contactNumber && (
                        <p className="text-destructive text-xs">{fieldErrors.contactNumber}</p>
                      )}
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="invite-message">Personal message (optional)</Label>
                      <Textarea
                        id="invite-message"
                        rows={3}
                        placeholder="A short note the member will see with the invitation…"
                        value={form.personalMessage}
                        onChange={setField('personalMessage')}
                      />
                    </div>
                  </div>

                  {formError && <p className="text-destructive text-sm">{formError}</p>}

                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Spinner className="size-3.5" />
                          Sending…
                        </>
                      ) : (
                        <>
                          <Mail data-icon="inline-start" />
                          Send invitation
                        </>
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {emailNotice ? (
          <div
            role="status"
            className={
              emailNotice.tone === 'success'
                ? 'border-primary/30 bg-primary/5 text-foreground flex items-start justify-between gap-3 rounded-lg border p-3 text-sm'
                : 'flex items-start justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900'
            }
          >
            <p className="flex items-start gap-2">
              {emailNotice.tone === 'success' ? (
                <Mail className="text-primary mt-0.5 size-4 shrink-0" />
              ) : null}
              <span>{emailNotice.text}</span>
            </p>
            <Button variant="ghost" size="sm" onClick={() => setEmailNotice(null)}>
              Dismiss
            </Button>
          </div>
        ) : null}
        {createdLink ? (
          <div className="bg-accent/50 border-primary/30 space-y-2 rounded-lg border p-3">
            <p className="text-sm font-medium">Invitation link for {createdLink.name || createdLink.email}</p>
            <p className="text-muted-foreground text-xs">
              Share this link. It only works when they sign in with {createdLink.email}, and it expires in 14
              days. Anyone who opens it while signed in with that address can join the project.
            </p>
            <div className="flex items-center gap-2">
              <Input
                readOnly
                value={createdLink.url}
                aria-label="Invitation link"
                onFocus={(event) => event.target.select()}
                className="font-mono text-xs"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={async () => setCopied(await copyText(createdLink.url))}
              >
                {copied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setCreatedLink(null)}>
              Dismiss
            </Button>
          </div>
        ) : null}
        <ul className="space-y-0">
          <MemberRow
            name={`${team.owner.firstName} ${team.owner.lastName}`.trim() || 'Project owner'}
            email={team.owner.email || '—'}
            badges={<RoleBadge role="owner" />}
          />
          {team.members.map((member) => (
            <MemberRow
              key={member._id}
              name={`${member.firstName} ${member.lastName}`.trim()}
              email={member.email}
              badges={
                <>
                  <RoleBadge role={member.role} />
                  <StatusBadge
                    status={member.status}
                    linkExpired={canManage && member.status === 'invited' && !member.inviteToken}
                  />
                  {canManage && (isOwner || member.role === 'viewer') ? (
                    <RemoveMemberButton projectId={projectId} member={member} />
                  ) : null}
                  {canManage && member.inviteToken ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyText(inviteUrl(member.inviteToken))}
                      aria-label={`Copy invitation link for ${member.firstName} ${member.lastName}`}
                    >
                      <Copy data-icon="inline-start" />
                      Copy link
                    </Button>
                  ) : null}
                </>
              }
            />
          ))}
          {team.members.length === 0 && (
            <li className="text-muted-foreground py-2.5 text-sm">
              No additional members yet. Invite teammates to collaborate on this project.
            </li>
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
