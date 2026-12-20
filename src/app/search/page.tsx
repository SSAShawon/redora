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
import { Reveal } from "@/components/ui/Reveal";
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
          title="Search blood donors"
          description="Search registered community donors by blood group, district, and upazila. Private emails and phone numbers are never exposed publicly."
          badge={
            <span className="rounded-full border border-mist bg-white px-3 py-1 font-mono text-[0.6875rem] font-semibold tracking-wide text-burgundy">
              Demo Donor Directory
            </span>
          }
        />

        {/* Search console */}
        <form
          onSubmit={handleSubmit}
          className="card mt-6 p-5 sm:p-6"
          role="search"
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
                disabled={isSearching}
                className="btn btn-primary flex-1"
              >
                {isSearching ? (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/40 border-t-white"
                  />
                ) : (
                  <SearchIcon className="h-4 w-4" />
                )}
                <span>Search Donors</span>
              </button>

              {appliedSearch ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn btn-secondary"
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-mist-soft pt-3.5 text-xs text-muted">
            <InfoIcon className="h-3.5 w-3.5 shrink-0 text-crimson" />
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
                  className="btn btn-primary"
                >
                  Reset Search
                </button>
              }
            />
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted">
                Showing{" "}
                <span className="font-semibold text-ink">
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
                {matchedDonors.map((donor, index) => (
                  <Reveal key={donor.id} delay={index * 70}>
                    <article className="card card-hover group relative overflow-hidden p-6">
                      <span
                        aria-hidden="true"
                        className="absolute -top-14 -right-14 h-36 w-36 rounded-full bg-blush/70 transition-all duration-500 group-hover:scale-150"
                      />

                      <div className="relative flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="font-display flex h-12 w-12 items-center justify-center rounded-full bg-blush text-lg font-semibold text-burgundy transition-all duration-300 group-hover:bg-crimson group-hover:text-white">
                            {donor.name.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <h2 className="font-display text-base font-semibold tracking-tight text-ink">
                              {donor.name}
                            </h2>
                            <p className="font-mono text-[0.625rem] tracking-wider text-muted uppercase">
                              Demo Donor Profile
                            </p>
                          </div>
                        </div>

                        <span className="font-display inline-flex h-10 min-w-11 items-center justify-center rounded-xl bg-crimson px-2.5 text-base font-semibold text-white shadow-[0_12px_24px_-14px_rgba(185,28,53,0.7)] transition-transform duration-300 group-hover:-translate-y-0.5">
                          {donor.bloodGroup}
                        </span>
                      </div>

                      <div className="relative mt-5 space-y-2.5 text-sm text-muted">
                        <div className="flex items-center gap-2">
                          <MapPinIcon className="h-4 w-4 shrink-0 text-crimson" />
                          <span>
                            {donor.upazila}, {donor.district}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <DropletIcon className="h-4 w-4 shrink-0 text-crimson" />
                          <span>
                            {donor.totalDonations} recorded demo donation
                            {donor.totalDonations === 1 ? "" : "s"}
                          </span>
                        </div>
                      </div>

                      <div className="relative mt-5 flex items-center justify-between border-t border-mist-soft pt-4">
                        <StatusBadge status={donor.availability} />
                        <span className="inline-flex items-center gap-1 text-xs text-muted">
                          <UserIcon className="h-3.5 w-3.5" />
                          <span>Privacy protected</span>
                        </span>
                      </div>
                    </article>
                  </Reveal>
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
    <div className="flex min-h-screen flex-col text-ink">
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
