"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type {
  AnnouncementAudience,
  AnnouncementStatus,
  DemoAnnouncement,
} from "@/lib/mock-data/announcements";
import { useRedoraDemo } from "@/components/providers/RedoraDemoProvider";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastProvider";
import { Modal } from "@/components/ui/Modal";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import {
  EyeIcon,
  InfoIcon,
  MegaphoneIcon,
  PencilIcon,
  PlusCircleIcon,
  TrashIcon,
} from "@/components/ui/Icons";

function ContentManagementContent() {
  const toast = useToast();
  const {
    requests,
    toggleFeaturedRequest,
    announcements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useRedoraDemo();

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [audience, setAudience] =
    useState<AnnouncementAudience>("All Visitors");
  const [status, setStatus] = useState<AnnouncementStatus>("Draft");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [previewItem, setPreviewItem] = useState<DemoAnnouncement | null>(null);
  const [deletingItem, setDeletingItem] = useState<DemoAnnouncement | null>(
    null
  );

  const pendingRequests = requests.filter((r) => r.status === "pending");

  const resetForm = () => {
    setTitle("");
    setSummary("");
    setAudience("All Visitors");
    setStatus("Draft");
    setEditingId(null);
    setFormError("");
  };

  const handleEditStart = (item: DemoAnnouncement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSummary(item.summary);
    setAudience(item.audience);
    setStatus(item.status);
    setFormError("");
  };

  const handleSaveAnnouncement = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || title.trim().length < 4) {
      setFormError("Announcement title must be at least 4 characters.");
      return;
    }
    if (!summary.trim() || summary.trim().length < 10) {
      setFormError("Announcement summary must be at least 10 characters.");
      return;
    }

    if (editingId) {
      updateAnnouncement(editingId, {
        title: title.trim(),
        summary: summary.trim(),
        audience,
        status,
      });
      toast.success(
        "Announcement updated",
        `Updated announcement "${title.trim()}" in demo state.`
      );
    } else {
      addAnnouncement({
        title: title.trim(),
        summary: summary.trim(),
        audience,
        status,
      });
      toast.success(
        "Announcement created",
        `Added announcement "${title.trim()}" to demo state.`
      );
    }

    resetForm();
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Admin Content Studio"
        title="Content & Announcements Management"
        description="Review homepage structure, curate featured pending requests, and manage announcements with pre-publish previews in local demo state."
        actions={
          <Link href="/" className="btn btn-secondary">
            View Live Homepage
          </Link>
        }
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-mist bg-white px-4 py-3.5 text-xs text-muted"
      >
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
        <p>
          Changes made here update local frontend demo state immediately (such
          as which pending requests are highlighted in the homepage Featured
          Requests section during this session) until CMS APIs are connected.
        </p>
      </div>

      {/* Homepage Overview & Featured Requests Selector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="card min-w-0 p-6 lg:col-span-5">
          <h2 className="display-heading text-lg">
            Homepage Content Overview
          </h2>
          <p className="mt-1 text-xs text-muted">
            Summary of active sections configured on REDORA&apos;s public landing
            page.
          </p>

          <dl className="mt-5 space-y-3 text-xs">
            <div className="rounded-xl border border-mist-soft bg-ivory p-3.5">
              <dt className="font-semibold text-burgundy">Hero Headline</dt>
              <dd className="mt-1 text-ink">
                Be Someone&apos;s Reason to Live.
              </dd>
            </div>
            <div className="rounded-xl border border-mist-soft bg-ivory p-3.5">
              <dt className="font-semibold text-burgundy">Tagline</dt>
              <dd className="mt-1 text-ink">Every Drop. A New Hope.</dd>
            </div>
            <div className="rounded-xl border border-mist-soft bg-ivory p-3.5">
              <dt className="font-semibold text-burgundy">
                Featured Requests Selected
              </dt>
              <dd className="mt-1 text-ink">
                {pendingRequests.filter((r) => r.featured).length} pending
                request(s) highlighted
              </dd>
            </div>
          </dl>
        </section>

        <section className="card min-w-0 p-6 lg:col-span-7">
          <h2 className="display-heading text-lg">
            Featured Donation Requests Selection
          </h2>
          <p className="mt-1 text-xs text-muted">
            Toggle which pending requests appear first on the homepage (up to 3
            are displayed).
          </p>

          <ul className="mt-4 divide-y divide-mist-soft">
            {pendingRequests.map((req) => (
              <li
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 min-w-10 items-center justify-center rounded-lg bg-crimson px-2 font-mono text-xs font-bold text-white">
                    {req.bloodGroup}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {req.recipientName}
                    </p>
                    <p className="text-xs text-muted">
                      {req.hospitalName} • {req.district}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    toggleFeaturedRequest(req.id);
                    toast.success(
                      req.featured
                        ? "Removed from featured"
                        : "Set as featured",
                      `${
                        req.featured ? "Removed" : "Selected"
                      } "${req.recipientName}" for homepage featured display (demo state).`
                    );
                  }}
                  className={`btn btn-sm ${
                    req.featured ? "btn-primary" : "btn-secondary"
                  }`}
                >
                  {req.featured ? "Featured on Home" : "Set Featured"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Announcements Manager */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveAnnouncement}
          noValidate
          className="card min-w-0 p-6 space-y-4 lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-crimson">
              <PlusCircleIcon className="h-5 w-5" />
            </span>
            <h2 className="display-heading text-lg">
              {editingId ? "Edit Announcement" : "Create Announcement"}
            </h2>
          </div>

          <FormInput
            id="ann-title"
            label="Announcement Title"
            required
            placeholder="e.g., Monsoon Blood Drive Schedule"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div>
            <label
              htmlFor="ann-summary"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Summary <span className="text-crimson">*</span>
            </label>
            <textarea
              id="ann-summary"
              rows={3}
              required
              placeholder="Write a concise announcement message..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="input-field resize-y"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect
              id="ann-audience"
              label="Audience"
              value={audience}
              onChange={(e) =>
                setAudience(e.target.value as AnnouncementAudience)
              }
              options={[
                { value: "All Visitors", label: "All Visitors" },
                { value: "Donors", label: "Donors" },
                { value: "Volunteers", label: "Volunteers" },
              ]}
            />

            <FormSelect
              id="ann-status"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as AnnouncementStatus)}
              options={[
                { value: "Draft", label: "Draft" },
                { value: "Published", label: "Published" },
              ]}
            />
          </div>

          {formError ? (
            <p role="alert" className="text-xs font-medium text-crimson">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={() =>
                setPreviewItem({
                  id: editingId ?? "preview",
                  title: title.trim() || "Untitled Announcement",
                  summary:
                    summary.trim() || "Enter a summary to preview content.",
                  audience,
                  status,
                  updatedAt: "Preview",
                })
              }
              className="btn btn-secondary"
            >
              <EyeIcon className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>

            <button type="submit" className="btn btn-primary flex-1">
              {editingId ? "Update Announcement" : "Save Announcement (Demo)"}
            </button>

            {editingId ? (
              <button type="button" onClick={resetForm} className="btn btn-ghost">
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        <section className="card min-w-0 p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="display-heading text-lg">
              Announcements List (Demo)
            </h2>
            <span className="font-mono text-[0.6875rem] tracking-wider text-muted uppercase">
              {announcements.length} item{announcements.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {announcements.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-mist-soft bg-ivory/50 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-ink">
                        {item.title}
                      </h3>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      Audience: {item.audience} • Updated {item.updatedAt}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      title="Preview announcement"
                      className="btn btn-secondary btn-sm"
                    >
                      <EyeIcon className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditStart(item)}
                      title="Edit announcement"
                      className="btn btn-secondary btn-sm"
                    >
                      <PencilIcon className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingItem(item)}
                      title="Delete announcement"
                      className="btn btn-danger btn-sm"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-ink/85">
                  {item.summary}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title="Announcement Preview"
        description="Pre-publish banner preview (Demo)"
      >
        {previewItem ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-mist bg-ivory p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy">
                  <MegaphoneIcon className="h-4 w-4 text-crimson" />
                  <span>{previewItem.audience}</span>
                </span>
                <StatusBadge status={previewItem.status} />
              </div>
              <h3 className="font-display mt-3 text-lg font-semibold text-ink">
                {previewItem.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {previewItem.summary}
              </p>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmationModal
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        title="Delete Announcement"
        message={
          deletingItem
            ? `Are you sure you want to remove "${deletingItem.title}" from local demo state?`
            : ""
        }
        confirmLabel="Delete Announcement"
        onConfirm={() => {
          if (deletingItem) {
            deleteAnnouncement(deletingItem.id);
            if (editingId === deletingItem.id) resetForm();
            toast.success(
              "Announcement deleted",
              `Deleted announcement "${deletingItem.title}" from demo state.`
            );
          }
        }}
      />
    </div>
  );
}

export default function ContentManagementPage() {
  return (
    <DashboardLayout
      allowedRoles={["admin"]}
      sectionName="Content Management"
    >
      <ContentManagementContent />
    </DashboardLayout>
  );
}
