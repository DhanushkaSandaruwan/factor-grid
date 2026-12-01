'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { findSimilarTitles } from '@/lib/duplicates';
import { Plus, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { OptionChip } from '@/components/features/projects/option-chip';

/**
 * Dialog for adding a new issue to a project, or editing an existing one
 * when `issue` is provided. Pass `open`/`onOpenChange` to control it
 * externally (used by the Edit buttons in the details column).
 *
 * When creating, the form can start from a saved template, and the current
 * fields can be saved as a new template.
 *
 * @param {{ projectId: string, projectPackages: { _id: string, packageId: string, description: string }[], nextIssueId: string, existingSources?: string[], existingStandards?: string[], onIssueCreated?: (issue: object) => void, issue?: object, onIssueUpdated?: (issue: object) => void, open?: boolean, onOpenChange?: (open: boolean) => void }} props
 */
export function AddIssueDialog({
  projectId,
  projectPackages,
  nextIssueId,
  existingSources = [],
  existingStandards = [],
  existingIssues = [],
  onIssueCreated,
  issue,
  onIssueUpdated,
  open,
  onOpenChange,
}) {
  const isEdit = Boolean(issue);
  const sourceListId = useId();
  const standardsListId = useId();
  const formRef = useRef(null);
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = isControlled ? open : internalOpen;
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [selectedPackages, setSelectedPackages] = useState([]);

  // Templates (create only). `seed` holds the values a chosen template fills
  // in; changing its key remounts the uncontrolled inputs with those values.
  const [templates, setTemplates] = useState([]);
  const [templateId, setTemplateId] = useState('');
  const [seed, setSeed] = useState({ key: 0, values: {} });
  const [templateName, setTemplateName] = useState('');
  const [templateError, setTemplateError] = useState('');
  const [templateBusy, setTemplateBusy] = useState(false);
  const [titleText, setTitleText] = useState('');
  const similar = useMemo(
    () => (isEdit ? [] : findSimilarTitles(titleText, existingIssues)),
    [isEdit, titleText, existingIssues],
  );

  // Pre-fill package selection (and clear stale errors) each time the
  // dialog opens.
  useEffect(() => {
    if (!isOpen) return;
    setSelectedPackages(
      isEdit
        ? (issue?.packages ?? []).map((p) => (typeof p === 'object' ? p._id : p))
        : []
    );
    setErrors({});
  }, [isOpen, isEdit, issue]);

  // Load the project's templates when the create dialog opens.
  useEffect(() => {
    if (!isOpen || isEdit) return;
    let active = true;
    fetch(`/api/projects/${projectId}/issue-templates`)
      .then((res) => res.json())
      .then((data) => active && setTemplates(data.templates ?? []))
      .catch(() => active && setTemplates([]));
    return () => {
      active = false;
    };
  }, [isOpen, isEdit, projectId]);

  function togglePackage(id) {
    setSelectedPackages((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  function handleOpenChange(next) {
    if (isControlled) onOpenChange?.(next);
    else setInternalOpen(next);
    if (!next) {
      setTemplateId('');
      setTemplateName('');
      setTemplateError('');
      setSeed({ key: 0, values: {} });
    }
  }

  /** Initial value of a text field: from the issue when editing, else from the chosen template. */
  function initial(field) {
    if (isEdit) {
      const value = issue?.[field];
      return Array.isArray(value) ? value.join(', ') : (value ?? '');
    }
    const value = seed.values[field];
    return Array.isArray(value) ? value.join(', ') : (value ?? '');
  }

  function applyTemplate(id) {
    setTemplateId(id);
    setTemplateError('');
    const template = templates.find((t) => t._id === id);
    setSeed((prev) => ({ key: prev.key + 1, values: template ?? {} }));
    setTitleText(template?.title ?? '');
  }

  async function saveTemplate() {
    const name = templateName.trim();
    const form = formRef.current;
    if (!name || !form) {
      setTemplateError('Enter a name for the template.');
      return;
    }
    setTemplateBusy(true);
    setTemplateError('');
    try {
      const res = await fetch(`/api/projects/${projectId}/issue-templates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          title: form.title.value.trim(),
          source: form.source.value.trim(),
          description: form.description.value.trim(),
          consequences: form.consequences.value.trim(),
          standards: form.standards.value,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTemplateError(data.errors?.name ?? data.errors?.standards ?? data.error ?? 'Could not save the template.');
        return;
      }
      setTemplates((prev) => [...prev, data.template].sort((a, b) => a.name.localeCompare(b.name)));
      setTemplateId(data.template._id);
      setTemplateName('');
    } catch {
      setTemplateError('Could not save the template.');
    } finally {
      setTemplateBusy(false);
    }
  }

  async function deleteSelectedTemplate() {
    if (!templateId) return;
    setTemplateBusy(true);
    setTemplateError('');
    try {
      const res = await fetch(`/api/projects/${projectId}/issue-templates/${templateId}`, { method: 'DELETE' });
      if (!res.ok) {
        setTemplateError('Could not delete the template.');
        return;
      }
      setTemplates((prev) => prev.filter((t) => t._id !== templateId));
      setTemplateId('');
      setSeed({ key: 0, values: {} });
    } catch {
      setTemplateError('Could not delete the template.');
    } finally {
      setTemplateBusy(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const form = e.currentTarget;
    const body = {
      title: form.title.value.trim(),
      source: form.source.value.trim(),
      packageIds: selectedPackages,
      standards: form.standards.value,
      description: form.description.value.trim(),
      consequences: form.consequences.value.trim(),
    };

    try {
      const res = await fetch(
        isEdit
          ? `/api/projects/${projectId}/issues/${issue._id}`
          : `/api/projects/${projectId}/issues`,
        {
          method: isEdit ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrors(
          data.errors ?? {
            _form: isEdit ? 'Failed to update issue.' : 'Failed to create issue.',
          }
        );
        setLoading(false);
        return;
      }

      handleOpenChange(false);
      setSelectedPackages([]);
      if (isEdit) onIssueUpdated?.(data.issue);
      else onIssueCreated?.(data.issue);
    } catch {
      setErrors({ _form: 'Failed to save issue. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {!isControlled && (
        <DialogTrigger asChild>
          <Button size="sm" className="gap-1.5">
            <Plus data-icon="inline-start" />
            New Issue
          </Button>
        </DialogTrigger>
      )}

      <DialogContent
        title={isEdit ? 'Edit Issue' : 'Register New Issue'}
        description={
          isEdit
            ? `Editing ${issue.issueId}`
            : `Issue ID is auto-assigned — prefix: ${nextIssueId.split('-')[0]}`
        }
      >
        {/* Template picker (create only). Changing the key remounts the form with the template's values. */}
        {!isEdit && (
          <div className="space-y-1.5">
            <Label htmlFor="issue-template">Start from a template</Label>
            <div className="flex items-center gap-2">
              <Select
                id="issue-template"
                size="sm"
                wrapperClassName="flex-1"
                value={templateId}
                disabled={templateBusy}
                onChange={(e) => applyTemplate(e.target.value)}
              >
                <option value="">{templates.length ? 'No template' : 'No templates saved yet'}</option>
                {templates.map((template) => (
                  <option key={template._id} value={template._id}>
                    {template.name}
                  </option>
                ))}
              </Select>
              {templateId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={deleteSelectedTemplate}
                  disabled={templateBusy}
                  aria-label="Delete this template"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              )}
            </div>
          </div>
        )}

        <form key={seed.key} ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          {/* Issue ID (auto-assigned when creating, fixed when editing) */}
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Issue ID
            </span>
            <span className="font-mono text-sm font-semibold text-foreground">
              {isEdit ? issue.issueId : (nextIssueId || '—')}
            </span>
          </div>

          {/* Source */}
          <div className="space-y-1.5">
            <Label htmlFor="issue-source">Source</Label>
            <Input
              id="issue-source"
              name="source"
              list={sourceListId}
              autoComplete="off"
              defaultValue={initial('source')}
              placeholder="Type a source or pick an existing one"
              maxLength={200}
            />
            <datalist id={sourceListId}>
              {existingSources.map((source) => (
                <option key={source} value={source} />
              ))}
            </datalist>
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="issue-title">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="issue-title"
              name="title"
              defaultValue={initial('title')}
              onChange={(e) => setTitleText(e.target.value)}
              placeholder="Brief description of the issue"
              required
              maxLength={200}
            />
            {errors.title && (
              <p className="text-destructive text-xs">{errors.title}</p>
            )}
            {similar.length > 0 && (
              <p role="note" className="rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900">
                Similar issue{similar.length > 1 ? 's' : ''} already registered:{' '}
                {similar.map((issue, index) => (
                  <span key={issue.issueId}>
                    {index > 0 ? ', ' : ''}
                    <span className="font-mono font-semibold">{issue.issueId}</span> {issue.title}
                  </span>
                ))}
                . Check them before creating a duplicate.
              </p>
            )}
          </div>

          {/* Packages */}
          {projectPackages.length > 0 && (
            <div className="space-y-2">
              <Label>Related Packages</Label>
              <div className="flex flex-wrap gap-1.5">
                {projectPackages.map((pkg) => (
                  <OptionChip
                    key={pkg._id}
                    label={pkg.packageId}
                    selected={selectedPackages.includes(pkg._id)}
                    onToggle={() => togglePackage(pkg._id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="issue-description">Description</Label>
            <Textarea
              id="issue-description"
              name="description"
              defaultValue={initial('description')}
              placeholder="Detailed description of the issue…"
              rows={3}
              maxLength={4000}
            />
          </div>

          {/* Consequences */}
          <div className="space-y-1.5">
            <Label htmlFor="issue-consequences">Consequences</Label>
            <Textarea
              id="issue-consequences"
              name="consequences"
              defaultValue={initial('consequences')}
              placeholder="What consequences may result from this issue…"
              rows={2}
              maxLength={2000}
            />
          </div>

          {/* Standards */}
          <div className="space-y-1.5">
            <Label htmlFor="issue-standards">Standards</Label>
            <Input
              id="issue-standards"
              name="standards"
              list={standardsListId}
              autoComplete="off"
              defaultValue={initial('standards')}
              placeholder="e.g. ISO 9241-210 §6.2, MIL-STD-1472 5.4.2"
              aria-invalid={Boolean(errors.standards)}
            />
            <datalist id={standardsListId}>
              {existingStandards.map((standard) => (
                <option key={standard} value={standard} />
              ))}
            </datalist>
            {errors.standards ? (
              <p className="text-destructive text-xs">{errors.standards}</p>
            ) : (
              <p className="text-muted-foreground text-xs">Separate several with commas.</p>
            )}
          </div>

          {/* Save the current fields as a template (create only) */}
          {!isEdit && (
            <div className="border-border/70 space-y-1.5 rounded-lg border border-dashed p-3">
              <Label htmlFor="issue-template-name" className="text-xs">
                Save these fields as a template
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="issue-template-name"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="Template name"
                  maxLength={100}
                />
                <Button type="button" variant="outline" size="sm" onClick={saveTemplate} disabled={templateBusy}>
                  Save
                </Button>
              </div>
              {templateError && <p className="text-destructive text-xs">{templateError}</p>}
            </div>
          )}

          {errors._form && (
            <p className="text-destructive text-sm">{errors._form}</p>
          )}

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner className="size-3.5" />
                  {isEdit ? 'Saving…' : 'Creating…'}
                </>
              ) : isEdit ? (
                'Save Changes'
              ) : (
                'Create Issue'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
