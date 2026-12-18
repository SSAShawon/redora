"use client";

import { Suspense, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { BLOOD_GROUPS } from "@/lib/homepage-data";
import { districts, getUpazilasByDistrict } from "@/lib/bangladesh-data";
import { toPublicDonorCards } from "@/lib/mock-data/users";
import { useRedoraDemo } from "@/components/providers/RedoraDemoProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/ui/PageHeader";
import { FormSelect } from "@/components/ui/FormSelect";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import {
  DropletIcon,
  InfoIcon,
  MapPinIcon,
  SearchIcon,
  UserIcon,
} from "@/components/ui/Icons";

function SearchDonorsContent() {
  const searchParams = useSearchParams();
  const initialBloodGroup = searchParams.get("bloodGroup") ?? "";
  const validInitialGroup = BLOOD_GROUPS.includes(
    initialBloodGroup as (typeof BLOOD_GROUPS)[number]
  )
    ? initialBloodGroup
    : "";

  const { users } = useRedoraDemo();
  const publicDonors = useMemo(() => toPublicDonorCards(users), [users]);

  const [bloodGroup, setBloodGroup] = useState(validInitialGroup);
  const [districtId, setDistrictId] = useState("");
  const [upazilaName, setUpazilaName] = useState("");

  // Tracks committed search criteria; stays null until user searches (or ?bloodGroup= is supplied)
  const [appliedSearch, setAppliedSearch] = useState<{
    bloodGroup: string;
    districtName: string;
    upazilaName: string;
  } | null>(() =>
    validInitialGroup
      ? {
          bloodGroup: validInitialGroup,
          districtName: "",
          upazilaName: "",
        }
      : null
  );
  const [isSearching, setIsSearching] = useState(false);

  const availableUpazilas = getUpazilasByDistrict(districtId);

  const matchedDonors = useMemo(() => {
    if (!appliedSearch) return [];

    return publicDonors.filter((donor) => {
      if (
        appliedSearch.bloodGroup &&
        donor.bloodGroup !== appliedSearch.bloodGroup
      ) {
        return false;
      }
      if (
        appliedSearch.districtName &&
        donor.district !== appliedSearch.districtName
      ) {
        return false;
      }
      if (
        appliedSearch.upazilaName &&
        donor.upazila !== appliedSearch.upazilaName
      ) {
        return false;
      }
      return true;
    });
  }, [appliedSearch, publicDonors]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const selectedDistrict = districts.find((d) => d.id === districtId);

    setIsSearching(true);
    window.setTimeout(() => {
      setAppliedSearch({
        bloodGroup,
        districtName: selectedDistrict?.name ?? "",
        upazilaName,
      });
      setIsSearching(false);
    }, 200);
  };

  const handleReset = () => {
    setBloodGroup("");
    setDistrictId("");
    setUpazilaName("");
    setAppliedSearch(null);
  };

  return (
    <main className="flex-1 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Donor Discovery"
          title="Search Blood Donors"
          description="Search registered community donors by blood group, district, and upazila. Private emails and phone numbers are never exposed publicly."
          badge={
            <span className="rounded-full border border-[#F1D8DC] bg-white px-3 py-1 text-xs font-semibold text-[#8F1830]">
              Demo Donor Directory
            </span>
          }
        />

        {/* Search Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl border border-[#F1D8DC] bg-white p-5 shadow-sm shadow-[#8F1830]/5 sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
            <FormSelect
              id="search-blood-group"
              label="Blood Group"
              value={bloodGroup}
              placeholderOption="Any Blood Group"
              onChange={(e) => setBloodGroup(e.target.value)}
              options={BLOOD_GROUPS.map((g) => ({ value: g, label: g }))}
              className="lg:col-span-3"
            />

            <FormSelect
              id="search-district"
              label="District"
              value={districtId}
              placeholderOption="All Districts"
              onChange={(e) => {
                setDistrictId(e.target.value);
                setUpazilaName("");
              }}
              options={districts.map((d) => ({
                value: d.id,
                label: `${d.name} — ${d.bn_name}`,
              }))}
              className="lg:col-span-3"
            />

            <FormSelect
              id="search-upazila"
              label="Upazila"
              disabled={!districtId}
              value={upazilaName}
              placeholderOption={
                districtId ? "All Upazilas" : "Select district first"
              }
              onChange={(e) => setUpazilaName(e.target.value)}
              options={availableUpazilas.map((u) => ({
                value: u.name,
                label: `${u.name} — ${u.bn_name}`,
              }))}
              className="lg:col-span-3"
            />

            <div className="flex items-end gap-2.5 sm:col-span-2 lg:col-span-3">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#8F1830]"
              >
                <SearchIcon className="h-4 w-4" />
                <span>Search Donors</span>
              </button>

              {appliedSearch ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-xl border border-[#E8D5D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#242124] hover:bg-[#FFF8F7]"
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-[#77717A]">
            <InfoIcon className="h-3.5 w-3.5 shrink-0 text-[#B91C35]" />
            <span>
              Results reflect illustrative demo donor profiles until the live
              donor search API is connected.
            </span>
          </div>
        </form>

        {/* Results */}
        <div className="mt-8">
          {isSearching ? (
            <LoadingState label="Searching matching donors..." />
          ) : !appliedSearch ? (
            <EmptyState
              title="Ready to search donors"
              description="Choose a blood group, district, or upazila above and click Search Donors to view matching profiles."
              icon={<SearchIcon className="h-6 w-6" />}
            />
          ) : matchedDonors.length === 0 ? (
            <EmptyState
              title="No matching donors found"
              description="No demo donors matched that exact blood group and location combination. Try broadening your district or upazila filter."
              action={
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-xl bg-[#B91C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8F1830]"
                >
                  Reset Search
                </button>
              }
            />
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-[#77717A]">
                Showing{" "}
                <span className="font-semibold text-[#242124]">
                  {matchedDonors.length}
                </span>{" "}
                matching demo donor{matchedDonors.length === 1 ? "" : "s"}
                {appliedSearch.bloodGroup
                  ? ` for ${appliedSearch.bloodGroup}`
                  : ""}
                {appliedSearch.districtName
                  ? ` in ${appliedSearch.districtName}`
                  : ""}
                .
              </p>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {matchedDonors.map((donor) => (
                  <article
                    key={donor.id}
                    className="rounded-2xl border border-[#F1D8DC] bg-white p-6 shadow-xs shadow-[#8F1830]/5 transition-all hover:border-[#DFB1BA] hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FCEAEC] text-sm font-bold text-[#8F1830]">
                          {donor.name.charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <h2 className="text-base font-bold text-[#242124]">
                            {donor.name}
                          </h2>
                          <p className="text-xs text-[#77717A]">
                            Demo Donor Profile
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex h-10 min-w-11 items-center justify-center rounded-xl bg-[#B91C35] px-2.5 text-sm font-bold text-white">
                        {donor.bloodGroup}
                      </span>
                    </div>

                    <div className="mt-5 space-y-2 text-sm text-[#77717A]">
                      <div className="flex items-center gap-2">
                        <MapPinIcon className="h-4 w-4 shrink-0 text-[#B91C35]" />
                        <span>
                          {donor.upazila}, {donor.district}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DropletIcon className="h-4 w-4 shrink-0 text-[#B91C35]" />
                        <span>
                          {donor.totalDonations} recorded demo donation
                          {donor.totalDonations === 1 ? "" : "s"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#F5E4E7] pt-4">
                      <StatusBadge status={donor.availability} />
                      <span className="inline-flex items-center gap-1 text-xs text-[#77717A]">
                        <UserIcon className="h-3.5 w-3.5" />
                        <span>Privacy protected</span>
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFF8F7] text-[#242124]">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex-1 py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <LoadingState label="Loading donor search..." />
            </div>
          </main>
        }
      >
        <SearchDonorsContent />
      </Suspense>
      <Footer />
    </div>
  );
}
