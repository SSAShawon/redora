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
import { Modal } from "@/components/ui/Modal";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import {
  CheckIcon,
  EyeIcon,
  InfoIcon,
  MegaphoneIcon,
  PencilIcon,
  PlusCircleIcon,
  TrashIcon,
} from "@/components/ui/Icons";

function ContentManagementContent() {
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
  const [feedback, setFeedback] = useState("");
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
      setFeedback(`Updated announcement "${title.trim()}" in demo state.`);
    } else {
      addAnnouncement({
        title: title.trim(),
        summary: summary.trim(),
        audience,
        status,
      });
      setFeedback(`Added announcement "${title.trim()}" to demo state.`);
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
          <Link
            href="/"
            className="rounded-xl border border-[#E8D5D8] bg-white px-4 py-2 text-xs font-semibold text-[#242124] hover:border-[#B91C35] hover:text-[#8F1830]"
          >
            View Live Homepage
          </Link>
        }
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-[#F1D8DC] bg-white p-4 text-xs text-[#77717A]"
      >
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C35]" />
        <p>
          Changes made here update local frontend demo state immediately (such
          as which pending requests are highlighted in the homepage Featured
          Requests section during this session) until CMS APIs are connected.
        </p>
      </div>

      {feedback ? (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <span className="flex items-center gap-2">
            <CheckIcon className="h-4 w-4 text-emerald-700" />
            {feedback}
          </span>
          <button
            type="button"
            onClick={() => setFeedback("")}
            className="font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Homepage Overview & Featured Requests Selector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="min-w-0 rounded-2xl border border-[#F1D8DC] bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-[#242124]">
            Homepage Content Overview
          </h2>
          <p className="mt-1 text-xs text-[#77717A]">
            Summary of active sections configured on REDORA&apos;s public landing
            page.
          </p>

          <dl className="mt-5 space-y-3 text-xs">
            <div className="rounded-xl border border-[#F5E4E7] bg-[#FFF8F7] p-3.5">
              <dt className="font-semibold text-[#8F1830]">Hero Headline</dt>
              <dd className="mt-1 text-[#242124]">
                Be Someone&apos;s Reason to Live.
              </dd>
            </div>
            <div className="rounded-xl border border-[#F5E4E7] bg-[#FFF8F7] p-3.5">
              <dt className="font-semibold text-[#8F1830]">Tagline</dt>
              <dd className="mt-1 text-[#242124]">Every Drop. A New Hope.</dd>
            </div>
            <div className="rounded-xl border border-[#F5E4E7] bg-[#FFF8F7] p-3.5">
              <dt className="font-semibold text-[#8F1830]">
                Featured Requests Selected
              </dt>
              <dd className="mt-1 text-[#242124]">
                {pendingRequests.filter((r) => r.featured).length} pending
                request(s) highlighted
              </dd>
            </div>
          </dl>
        </section>

        <section className="min-w-0 rounded-2xl border border-[#F1D8DC] bg-white p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-[#242124]">
            Featured Donation Requests Selection
          </h2>
          <p className="mt-1 text-xs text-[#77717A]">
            Toggle which pending requests appear first on the homepage (up to 3
            are displayed).
          </p>

          <ul className="mt-4 divide-y divide-[#F5E4E7]">
            {pendingRequests.map((req) => (
              <li
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 min-w-10 items-center justify-center rounded-lg bg-[#B91C35] px-2 text-xs font-bold text-white">
                    {req.bloodGroup}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#242124]">
                      {req.recipientName}
                    </p>
                    <p className="text-xs text-[#77717A]">
                      {req.hospitalName} • {req.district}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    toggleFeaturedRequest(req.id);
                    setFeedback(
                      `${
                        req.featured ? "Removed" : "Selected"
                      } "${req.recipientName}" for homepage featured display (demo state).`
                    );
                  }}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    req.featured
                      ? "bg-[#8F1830] text-white hover:bg-[#B91C35]"
                      : "border border-[#E8D5D8] bg-[#FFF8F7] text-[#242124] hover:border-[#B91C35]"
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
          className="min-w-0 rounded-2xl border border-[#F1D8DC] bg-white p-6 space-y-4 lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <PlusCircleIcon className="h-5 w-5 text-[#B91C35]" />
            <h2 className="text-lg font-bold text-[#242124]">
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
              className="mb-1.5 block text-sm font-medium text-[#242124]"
            >
              Summary <span className="text-[#B91C35]">*</span>
            </label>
            <textarea
              id="ann-summary"
              rows={3}
              required
              placeholder="Write a concise announcement message..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-xl border border-[#E8D5D8] bg-white px-4 py-2.5 text-sm text-[#242124] outline-none focus:border-[#B91C35] focus:ring-2 focus:ring-[#FCEAEC]"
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
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-[#B91C35]">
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8D5D8] bg-white px-4 py-2.5 text-xs font-semibold text-[#242124] hover:border-[#B91C35] hover:text-[#8F1830]"
            >
              <EyeIcon className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>

            <button
              type="submit"
              className="flex-1 rounded-xl bg-[#B91C35] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#8F1830]"
            >
              {editingId ? "Update Announcement" : "Save Announcement (Demo)"}
            </button>

            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-[#E8D5D8] px-3 py-2.5 text-xs font-semibold text-[#77717A] hover:bg-[#FFF8F7]"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        <section className="min-w-0 rounded-2xl border border-[#F1D8DC] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#242124]">
              Announcements List (Demo)
            </h2>
            <span className="text-xs text-[#77717A]">
              {announcements.length} item{announcements.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {announcements.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[#F5E4E7] bg-[#FFF8F7]/50 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-[#242124]">
                        {item.title}
                      </h3>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="mt-1 text-xs text-[#77717A]">
                      Audience: {item.audience} • Updated {item.updatedAt}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#F1D8DC] bg-white px-2.5 py-1 text-xs font-medium text-[#242124] hover:border-[#B91C35]"
                    >
                      <EyeIcon className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditStart(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#F1D8DC] bg-white px-2.5 py-1 text-xs font-medium text-[#242124] hover:border-[#B91C35]"
                    >
                      <PencilIcon className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingItem(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50/70 px-2.5 py-1 text-xs font-medium text-[#B91C35] hover:bg-[#B91C35] hover:text-white"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[#242124]/85">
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
            <div className="rounded-2xl border border-[#F1D8DC] bg-[#FFF8F7] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8F1830]">
                  <MegaphoneIcon className="h-4 w-4 text-[#B91C35]" />
                  <span>{previewItem.audience}</span>
                </span>
                <StatusBadge status={previewItem.status} />
              </div>
              <h3 className="mt-3 text-lg font-bold text-[#242124]">
                {previewItem.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#77717A]">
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
            setFeedback(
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
