
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { BLOOD_GROUPS, type BloodGroup } from "@/lib/homepage-data";
import { authFetch } from "@/lib/api-fetch";
import { districts, getUpazilasByDistrict } from "@/lib/bangladesh-data";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { InfoIcon, PlusCircleIcon } from "@/components/ui/Icons";
import { useToast } from "@/components/ui/ToastProvider";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface FormErrors {
  recipientName?: string;
  districtId?: string;
  upazilaName?: string;
  hospitalName?: string;
  fullAddress?: string;
  bloodGroup?: string;
  donationDate?: string;
  donationTime?: string;
  requestMessage?: string;
}

interface CreateRequestResponse {
  success: boolean;
  message?: string;
  data?: {
    id?: string;
    _id?: string;
  };
}

function CreateDonationRequestContent() {
  const { displayName, displayEmail, effectiveRole } = useDashboardSession();
  const toast = useToast();

  const [recipientName, setRecipientName] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazilaName, setUpazilaName] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | "">("");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("");
  const [requestMessage, setRequestMessage] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableUpazilas = getUpazilasByDistrict(districtId);

  const validate = (): FormErrors => {
    const next: FormErrors = {};

    if (!recipientName.trim() || recipientName.trim().length < 2) {
      next.recipientName =
        "Recipient name is required (at least 2 characters).";
    }

    if (!districtId) {
      next.districtId = "Please select a recipient district.";
    }

    if (!upazilaName) {
      next.upazilaName = "Please select a recipient upazila.";
    }

    if (!hospitalName.trim() || hospitalName.trim().length < 3) {
      next.hospitalName = "Hospital name is required.";
    }

    if (!fullAddress.trim() || fullAddress.trim().length < 5) {
      next.fullAddress = "Please provide the full hospital address.";
    }

    if (!bloodGroup) {
      next.bloodGroup = "Please select the required blood group.";
    }

    if (!donationDate) {
  next.donationDate = "Please select a donation date.";
} else {
  const today = new Date();
  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  if (donationDate < localToday) {
    next.donationDate = "Donation date cannot be in the past.";
  }
}

    if (!donationTime) {
      next.donationTime = "Please select a donation time.";
    }

    if (!requestMessage.trim() || requestMessage.trim().length < 10) {
      next.requestMessage =
        "Please write a clear request message (at least 10 characters).";
    }

    return next;
  };

  const resetForm = () => {
    setRecipientName("");
    setDistrictId("");
    setUpazilaName("");
    setHospitalName("");
    setFullAddress("");
    setBloodGroup("");
    setDonationDate("");
    setDonationTime("");
    setRequestMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setCreatedId(null);
      return;
    }

    const selectedDistrict = districts.find((d) => d.id === districtId);

    if (!selectedDistrict || !bloodGroup) {
      return;
    }

    setErrors({});
    setCreatedId(null);
    setIsSubmitting(true);

    try {
      const response = await authFetch(`${API_URL}/api/donation-requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          bloodGroup,
          district: selectedDistrict.name,
          upazila: upazilaName,
          hospitalName: hospitalName.trim(),
          fullAddress: fullAddress.trim(),
          donationDate,
          donationTime,
          requestMessage: requestMessage.trim(),
        }),
      });

      const result =
        (await response.json()) as CreateRequestResponse;

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to create donation request."
        );
      }

      const requestId = result.data?.id || result.data?._id;

      if (!requestId) {
        throw new Error(
          "Request may have been saved, but the server did not return its ID. Please check your requests before submitting again."
        );
      }

      setCreatedId(requestId);
      resetForm();
      toast.success(
        "Donation request created",
        "Your request has been saved to the REDORA database with Pending status."
      );
    } catch (error) {
      console.error("Create donation request error:", error);

      toast.error(
        "Could not create request",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          effectiveRole === "volunteer" ? "Volunteer Actions" : "Donor Actions"
        }
        title="Create blood donation request"
        description="Submit a structured blood request with hospital location and timing details. New requests are saved to the REDORA database with Pending status."
        actions={
          <span className="rounded-full border border-mist bg-white px-3 py-1 font-mono text-[0.6875rem] font-semibold tracking-wide text-burgundy">
            Pending on submit
          </span>
        }
      />

      {createdId ? (
        <div
          role="status"
          className="animate-fade-up rounded-2xl border border-[#C9E9DA] bg-[#E9F7F0] p-5 text-sm text-[#0C5E42]"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F7B54] text-white">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-4.5 w-4.5" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>

            <div>
              <p className="font-semibold">
                Donation Request Created Successfully!
              </p>

              <p className="mt-1 text-xs leading-relaxed text-[#0F7B54]/90">
                Your request has been saved to the REDORA database with{" "}
                <strong>Pending</strong> status.
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/dashboard/my-donation-requests"
                  className="btn btn-success btn-sm"
                >
                  View My Requests
                </Link>

                <Link
                  href={`/donation-requests/${createdId}`}
                  className="btn btn-secondary btn-sm"
                >
                  Open Public Request Page
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="card rounded-3xl p-6 sm:p-8"
      >
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-mist bg-ivory p-3.5 text-xs text-muted">
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />

          <span>
            Requester Name and Email are populated directly from your Better
            Auth session. The backend securely identifies the requester.
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput
            id="req-requester-name"
            label="Requester Name"
            
            value={displayName}
            readOnly
            min={new Date().toLocaleDateString("en-CA")}
          />

          <FormInput
            id="req-requester-email"
            label="Requester Email"
            value={displayEmail}
            readOnly
          />

          <FormInput
            id="req-recipient-name"
            label="Recipient Name"
            required
            placeholder="Patient's full name"
            value={recipientName}
            error={errors.recipientName}
            onChange={(e) => {
              setRecipientName(e.target.value);
              setErrors((prev) => ({
                ...prev,
                recipientName: undefined,
              }));
            }}
          />

          <FormSelect
            id="req-blood-group"
            label="Blood Group"
            required
            value={bloodGroup}
            placeholderOption="Select blood group"
            error={errors.bloodGroup}
            onChange={(e) => {
              setBloodGroup(e.target.value as BloodGroup | "");
              setErrors((prev) => ({
                ...prev,
                bloodGroup: undefined,
              }));
            }}
            options={BLOOD_GROUPS.map((g) => ({
              value: g,
              label: g,
            }))}
          />

          <FormSelect
            id="req-district"
            label="Recipient District"
            required
            value={districtId}
            placeholderOption="Select district"
            error={errors.districtId}
            onChange={(e) => {
              setDistrictId(e.target.value);
              setUpazilaName("");
              setErrors((prev) => ({
                ...prev,
                districtId: undefined,
                upazilaName: undefined,
              }));
            }}
            options={districts.map((d) => ({
              value: d.id,
              label: `${d.name} — ${d.bn_name}`,
            }))}
          />

          <FormSelect
            id="req-upazila"
            label="Recipient Upazila"
            required
            disabled={!districtId}
            value={upazilaName}
            placeholderOption={
              districtId ? "Select upazila" : "Select district first"
            }
            error={errors.upazilaName}
            onChange={(e) => {
              setUpazilaName(e.target.value);
              setErrors((prev) => ({
                ...prev,
                upazilaName: undefined,
              }));
            }}
            options={availableUpazilas.map((u) => ({
              value: u.name,
              label: `${u.name} — ${u.bn_name}`,
            }))}
          />

          <FormInput
            id="req-hospital-name"
            label="Hospital Name"
            required
            placeholder="e.g., Dhaka Medical College Hospital"
            value={hospitalName}
            error={errors.hospitalName}
            onChange={(e) => {
              setHospitalName(e.target.value);
              setErrors((prev) => ({
                ...prev,
                hospitalName: undefined,
              }));
            }}
          />

          <FormInput
            id="req-full-address"
            label="Full Address"
            required
            placeholder="Ward, road, area details"
            value={fullAddress}
            error={errors.fullAddress}
            onChange={(e) => {
              setFullAddress(e.target.value);
              setErrors((prev) => ({
                ...prev,
                fullAddress: undefined,
              }));
            }}
          />

          <FormInput
            id="req-donation-date"
            label="Donation Date"
            type="date"
            required
            value={donationDate}
            error={errors.donationDate}
            onChange={(e) => {
              setDonationDate(e.target.value);
              setErrors((prev) => ({
                ...prev,
                donationDate: undefined,
              }));
            }}
          />

          <FormInput
            id="req-donation-time"
            label="Donation Time"
            type="time"
            required
            value={donationTime}
            error={errors.donationTime}
            onChange={(e) => {
              setDonationTime(e.target.value);
              setErrors((prev) => ({
                ...prev,
                donationTime: undefined,
              }));
            }}
          />
        </div>

        <div className="mt-5">
          <label htmlFor="req-message" className="field-label">
            Request Message{" "}
            <span className="text-crimson" aria-hidden="true">
              *
            </span>
          </label>

          <textarea
            id="req-message"
            rows={4}
            required
            placeholder="Explain why blood is needed and any ward/blood-bank instructions..."
            value={requestMessage}
            aria-invalid={Boolean(errors.requestMessage)}
            aria-describedby={
              errors.requestMessage ? "req-message-error" : undefined
            }
            onChange={(e) => {
              setRequestMessage(e.target.value);
              setErrors((prev) => ({
                ...prev,
                requestMessage: undefined,
              }));
            }}
            className="input-field resize-y"
          />

          {errors.requestMessage ? (
            <p
              id="req-message-error"
              className="mt-1.5 text-xs font-medium text-crimson"
            >
              {errors.requestMessage}
            </p>
          ) : null}
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-mist-soft pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            Initial status will be set to <strong>Pending</strong>.
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary btn-lg group disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/40 border-t-white"
                />
                Submitting…
              </>
            ) : (
              <>
                <PlusCircleIcon className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
                <span>Submit Donation Request</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CreateDonationRequestPage() {
  return (
    <DashboardLayout
      allowedRoles={["donor", "volunteer"]}
      sectionName="Create Donation Request"
    >
      <CreateDonationRequestContent />
    </DashboardLayout>
  );
}
