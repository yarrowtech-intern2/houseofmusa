"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ContactDetails } from "@hausofmusa/types";
import { contactSchema, contactBudgetValues, projectTypeValues, type ContactInput } from "@hausofmusa/schemas";
import { Button, Input, Label, Textarea } from "@hausofmusa/ui";
import { DataError, getPublicSettings, submitContact } from "@hausofmusa/data";
import { CAN_USE_API, getDb } from "@/lib/api";
import { BUDGET_LABELS, CONTACT_PROJECT_TYPE_LABELS } from "@/lib/contactLabels";

const inputClassName =
  "h-auto rounded-none border-0 border-b border-black/30 bg-white px-0 py-2 text-black placeholder:text-black/40 backdrop-blur-none focus-visible:outline-none focus-visible:ring-0 focus-visible:border-black";
const labelClassName = "normal-case tracking-normal text-black/60";
const selectClassName =
  "flex h-auto w-full rounded-none border-0 border-b border-black/30 bg-white px-0 py-2 text-sm text-black focus-visible:outline-none focus-visible:border-black";

export function ConsultationForm({
  contactDetails = { email: "official@houseofmusa.co.in" },
  onClose,
}: {
  contactDetails?: ContactDetails;
  onClose?: () => void;
}) {
  const [liveContactDetails, setLiveContactDetails] = useState(contactDetails);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema) });

  useEffect(() => {
    setSubmitted(false);
    setServerError(null);
    reset();
  }, [reset]);

  useEffect(() => {
    setLiveContactDetails(contactDetails);
  }, [contactDetails]);

  useEffect(() => {
    if (!CAN_USE_API) return;

    let cancelled = false;

    getPublicSettings(getDb())
      .then((settings) => {
        if (!cancelled && settings.contactDetails) setLiveContactDetails(settings.contactDetails);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  const onSubmit = async (values: ContactInput) => {
    setServerError(null);
    try {
      await submitContact(getDb(), values);
      setSubmitted(true);
      reset();
    } catch (err) {
      setServerError(
        err instanceof DataError && err.status < 500 ? err.message : "Something went wrong - please try again.",
      );
    }
  };

  if (!CAN_USE_API) {
    return (
      <div className="mt-6 flex flex-col gap-3 text-sm text-black/70">
        <p>Reach us directly:</p>
        <a href={`mailto:${liveContactDetails.email}`} className="font-medium text-black underline">
          {liveContactDetails.email}
        </a>
        {liveContactDetails.phone && <span>{liveContactDetails.phone}</span>}
        {onClose && (
          <Button
            className="mt-5 h-auto w-full rounded-none bg-transparent px-0 py-2 text-black underline shadow-none hover:translate-y-0 hover:bg-transparent hover:shadow-none"
            onClick={onClose}
          >
            Close
          </Button>
        )}
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-start gap-4 py-6">
        <h2 className="text-2xl font-semibold text-black">Request received</h2>
        <p className="max-w-sm text-sm text-black/70">
          Thanks for reaching out - we review every request personally and will follow up shortly.
        </p>
        {onClose && (
          <Button
            className="mt-2 h-auto w-full rounded-none bg-transparent px-0 py-2 text-black underline shadow-none hover:translate-y-0 hover:bg-transparent hover:shadow-none"
            onClick={onClose}
          >
            Close
          </Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-name" className={labelClassName}>
            Name
          </Label>
          <Input id="contact-name" className={inputClassName} {...register("name")} />
          {errors.name && <span className="text-xs text-red-600">{errors.name.message}</span>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-email" className={labelClassName}>
            Email
          </Label>
          <Input id="contact-email" type="email" className={inputClassName} {...register("email")} />
          {errors.email && <span className="text-xs text-red-600">{errors.email.message}</span>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-phone" className={labelClassName}>
            Phone (optional)
          </Label>
          <Input id="contact-phone" type="tel" className={inputClassName} {...register("phone")} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-company" className={labelClassName}>
            Company (optional)
          </Label>
          <Input id="contact-company" className={inputClassName} {...register("company")} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-budget" className={labelClassName}>
            Budget
          </Label>
          <select id="contact-budget" defaultValue="" {...register("budget")} className={selectClassName}>
            <option value="" disabled>
              Select a range
            </option>
            {contactBudgetValues.map((value) => (
              <option key={value} value={value}>
                {BUDGET_LABELS[value]}
              </option>
            ))}
          </select>
          {errors.budget && <span className="text-xs text-red-600">{errors.budget.message}</span>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-projectType" className={labelClassName}>
            Project Type
          </Label>
          <select id="contact-projectType" defaultValue="" {...register("projectType")} className={selectClassName}>
            <option value="" disabled>
              Select a type
            </option>
            {projectTypeValues.map((value) => (
              <option key={value} value={value}>
                {CONTACT_PROJECT_TYPE_LABELS[value]}
              </option>
            ))}
          </select>
          {errors.projectType && <span className="text-xs text-red-600">{errors.projectType.message}</span>}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="contact-message" className={labelClassName}>
          Message
        </Label>
        <Textarea
          id="contact-message"
          rows={4}
          className={inputClassName}
          {...register("message")}
        />
        {errors.message && <span className="text-xs text-red-600">{errors.message.message}</span>}
      </div>

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <Button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 h-auto w-fit rounded-none bg-transparent px-0 py-2 text-black underline shadow-none hover:translate-y-0 hover:bg-transparent hover:shadow-none"
      >
        {isSubmitting ? "Sending..." : "Send Request"}
      </Button>
    </form>
  );
}
