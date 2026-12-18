
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { BLOOD_GROUPS, type BloodGroup } from "@/lib/homepage-data";
import { districts, getUpazilasByDistrict } from "@/lib/bangladesh-data";
import { useDashboardSession } from "@/lib/use-dashboard-session";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";
import { CheckIcon, InfoIcon } from "@/components/ui/Icons";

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
  const { displayName, displayEmail } = useDashboardSession();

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
  const [submitError, setSubmitError] = useState("");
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
      setSubmitError("");
      return;
    }

    const selectedDistrict = districts.find((d) => d.id === districtId);

    if (!selectedDistrict || !bloodGroup) {
      return;
    }

    setErrors({});
    setSubmitError("");
    setCreatedId(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/donation-requests`, {
        method: "POST",
        credentials: "include",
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
    } catch (error) {
      console.error("Create donation request error:", error);

      setSubmitError(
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
        eyebrow="Donor Actions"
        title="Create Blood Donation Request"
        description="Submit a structured blood request with hospital location and timing details. New requests are saved to the REDORA database with Pending status."
      />

      {createdId ? (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900"
        >
          <div className="flex items-start gap-3">
            <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />

            <div>
              <p className="font-bold">
                Donation Request Created Successfully!
              </p>

              <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                Your request has been saved to the REDORA database with{" "}
                <strong>Pending</strong> status.
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/dashboard/my-donation-requests"
                  className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  View My Requests
                </Link>

                <Link
                  href={`/donation-requests/${createdId}`}
                  className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                >
                  Open Public Request Page
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {submitError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {submitError}
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-3xl border border-[#F1D8DC] bg-white p-6 shadow-xs shadow-[#8F1830]/5 sm:p-8"
      >
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-[#F1D8DC] bg-[#FFF8F7] p-3.5 text-xs text-[#77717A]">
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C35]" />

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
          <label
            htmlFor="req-message"
            className="mb-1.5 block text-sm font-medium text-[#242124]"
          >
            Request Message{" "}
            <span className="text-[#B91C35]" aria-hidden="true">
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
            className={`w-full rounded-xl border px-4 py-2.5 text-sm text-[#242124] outline-none transition focus:ring-2 ${
              errors.requestMessage
                ? "border-[#B91C35] bg-[#FFF8F7] focus:border-[#B91C35] focus:ring-[#FCEAEC]"
                : "border-[#E8D5D8] bg-white focus:border-[#B91C35] focus:ring-[#FCEAEC]"
            }`}
          />

          {errors.requestMessage ? (
            <p
              id="req-message-error"
              className="mt-1.5 text-xs font-medium text-[#B91C35]"
            >
              {errors.requestMessage}
            </p>
          ) : null}
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-[#F5E4E7] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#77717A]">
            Initial status will be set to <strong>Pending</strong>.
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-[#B91C35] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-[#B91C35]/20 transition-colors hover:bg-[#8F1830] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Submitting..." : "Submit Donation Request"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CreateDonationRequestPage() {
  return (
    <DashboardLayout
      allowedRoles={["donor"]}
      sectionName="Create Donation Request"
    >
      <CreateDonationRequestContent />
    </DashboardLayout>
  );
}
