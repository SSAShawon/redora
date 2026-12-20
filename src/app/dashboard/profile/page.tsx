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
import { useToast } from "@/components/ui/ToastProvider";
import {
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

const AVATAR_SIZE = 256;

function resizeAvatarToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () =>
      reject(new Error("Could not read the selected image."));

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Could not read the selected image."));
        return;
      }

      const image = new Image();

      image.onerror = () =>
        reject(new Error("Please select a valid image file."));

      image.onload = () => {
        const width = image.naturalWidth || image.width;
        const height = image.naturalHeight || image.height;
        const minSide = Math.min(width, height);

        if (!minSide) {
          reject(new Error("Please select a valid image file."));
          return;
        }

        const canvas = document.createElement("canvas");
        canvas.width = AVATAR_SIZE;
        canvas.height = AVATAR_SIZE;

        const context = canvas.getContext("2d");

        if (!context) {
          reject(
            new Error("Image processing is not supported in this browser.")
          );
          return;
        }

        // Center-crop to a square and downscale before saving.
        context.drawImage(
          image,
          (width - minSide) / 2,
          (height - minSide) / 2,
          minSide,
          minSide,
          0,
          0,
          AVATAR_SIZE,
          AVATAR_SIZE
        );

        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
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
  const toast = useToast();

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
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    setError("");
    setAvatarPreview(currentAvatar);
  };

  const handleAvatarChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Please select an image smaller than 5 MB.");
      return;
    }

    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      setAvatarPreview(dataUrl);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not read the selected image."
      );
    }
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

    const saveToastId = toast.loading(
      "Saving profile",
      "Updating your account information…"
    );

    try {
      const payload: Record<string, unknown> = {
        name: nameInput.trim(),
        bloodGroup: bloodGroupInput,
        district: selectedDistrict.name,
        upazila: upazilaInput,
      };

      if ((avatarPreview ?? "") !== (currentAvatar ?? "")) {
        payload.image = avatarPreview ?? "";
      }

      const response = await fetch(`${API_URL}/api/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update your profile."
        );
      }

      const updatedProfile: ProfileData = result.data;

      setProfile(updatedProfile);
      setAvatarPreview(updatedProfile.image ?? null);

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
      toast.update(saveToastId, {
        type: "success",
        title: "Profile updated",
        message:
          "Your profile information has been saved and your session refreshed.",
        duration: 5000,
      });
    } catch (err) {
      toast.update(saveToastId, {
        type: "error",
        title: "Profile update failed",
        message:
          err instanceof Error
            ? err.message
            : "Something went wrong while updating your profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const avatarSource = editing ? avatarPreview : currentAvatar;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account Profile"
        title="My profile"
        description="Manage your personal information and account details."
        badge={<StatusBadge status={effectiveRole} />}
        actions={
          !editing ? (
            <button
              type="button"
              onClick={handleStartEdit}
              disabled={loading}
              className="btn btn-primary group disabled:opacity-50"
            >
              <PencilIcon className="h-4 w-4 transition-transform duration-300 group-hover:rotate-[-12deg]" />
              <span>Edit Profile</span>
            </button>
          ) : null
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* ── Summary card ── */}
        <section className="card relative overflow-hidden p-6 text-center lg:col-span-4">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-blush to-transparent"
          />

          <div className="relative mx-auto mt-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-blush text-3xl font-bold text-burgundy shadow-[0_16px_36px_-18px_rgba(143,24,48,0.45)]">
            {avatarSource ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarSource ?? ""}
                alt={currentName}
                className="h-full w-full object-cover"
              />
            ) : currentName ? (
              <span className="font-display">
                {currentName.charAt(0).toUpperCase()}
              </span>
            ) : (
              <UserIcon className="h-10 w-10" />
            )}
          </div>

          <h2 className="font-display relative mt-4 text-xl font-semibold tracking-tight text-ink">
            {currentName}
          </h2>

          <p className="relative mt-1 text-xs text-muted">
            {currentEmail}
          </p>

          <div className="relative mt-4 flex flex-wrap items-center justify-center gap-2">
            <StatusBadge status={effectiveRole} />
            <span className="font-display rounded-full bg-crimson px-2.5 py-0.5 text-xs font-semibold text-white">
              {currentBloodGroup}
            </span>
          </div>

          <dl className="relative mt-6 space-y-2.5 border-t border-mist-soft pt-5 text-left text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Role</dt>
              <dd className="font-semibold text-ink">
                {getRoleLabel(effectiveRole)}
              </dd>
            </div>

            <div className="flex justify-between gap-2">
              <dt className="text-muted">District</dt>
              <dd className="font-semibold text-ink">
                {currentDistrict}
              </dd>
            </div>

            <div className="flex justify-between gap-2">
              <dt className="text-muted">Upazila</dt>
              <dd className="font-semibold text-ink">
                {currentUpazila}
              </dd>
            </div>
          </dl>
        </section>

        {/* ── Details / edit form ── */}
        <section className="card p-6 sm:p-8 lg:col-span-8">
          <form onSubmit={handleSave} noValidate className="space-y-5">
            <div className="flex items-start gap-2.5 rounded-xl border border-mist bg-ivory p-3.5 text-xs text-muted">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
              <span>
                Email and Workspace Role are read-only. Your name, avatar,
                blood group, district and upazila are saved directly to your
                account.
              </span>
            </div>

            {editing ? (
              <div>
                <label
                  htmlFor="profile-avatar-upload"
                  className="field-label"
                >
                  Profile Avatar
                </label>

                <input
                  id="profile-avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="input-field text-xs file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blush file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-burgundy hover:file:bg-mist"
                />

                <p className="mt-1.5 text-xs text-muted">
                  Choose an image up to 5 MB. It is cropped to a square and
                  saved to your account when you click Save Changes.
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
                  onChange={(e) => setBloodGroupInput(e.target.value)}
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
                className="rounded-xl border border-[#F0C4CB] bg-[#FDECEE] px-4 py-2.5 text-xs font-medium text-crimson"
              >
                {error}
              </p>
            ) : null}

            {editing ? (
              <div className="flex flex-col-reverse gap-2.5 border-t border-mist-soft pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="btn btn-secondary disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || loading}
                  className="btn btn-primary disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/40 border-t-white"
                      />
                      Saving…
                    </>
                  ) : (
                    "Save Changes"
                  )}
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
