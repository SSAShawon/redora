"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { BLOOD_GROUPS, type BloodGroup } from "@/lib/homepage-data";
import { districts, getUpazilasByDistrict } from "@/lib/bangladesh-data";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { LoadingState } from "@/components/ui/LoadingState";
import { useToast } from "@/components/ui/ToastProvider";
import { InfoIcon } from "@/components/ui/Icons";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface ApiRequestDetail {
  id?: string;
  _id?: string;
  requesterId?: string;
  requesterName?: string;
  recipientName: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: string;
}

function EditDonationRequestContent() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const router = useRouter();
  const toast = useToast();
  const { effectiveRole, sessionUser } = useDashboardSession();

  const isAdmin = effectiveRole === "admin";
  const backHref = isAdmin
    ? "/dashboard/all-blood-donation-request"
    : "/dashboard/my-donation-requests";

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [recipientName, setRecipientName] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("A+");
  const [districtId, setDistrictId] = useState("");
  const [upazilaName, setUpazilaName] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("");
  const [requestMessage, setRequestMessage] = useState("");

  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const availableUpazilas = getUpazilasByDistrict(districtId);

  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    const loadRequest = async () => {
      try {
        setIsLoading(true);
        setLoadError("");

        const response = await fetch(`${API_URL}/api/donation-requests/${id}`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Failed to load the donation request."
          );
        }

        const item: ApiRequestDetail | undefined =
          result.data?.data ?? result.data;

        if (!item) {
          throw new Error("Donation request not found.");
        }

        if (
          !isAdmin &&
          sessionUser?.id &&
          item.requesterId &&
          item.requesterId !== sessionUser.id
        ) {
          throw new Error("You can only edit your own donation requests.");
        }

        if (!isMounted) return;

        setRecipientName(item.recipientName || "");
        setBloodGroup((item.bloodGroup as BloodGroup) || "A+");
        setDistrictId(
          districts.find((d) => d.name === item.district)?.id ?? ""
        );
        setUpazilaName(item.upazila || "");
        setHospitalName(item.hospitalName || "");
        setFullAddress(item.fullAddress || "");
        setDonationDate(
          item.donationDate ? String(item.donationDate).slice(0, 10) : ""
        );
        setDonationTime(item.donationTime || "");
        setRequestMessage(item.requestMessage || "");
      } catch (err) {
        if (!isMounted) return;

        setLoadError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading the request."
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadRequest();

    return () => {
      isMounted = false;
    };
  }, [id, isAdmin, sessionUser?.id, reloadKey]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSaving) return;

    const selectedDistrict = districts.find((d) => d.id === districtId);

    if (
      !recipientName.trim() ||
      !selectedDistrict ||
      !upazilaName.trim() ||
      !hospitalName.trim() ||
      !fullAddress.trim() ||
      !donationDate ||
      !donationTime ||
      !requestMessage.trim()
    ) {
      setError("Please complete all required fields before updating.");
      return;
    }

    setError("");
    setIsSaving(true);

    try {
      const endpoint = isAdmin
        ? `${API_URL}/api/donation-requests/admin/${id}`
        : `${API_URL}/api/donation-requests/${id}`;

      const response = await fetch(endpoint, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          bloodGroup,
          district: selectedDistrict.name,
          upazila: upazilaName.trim(),
          hospitalName: hospitalName.trim(),
          fullAddress: fullAddress.trim(),
          donationDate,
          donationTime,
          requestMessage: requestMessage.trim(),
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Failed to update the donation request."
        );
      }

      toast.success(
        "Request updated",
        "Donation request updated successfully."
      );

      router.push(backHref);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update donation request. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <LoadingState label="Loading donation request..." />;
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Edit Request"
          title="Edit Donation Request"
          description="Update the information of an existing blood donation request."
        />

        <div
          role="alert"
          className="rounded-3xl border border-[#F0C4CB] bg-white p-6 text-center shadow-[var(--shadow-card)]"
        >
          <p className="text-sm font-medium text-crimson">{loadError}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setReloadKey((prev) => prev + 1)}
              className="btn btn-secondary"
            >
              Try Again
            </button>
            <Link href={backHref} className="btn btn-primary">
              Back to Requests
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Edit Request"
        title="Edit Donation Request"
        description="Update the request information below and save your changes."
        actions={
          <Link href={backHref} className="btn btn-secondary">
            Back to Requests
          </Link>
        }
      />

      <form onSubmit={handleSubmit} noValidate className="card p-6 sm:p-8">
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-mist bg-ivory p-3.5 text-xs text-muted">
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
          <span>
            Update the required fields and click Update Donation Request to
            save the changes.
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput
            id="edit-recipient-name"
            label="Recipient Name"
            required
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
          />

          <FormSelect
            id="edit-blood-group"
            label="Blood Group"
            required
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
            options={BLOOD_GROUPS.map((g) => ({ value: g, label: g }))}
          />

          <FormSelect
            id="edit-district"
            label="Recipient District"
            required
            value={districtId}
            placeholderOption="Select district"
            onChange={(e) => {
              setDistrictId(e.target.value);
              setUpazilaName("");
            }}
            options={districts.map((d) => ({
              value: d.id,
              label: `${d.name} — ${d.bn_name}`,
            }))}
          />

          <FormSelect
            id="edit-upazila"
            label="Recipient Upazila"
            required
            disabled={!districtId}
            value={upazilaName}
            placeholderOption={
              districtId ? "Select upazila" : "Select district first"
            }
            onChange={(e) => setUpazilaName(e.target.value)}
            options={availableUpazilas.map((u) => ({
              value: u.name,
              label: `${u.name} — ${u.bn_name}`,
            }))}
          />

          <FormInput
            id="edit-hospital-name"
            label="Hospital Name"
            required
            value={hospitalName}
            onChange={(e) => setHospitalName(e.target.value)}
          />

          <FormInput
            id="edit-full-address"
            label="Full Address"
            required
            value={fullAddress}
            onChange={(e) => setFullAddress(e.target.value)}
          />

          <FormInput
            id="edit-donation-date"
            label="Donation Date"
            type="date"
            required
            value={donationDate}
            onChange={(e) => setDonationDate(e.target.value)}
          />

          <FormInput
            id="edit-donation-time"
            label="Donation Time"
            type="time"
            required
            value={donationTime}
            onChange={(e) => setDonationTime(e.target.value)}
          />
        </div>

        <div className="mt-4">
          <label htmlFor="edit-request-message" className="field-label">
            Request Message <span className="text-crimson">*</span>
          </label>
          <textarea
            id="edit-request-message"
            rows={4}
            required
            value={requestMessage}
            onChange={(e) => setRequestMessage(e.target.value)}
            className="input-field resize-y"
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-[#F0C4CB] bg-[#FDECEE] px-4 py-2.5 text-xs font-medium text-crimson"
          >
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-mist-soft pt-5 sm:flex-row sm:justify-end">
          <Link href={backHref} className="btn btn-secondary">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="btn btn-primary disabled:opacity-60"
          >
            {isSaving ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/40 border-t-white"
                />
                Updating…
              </>
            ) : (
              "Update Donation Request"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function EditDonationRequestPage() {
  return (
    <DashboardLayout
      allowedRoles={["donor", "volunteer", "admin"]}
      sectionName="Edit Donation Request"
    >
      <EditDonationRequestContent />
    </DashboardLayout>
  );
}
