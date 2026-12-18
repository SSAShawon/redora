
"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import {
  districts,
  getUpazilasByDistrict,
} from "@/lib/bangladesh-data";

const bloodGroups = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

export default function RegisterPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazilaName, setUpazilaName] = useState("");
  const [loading, setLoading] = useState(false);

  const availableUpazilas = getUpazilasByDistrict(districtId);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    const form = event.currentTarget;

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    const formData = new FormData(form);

    const selectedDistrict = districts.find(
      (district) => district.id === districtId
    );

    if (!selectedDistrict || !upazilaName) {
      setMessage("Please select your district and upazila.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.signUp.email({
        name: String(formData.get("name")),
        email: String(formData.get("email")),
        password,
        bloodGroup: String(formData.get("bloodGroup")),
        district: selectedDistrict.name,
        upazila: upazilaName,
      });

      if (error) {
        setMessage(error.message || "Registration failed.");
        return;
      }

      setMessage("Account created successfully! Welcome to REDORA.");
      form.reset();
      setPassword("");
      setConfirmPassword("");
      setDistrictId("");
      setUpazilaName("");
    } catch (error) {
  console.error("Registration error:", error);
  setMessage(
    error instanceof Error
      ? error.message
      : "Something went wrong. Please try again."
  );
} finally {
  setLoading(false);
}
  };

  return (
    <main className="min-h-screen bg-[#fff8f7] px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-[#b91c35]">
            REDORA
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Every Drop. A New Hope.
          </p>
          <h2 className="mt-8 text-2xl font-bold text-gray-900">
            Create Your Account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Join our community and help save lives.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-red-100 bg-white p-6 shadow-xl shadow-red-100/40 sm:p-9"
        >
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Full Name
            </label>
            <input
              name="name"
              type="text"
              placeholder="Enter your full name"
              required
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-gray-900 outline-none focus:border-[#b91c35] focus:ring-2 focus:ring-red-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <input
              name="email"
              type="email"
              placeholder="example@email.com"
              required
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-gray-900 outline-none focus:border-[#b91c35] focus:ring-2 focus:ring-red-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Profile Picture
            </label>
            <input
              name="avatar"
              type="file"
              accept="image/*"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-600 file:mr-4 file:rounded-md file:border-0 file:bg-red-50 file:px-3 file:py-2 file:font-medium file:text-[#b91c35]"
            />
            <p className="mt-1 text-xs text-gray-400">
              Image upload will be connected separately.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Blood Group
            </label>
            <select
              name="bloodGroup"
              required
              defaultValue=""
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none focus:border-[#b91c35]"
            >
              <option value="" disabled>Select blood group</option>
              {bloodGroups.map((group) => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                District
              </label>
              <select
                name="district"
                required
                value={districtId}
                onChange={(event) => {
                  setDistrictId(event.target.value);
                  setUpazilaName("");
                }}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none focus:border-[#b91c35]"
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
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Upazila
              </label>
              <select
                name="upazila"
                required
                value={upazilaName}
                onChange={(event) => setUpazilaName(event.target.value)}
                disabled={!districtId}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none disabled:cursor-not-allowed disabled:bg-gray-100 focus:border-[#b91c35]"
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
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              name="password"
              type="password"
              placeholder="Minimum 8 characters"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-gray-900 outline-none focus:border-[#b91c35]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Confirm Password
            </label>
            <input
              name="confirmPassword"
              type="password"
              placeholder="Re-enter your password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-gray-900 outline-none focus:border-[#b91c35]"
            />
          </div>

          {message && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-[#b91c35]">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#b91c35] py-3.5 font-semibold text-white transition hover:bg-[#991b30] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          <p className="text-center text-sm text-gray-600">
            Already have an account?{" "}
            <a href="/login" className="font-semibold text-[#b91c35] hover:underline">
              Sign In
            </a>
          </p>
        </form>
      </div>
    </main>
  );
}
