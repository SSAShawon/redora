"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { BLOOD_GROUPS } from "@/lib/homepage-data";
import { districts, getUpazilasByDistrict } from "@/lib/bangladesh-data";
import { getRoleLabel } from "@/lib/auth-helpers";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { useRedoraDemo } from "@/components/providers/RedoraDemoProvider";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CheckIcon, InfoIcon, PencilIcon, UserIcon } from "@/components/ui/Icons";

function ProfilePageContent() {
  const {
    effectiveRole,
    displayName,
    displayEmail,
    displayBloodGroup,
    displayDistrict,
    displayUpazila,
    displayAvatarUrl,
  } = useDashboardSession();
  const { setProfileOverride } = useRedoraDemo();

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(displayName);
  const [bloodGroupInput, setBloodGroupInput] = useState(displayBloodGroup);
  const [districtIdInput, setDistrictIdInput] = useState(
    () => districts.find((d) => d.name === displayDistrict)?.id ?? ""
  );
  const [upazilaInput, setUpazilaInput] = useState(displayUpazila);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    displayAvatarUrl
  );
  const [error, setError] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const availableUpazilas = getUpazilasByDistrict(districtIdInput);

  const handleStartEdit = () => {
    setNameInput(displayName);
    setBloodGroupInput(displayBloodGroup);
    setDistrictIdInput(
      districts.find((d) => d.name === displayDistrict)?.id ?? ""
    );
    setUpazilaInput(displayUpazila);
    setAvatarPreview(displayAvatarUrl);
    setError("");
    setSavedNotice(false);
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    setError("");
  };

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file for the avatar preview.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    const selectedDistrict = districts.find((d) => d.id === districtIdInput);

    if (!nameInput.trim() || nameInput.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!bloodGroupInput) {
      setError("Please select a blood group.");
      return;
    }
    if (!selectedDistrict || !upazilaInput) {
      setError("Please select both district and upazila.");
      return;
    }

    setProfileOverride({
      name: nameInput.trim(),
      bloodGroup: bloodGroupInput,
      district: selectedDistrict.name,
      upazila: upazilaInput,
      avatarPreviewUrl: avatarPreview,
    });
    setError("");
    setEditing(false);
    setSavedNotice(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account Profile"
        title="My Profile"
        description="Your identity and email come from your authenticated Better Auth session."
        badge={<StatusBadge status={effectiveRole} />}
        actions={
          !editing ? (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B91C35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
            >
              <PencilIcon className="h-4 w-4" />
              <span>Edit Profile</span>
            </button>
          ) : null
        }
      />

      {savedNotice ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
        >
          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">
              Temporary Frontend Preview Updated (Not Saved to Database)
            </p>
            <p className="mt-0.5 leading-relaxed">
              Your profile preview has been updated locally for this browser
              session. Permanent persistence requires connecting a backend user
              profile update endpoint.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Summary Card */}
        <section className="rounded-3xl border border-[#F1D8DC] bg-white p-6 text-center shadow-xs shadow-[#8F1830]/5 lg:col-span-4">
          <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#F1D8DC] bg-[#FCEAEC] text-3xl font-bold text-[#8F1830]">
            {(editing ? avatarPreview : displayAvatarUrl) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={(editing ? avatarPreview : displayAvatarUrl) ?? ""}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : displayName ? (
              displayName.charAt(0).toUpperCase()
            ) : (
              <UserIcon className="h-10 w-10" />
            )}
          </div>

          <h2 className="mt-4 text-xl font-bold text-[#242124]">
            {displayName}
          </h2>
          <p className="mt-1 text-xs text-[#77717A]">{displayEmail}</p>

          <div className="mt-4 flex items-center justify-center gap-2">
            <StatusBadge status={effectiveRole} />
            <span className="rounded-full bg-[#B91C35] px-2.5 py-0.5 text-xs font-bold text-white">
              {displayBloodGroup}
            </span>
          </div>

          <dl className="mt-6 space-y-2 border-t border-[#F5E4E7] pt-5 text-left text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-[#77717A]">Role</dt>
              <dd className="font-semibold text-[#242124]">
                {getRoleLabel(effectiveRole)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#77717A]">District</dt>
              <dd className="font-semibold text-[#242124]">
                {displayDistrict}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#77717A]">Upazila</dt>
              <dd className="font-semibold text-[#242124]">
                {displayUpazila}
              </dd>
            </div>
          </dl>
        </section>

        {/* Details / Edit Form */}
        <section className="rounded-3xl border border-[#F1D8DC] bg-white p-6 shadow-xs shadow-[#8F1830]/5 sm:p-8 lg:col-span-8">
          <form onSubmit={handleSave} noValidate className="space-y-5">
            <div className="flex items-start gap-2.5 rounded-xl border border-[#F1D8DC] bg-[#FFF8F7] p-3.5 text-xs text-[#77717A]">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C35]" />
              <span>
                Email remains read-only for account security. Edits update a
                temporary frontend preview state until backend profile APIs are
                integrated.
              </span>
            </div>

            {editing ? (
              <div>
                <label
                  htmlFor="profile-avatar-upload"
                  className="mb-1.5 block text-sm font-medium text-[#242124]"
                >
                  Avatar Preview
                </label>
                <input
                  id="profile-avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="w-full rounded-xl border border-[#E8D5D8] px-3 py-2 text-xs text-[#77717A] file:mr-3 file:rounded-lg file:border-0 file:bg-[#FCEAEC] file:px-3 file:py-1.5 file:font-semibold file:text-[#8F1830]"
                />
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                id="profile-name"
                label="Full Name"
                required
                readOnly={!editing}
                value={editing ? nameInput : displayName}
                onChange={(e) => setNameInput(e.target.value)}
              />

              <FormInput
                id="profile-email"
                label="Email Address"
                value={displayEmail}
                readOnly
                helperText="Verified Better Auth email (read-only)."
              />

              {editing ? (
                <FormSelect
                  id="profile-blood-group"
                  label="Blood Group"
                  required
                  value={bloodGroupInput}
                  placeholderOption="Select blood group"
                  onChange={(e) => setBloodGroupInput(e.target.value)}
                  options={BLOOD_GROUPS.map((g) => ({ value: g, label: g }))}
                />
              ) : (
                <FormInput
                  id="profile-blood-group-view"
                  label="Blood Group"
                  value={displayBloodGroup}
                  readOnly
                />
              )}

              <FormInput
                id="profile-role"
                label="Workspace Role"
                value={getRoleLabel(effectiveRole)}
                readOnly
              />

              {editing ? (
                <>
                  <FormSelect
                    id="profile-district"
                    label="District"
                    required
                    value={districtIdInput}
                    placeholderOption="Select district"
                    onChange={(e) => {
                      setDistrictIdInput(e.target.value);
                      setUpazilaInput("");
                    }}
                    options={districts.map((d) => ({
                      value: d.id,
                      label: `${d.name} — ${d.bn_name}`,
                    }))}
                  />

                  <FormSelect
                    id="profile-upazila"
                    label="Upazila"
                    required
                    disabled={!districtIdInput}
                    value={upazilaInput}
                    placeholderOption={
                      districtIdInput
                        ? "Select upazila"
                        : "Select district first"
                    }
                    onChange={(e) => setUpazilaInput(e.target.value)}
                    options={availableUpazilas.map((u) => ({
                      value: u.name,
                      label: `${u.name} — ${u.bn_name}`,
                    }))}
                  />
                </>
              ) : (
                <>
                  <FormInput
                    id="profile-district-view"
                    label="District"
                    value={displayDistrict}
                    readOnly
                  />
                  <FormInput
                    id="profile-upazila-view"
                    label="Upazila"
                    value={displayUpazila}
                    readOnly
                  />
                </>
              )}
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-[#B91C35]"
              >
                {error}
              </p>
            ) : null}

            {editing ? (
              <div className="flex flex-col-reverse gap-2.5 border-t border-[#F5E4E7] pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-xl border border-[#E8D5D8] bg-white px-5 py-2.5 text-sm font-semibold text-[#242124] hover:bg-[#FFF8F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
                >
                  Save Preview Changes
                </button>
              </div>
            ) : null}
          </form>
        </section>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <DashboardLayout
      allowedRoles={["donor", "admin", "volunteer"]}
      sectionName="Profile"
    >
      <ProfilePageContent />
    </DashboardLayout>
  );
}
