"use client";

import { Suspense, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/api-fetch";
import {
  resizeImageToJpegDataUrl,
  uploadAvatarImage,
} from "@/lib/avatar-upload";
import {
  districts,
  getUpazilasByDistrict,
} from "@/lib/bangladesh-data";
import { useToast } from "@/components/ui/ToastProvider";
import { AuthShell } from "@/components/layout/AuthShell";
import { EyeIcon, EyeOffIcon } from "@/components/ui/Icons";

const bloodGroups = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

function RegisterPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  // Only allow internal relative paths to avoid open redirects.
  const redirectParam = searchParams.get("redirect");
  const redirectTarget =
    redirectParam &&
    redirectParam.startsWith("/") &&
    !redirectParam.startsWith("//")
      ? redirectParam
      : "/";
  const loginHref = redirectParam
    ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
    : "/login";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazilaName, setUpazilaName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState("");

  const { data: session, isPending: sessionPending } = authClient.useSession();

  // Already-registered visitors go straight to where they were headed.
  useEffect(() => {
    if (!sessionPending && session?.user) {
      router.replace(redirectTarget);
    }
  }, [redirectTarget, router, session, sessionPending]);

  if (!sessionPending && session?.user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-sm text-muted">
        You&apos;re already signed in — redirecting…
      </div>
    );
  }

  const availableUpazilas = getUpazilasByDistrict(districtId);

  const handleAvatarChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      setAvatarFile(null);
      setAvatarPreview(null);
      setAvatarError("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setAvatarError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError("Please select an image smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    try {
      const preview = await resizeImageToJpegDataUrl(file, 256);
      setAvatarFile(file);
      setAvatarPreview(preview);
      setAvatarError("");
    } catch (err) {
      setAvatarFile(null);
      setAvatarPreview(null);
      setAvatarError(
        err instanceof Error
          ? err.message
          : "Please select a valid image file."
      );
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview(null);
    setAvatarError("");
    const input = document.getElementById(
      "reg-avatar"
    ) as HTMLInputElement | null;
    if (input) input.value = "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    const form = event.currentTarget;

    if (password.length < 8) {
      toast.warning(
        "Password too short",
        "Password must be at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      toast.warning("Passwords don't match", "Please re-enter the same password in both fields.");
      return;
    }

    const formData = new FormData(form);

    const selectedDistrict = districts.find(
      (district) => district.id === districtId
    );

    if (!selectedDistrict || !upazilaName) {
      toast.warning(
        "Location required",
        "Please select your district and upazila."
      );
      return;
    }

    setLoading(true);
    const toastId = toast.loading(
      "Creating your account",
      avatarFile
        ? "Uploading your avatar and setting up your profile…"
        : "Setting up your REDORA profile…"
    );

    try {
      let uploadedAvatarUrl: string | undefined;

      if (avatarFile) {
        uploadedAvatarUrl = await uploadAvatarImage(avatarFile, 512);
      }

      const { error } = await authClient.signUp.email({
        name: String(formData.get("name")),
        email: String(formData.get("email")),
        password,
        bloodGroup: String(formData.get("bloodGroup")),
        district: selectedDistrict.name,
        upazila: upazilaName,
        ...(uploadedAvatarUrl ? { image: uploadedAvatarUrl } : {}),
      });

      if (error) {
        toast.update(toastId, {
          type: "error",
          title: "Registration failed",
          message: error.message || "Please try again with different details.",
        });
        return;
      }

      toast.update(toastId, {
        type: "success",
        title: "Account created",
        message: "Welcome to REDORA — your donor profile is ready.",
        duration: 5000,
      });
      form.reset();
      setPassword("");
      setConfirmPassword("");
      setDistrictId("");
      setUpazilaName("");
      setAvatarFile(null);
      setAvatarPreview(null);
      setAvatarError("");

      // Registration signs the user in automatically — drop any cached token
      // from an earlier account before redirecting.
      clearAuthToken();

      // Redirect to the intended page (or home) instead of leaving them on
      // the form.
      router.push(redirectTarget);
      router.refresh();
    } catch (error) {
      console.error("Registration error:", error);
      toast.update(toastId, {
        type: "error",
        title: "Something went wrong",
        message:
          error instanceof Error
            ? error.message
            : "Please check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Join the Community"
      title={
        <>
          Become the reason
          <br />
          <em className="font-normal text-[#F7C9D2] italic">someone survives.</em>
        </>
      }
      subtitle="Create your donor profile with your blood group and location — so when a life depends on it, you're one call away."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={loginHref}
            className="link-underline font-semibold text-crimson"
          >
            Sign in instead
          </Link>
        </>
      }
    >
      <p className="eyebrow">Create Account</p>
      <h1 className="display-heading mt-2.5 text-3xl sm:text-[2.25rem]">
        Register as a donor.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        All fields marked with <span className="text-crimson">*</span> are
        required.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="reg-name" className="field-label">
            Full Name <span className="text-crimson">*</span>
          </label>
          <input
            id="reg-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Enter your full name"
            required
            className="input-field"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="field-label">
            Email Address <span className="text-crimson">*</span>
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="example@email.com"
            required
            className="input-field"
          />
        </div>

        <div>
          <label htmlFor="reg-avatar" className="field-label">
            Profile Picture
          </label>

          <div className="flex items-center gap-3.5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-mist bg-blush text-base font-bold text-burgundy">
              {avatarPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarPreview}
                  alt="Selected avatar preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                "PH"
              )}
            </span>

            <div className="min-w-0 flex-1">
              <input
                id="reg-avatar"
                name="avatar"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleAvatarChange}
                className="input-field text-xs file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blush file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-burgundy hover:file:bg-mist"
              />
            </div>

            {avatarFile ? (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="btn btn-secondary btn-sm shrink-0"
              >
                Remove
              </button>
            ) : null}
          </div>

          {avatarError ? (
            <p className="mt-1.5 text-xs font-medium text-crimson">
              {avatarError}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-muted">
              Optional. PNG, JPG, WEBP or GIF up to 5 MB — uploaded to imgBB
              and saved as your profile avatar.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="reg-blood-group" className="field-label">
            Blood Group <span className="text-crimson">*</span>
          </label>
          <select
            id="reg-blood-group"
            name="bloodGroup"
            required
            defaultValue=""
            className="input-field"
          >
            <option value="" disabled>
              Select blood group
            </option>
            {bloodGroups.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-district" className="field-label">
              District <span className="text-crimson">*</span>
            </label>
            <select
              id="reg-district"
              name="district"
              required
              value={districtId}
              onChange={(event) => {
                setDistrictId(event.target.value);
                setUpazilaName("");
              }}
              className="input-field"
            >
              <option value="">Select district</option>
              {districts.map((district) => (
                <option key={district.id} value={district.id}>
                  {district.name} — {district.bn_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="reg-upazila" className="field-label">
              Upazila <span className="text-crimson">*</span>
            </label>
            <select
              id="reg-upazila"
              name="upazila"
              required
              value={upazilaName}
              onChange={(event) => setUpazilaName(event.target.value)}
              disabled={!districtId}
              className="input-field"
            >
              <option value="">
                {districtId ? "Select upazila" : "Select district first"}
              </option>
              {availableUpazilas.map((upazila) => (
                <option key={upazila.id} value={upazila.name}>
                  {upazila.name} — {upazila.bn_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="reg-password" className="field-label">
            Password <span className="text-crimson">*</span>
          </label>
          <div className="relative">
            <input
              id="reg-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input-field pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted transition-colors duration-200 hover:bg-blush hover:text-burgundy"
            >
              {showPassword ? (
                <EyeOffIcon className="h-4 w-4" />
              ) : (
                <EyeIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="reg-confirm-password" className="field-label">
            Confirm Password <span className="text-crimson">*</span>
          </label>
          <input
            id="reg-confirm-password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="input-field"
            aria-invalid={Boolean(
              confirmPassword && confirmPassword !== password
            )}
          />
          {confirmPassword && confirmPassword !== password ? (
            <p className="mt-1.5 text-xs font-medium text-crimson">
              Passwords do not match yet.
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary btn-lg btn-block"
        >
          {loading ? (
            <>
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/40 border-t-white"
              />
              Creating Account…
            </>
          ) : (
            "Create Account"
          )}
        </button>
      </form>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-ivory text-sm text-muted">
          Loading registration…
        </div>
      }
    >
      <RegisterPageContent />
    </Suspense>
  );
}
