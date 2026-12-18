
"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { BLOOD_GROUPS } from "@/lib/homepage-data";
import { districts, getUpazilasByDistrict } from "@/lib/bangladesh-data";
import { getRoleLabel } from "@/lib/auth-helpers";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { authClient } from "@/lib/auth-client";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  CheckIcon,
  InfoIcon,
  PencilIcon,
  UserIcon,
} from "@/components/ui/Icons";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface ProfileData {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  status: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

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

  const { refetch } = authClient.useSession();

  const [profile, setProfile] = useState<ProfileData | null>(null);

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [nameInput, setNameInput] = useState(displayName);
  const [bloodGroupInput, setBloodGroupInput] =
    useState(displayBloodGroup);

  const [districtIdInput, setDistrictIdInput] = useState(
    () => districts.find((d) => d.name === displayDistrict)?.id ?? ""
  );

  const [upazilaInput, setUpazilaInput] = useState(displayUpazila);

  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    displayAvatarUrl
  );

  const [error, setError] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const currentName = profile?.name ?? displayName;
  const currentEmail = profile?.email ?? displayEmail;
  const currentBloodGroup =
    profile?.bloodGroup || displayBloodGroup;
  const currentDistrict = profile?.district ?? displayDistrict;
  const currentUpazila = profile?.upazila ?? displayUpazila;
  const currentAvatar = profile?.image ?? displayAvatarUrl;

  const availableUpazilas = getUpazilasByDistrict(districtIdInput);

  // Load the latest profile from the backend.
  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/api/profile`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load your profile."
          );
        }

        if (!isMounted) return;

        const data: ProfileData = result.data;

        setProfile(data);
        setNameInput(data.name || "");
        setBloodGroupInput(data.bloodGroup || "");

        setDistrictIdInput(
          districts.find((d) => d.name === data.district)?.id ?? ""
        );

        setUpazilaInput(data.upazila || "");
        setAvatarPreview(data.image ?? null);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your profile."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleStartEdit = () => {
    setNameInput(currentName);
    setBloodGroupInput(currentBloodGroup);

    setDistrictIdInput(
      districts.find((d) => d.name === currentDistrict)?.id ?? ""
    );

    setUpazilaInput(currentUpazila);
    setAvatarPreview(currentAvatar);
    setError("");
    setSavedNotice(false);
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    setError("");
    setAvatarPreview(currentAvatar);
  };

  const handleAvatarChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarPreview(reader.result);
        setError("");
      }
    };

    reader.readAsDataURL(file);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();

    const selectedDistrict = districts.find(
      (d) => d.id === districtIdInput
    );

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

    setSaving(true);
    setError("");
    setSavedNotice(false);

    try {
      const response = await fetch(`${API_URL}/api/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: nameInput.trim(),
          bloodGroup: bloodGroupInput,
          district: selectedDistrict.name,
          upazila: upazilaInput,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update your profile."
        );
      }

      const updatedProfile: ProfileData = result.data;

      setProfile(updatedProfile);

      // Refresh Better Auth session so other dashboard components
      // receive the updated user information.
      try {
        await refetch();
      } catch {
        // The profile is already saved in the backend.
      }

      setNameInput(updatedProfile.name);
      setBloodGroupInput(updatedProfile.bloodGroup);

      setDistrictIdInput(
        districts.find((d) => d.name === updatedProfile.district)?.id ?? ""
      );

      setUpazilaInput(updatedProfile.upazila);

      setEditing(false);
      setSavedNotice(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account Profile"
        title="My Profile"
        description="Manage your personal information and account details."
        badge={<StatusBadge status={effectiveRole} />}
        actions={
          !editing ? (
            <button
              type="button"
              onClick={handleStartEdit}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B91C35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830] disabled:cursor-not-allowed disabled:opacity-50"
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
          className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-xs text-green-900"
        >
          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
          <div>
            <p className="font-bold">
              Profile Updated Successfully!
            </p>
            <p className="mt-0.5 leading-relaxed">
              Your profile information has been saved to the database.
              Your dashboard session has also been refreshed.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Summary Card */}
        <section className="rounded-3xl border border-[#F1D8DC] bg-white p-6 text-center shadow-xs shadow-[#8F1830]/5 lg:col-span-4">
          <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#F1D8DC] bg-[#FCEAEC] text-3xl font-bold text-[#8F1830]">
            {(editing ? avatarPreview : currentAvatar) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={(editing ? avatarPreview : currentAvatar) ?? ""}
                alt={currentName}
                className="h-full w-full object-cover"
              />
            ) : currentName ? (
              currentName.charAt(0).toUpperCase()
            ) : (
              <UserIcon className="h-10 w-10" />
            )}
          </div>

          <h2 className="mt-4 text-xl font-bold text-[#242124]">
            {currentName}
          </h2>

          <p className="mt-1 text-xs text-[#77717A]">
            {currentEmail}
          </p>

          <div className="mt-4 flex items-center justify-center gap-2">
            <StatusBadge status={effectiveRole} />
            <span className="rounded-full bg-[#B91C35] px-2.5 py-0.5 text-xs font-bold text-white">
              {currentBloodGroup}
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
                {currentDistrict}
              </dd>
            </div>

            <div className="flex justify-between gap-2">
              <dt className="text-[#77717A]">Upazila</dt>
              <dd className="font-semibold text-[#242124]">
                {currentUpazila}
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
                Email and Workspace Role are read-only. Your name,
                blood group, district and upazila are saved directly
                to your account.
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

                <p className="mt-1.5 text-xs text-[#77717A]">
                  Avatar changes are preview-only. Permanent avatar
                  upload is not configured yet.
                </p>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                id="profile-name"
                label="Full Name"
                required
                readOnly={!editing}
                value={editing ? nameInput : currentName}
                onChange={(e) => setNameInput(e.target.value)}
              />

              <FormInput
                id="profile-email"
                label="Email Address"
                value={currentEmail}
                readOnly
                helperText="Better Auth email (read-only)."
              />

              {editing ? (
                <FormSelect
                  id="profile-blood-group"
                  label="Blood Group"
                  required
                  value={bloodGroupInput}
                  placeholderOption="Select blood group"
                  onChange={(e) =>
                    setBloodGroupInput(e.target.value)
                  }
                  options={BLOOD_GROUPS.map((g) => ({
                    value: g,
                    label: g,
                  }))}
                />
              ) : (
                <FormInput
                  id="profile-blood-group-view"
                  label="Blood Group"
                  value={currentBloodGroup}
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
                    onChange={(e) =>
                      setUpazilaInput(e.target.value)
                    }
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
                    value={currentDistrict}
                    readOnly
                  />

                  <FormInput
                    id="profile-upazila-view"
                    label="Upazila"
                    value={currentUpazila}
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
                  disabled={saving}
                  className="rounded-xl border border-[#E8D5D8] bg-white px-5 py-2.5 text-sm font-semibold text-[#242124] hover:bg-[#FFF8F7] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || loading}
                  className="rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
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
