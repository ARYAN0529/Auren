"use client";

import { useState, type FormEvent } from "react";

export default function CheckoutPage() {
  const [message, setMessage] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const data = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      address: {
        line1: formData.get("address-line1"),
        city: formData.get("city"),
        state: formData.get("state"),
        pincode: formData.get("pincode"),
        country: formData.get("country"),
      },
    };

    console.log("Customer Details:", data);
    setMessage("Address submitted successfully.");
  }

  return (
    <main className="min-h-screen bg-[#F9F8F6] px-5 py-14 text-[#171717]">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10">
          <p className="mb-3 text-xs tracking-[0.25em] text-neutral-500 uppercase">
            AUREN / CHECKOUT
          </p>

          <h1 className="font-serif mt-8 text-4xl sm:text-5xl">
            Shipping Details
          </h1>

          <p className="mt-3 text-sm text-neutral-500">
            Enter your delivery information to continue.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          autoComplete="on"
          className="space-y-8"
        >
          {/* Contact Information */}
          <section className="space-y-5">
            <h2 className="border-b border-neutral-200 pb-3 text-lg font-medium">
              Contact Information
            </h2>

            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium"
              >
                Full Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                required
                minLength={2}
                className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium"
              >
                Phone Number
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="numeric"
                placeholder="10-digit mobile number"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                required
                className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>
          </section>

          {/* Shipping Address */}
          <section className="space-y-5">
            <h2 className="border-b border-neutral-200 pb-3 text-lg font-medium">
              Shipping Address
            </h2>

            <div>
              <label
                htmlFor="address-line1"
                className="mb-2 block text-sm font-medium"
              >
                Street Address
              </label>

              <input
                id="address-line1"
                name="address-line1"
                type="text"
                autoComplete="address-line1"
                placeholder="House number, street, area"
                required
                className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="address-line2"
                className="mb-2 block text-sm font-medium"
              >
                Apartment, Floor, Landmark (Optional)
              </label>

              <input
                id="address-line2"
                name="address-line2"
                type="text"
                autoComplete="address-line2"
                placeholder="Apartment, floor, landmark"
                className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="city"
                  className="mb-2 block text-sm font-medium"
                >
                  City
                </label>

                <input
                  id="city"
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  placeholder="Jaipur"
                  required
                  className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
                />
              </div>

              <div>
                <label
                  htmlFor="state"
                  className="mb-2 block text-sm font-medium"
                >
                  State
                </label>

                <input
                  id="state"
                  name="state"
                  type="text"
                  autoComplete="address-level1"
                  placeholder="Rajasthan"
                  required
                  className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pincode"
                  className="mb-2 block text-sm font-medium"
                >
                  PIN Code
                </label>

                <input
                  id="pincode"
                  name="pincode"
                  type="text"
                  autoComplete="postal-code"
                  inputMode="numeric"
                  placeholder="302001"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
                />
              </div>

              <div>
                <label
                  htmlFor="country"
                  className="mb-2 block text-sm font-medium"
                >
                  Country
                </label>

                <input
                  id="country"
                  name="country"
                  type="text"
                  autoComplete="country-name"
                  defaultValue="India"
                  required
                  className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
                />
              </div>
            </div>
          </section>

          {message && (
            <p className="text-sm text-green-700">{message}</p>
          )}

          <button
            type="submit"
            className="w-full bg-[#171717] px-6 py-4 text-sm font-medium tracking-wider text-white transition hover:bg-neutral-800"
          >
            CONTINUE TO PAYMENT
          </button>
        </form>
      </div>
    </main>
  );
}