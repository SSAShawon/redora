
"use client";

import { useState, type FormEvent } from "react";
import { BLOOD_GROUPS, type BloodGroup } from "@/lib/homepage-data";
import { districts, getUpazilasByDistrict } from "@/lib/bangladesh-data";
import type { DemoDonationRequest } from "@/lib/mock-data/donations";
import type { UpdateRequestInput } from "@/components/providers/RedoraDemoProvider";
import { Modal } from "@/components/ui/Modal";
import { FormInput } from "@/components/ui/FormInput";
import { FormSelect } from "@/components/ui/FormSelect";

interface EditRequestModalProps {
  request: DemoDonationRequest | null;
  onClose: () => void;
  onSave: (
  id: string,
  input: UpdateRequestInput
) => void | Promise<void>;
}

function EditRequestModalForm({
  request,
  onClose,
  onSave,
}: {
  request: DemoDonationRequest;
  onClose: () => void;
  onSave: (
  id: string,
  input: UpdateRequestInput
) => void | Promise<void>;
}) {
  const initialDistrict = districts.find((d) => d.name === request.district);

  const [recipientName, setRecipientName] = useState(request.recipientName);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(request.bloodGroup);
  const [districtId, setDistrictId] = useState(initialDistrict?.id ?? "");
  const [upazilaName, setUpazilaName] = useState(request.upazila);
  const [hospitalName, setHospitalName] = useState(request.hospitalName);
  const [fullAddress, setFullAddress] = useState(request.fullAddress);
  const [donationDate, setDonationDate] = useState(request.donationDate);
  const [donationTime, setDonationTime] = useState(request.donationTime);
  const [requestMessage, setRequestMessage] = useState(request.requestMessage);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const availableUpazilas = getUpazilasByDistrict(districtId);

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
      setError("Please complete all required fields before saving.");
      return;
    }

    setError("");
    setIsSaving(true);

    try {
      await onSave(request.id, {
        recipientName: recipientName.trim(),
        bloodGroup,
        district: selectedDistrict.name,
        upazila: upazilaName.trim(),
        hospitalName: hospitalName.trim(),
        fullAddress: fullAddress.trim(),
        donationDate,
        donationTime,
        requestMessage: requestMessage.trim(),
      });

      onClose();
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

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
          label="District"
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
          label="Upazila"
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

      <div>
        <label
          htmlFor="edit-request-message"
          className="mb-1.5 block text-sm font-medium text-[#242124]"
        >
          Request Message <span className="text-[#B91C35]">*</span>
        </label>
        <textarea
          id="edit-request-message"
          rows={3}
          required
          value={requestMessage}
          onChange={(e) => setRequestMessage(e.target.value)}
          className="w-full rounded-xl border border-[#E8D5D8] bg-white px-4 py-2.5 text-sm text-[#242124] outline-none focus:border-[#B91C35] focus:ring-2 focus:ring-[#FCEAEC]"
        />
      </div>

      {error ? (
        <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-[#B91C35]">
          {error}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-2.5 border-t border-[#F5E4E7] pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          className="rounded-xl border border-[#E8D5D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#242124] hover:bg-[#FFF8F7] disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}

export function EditRequestModal({
  request,
  onClose,
  onSave,
}: EditRequestModalProps) {
  return (
    <Modal
      open={Boolean(request)}
      onClose={onClose}
      title="Edit Donation Request"
      description="Update your donation request information."
      maxWidthClass="max-w-2xl"
    >
      {request ? (
        <EditRequestModalForm
          key={request.id}
          request={request}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </Modal>
  );
}
