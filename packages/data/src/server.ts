// Server-only entry point (import via "@hausofmusa/data/server") — never
// import this from a "use client" component. Everything here either holds a
// secret (Cloudinary API key/secret) or wraps something that does, so
// bundling it into a browser build would both break the build (the
// Cloudinary Node SDK uses Node core modules) and leak credentials.
import { applicationSchema, type ApplicationInput } from "@hausofmusa/schemas";
import type { PaginatedResult } from "@hausofmusa/types";
import type { ApplicationWithRole } from "./types";
import { DataError, paginate, raise, type Db } from "./core";
import { signPrivateFileUrl, uploadPrivateFile } from "./cloudinary";
import { listApplications } from "./admin";

export const APPLICATION_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
export const APPLICATION_FILE_MAX_BYTES = 5 * 1024 * 1024;

function assertApplicationFile(file: File, label: string) {
  if (!APPLICATION_FILE_TYPES.includes(file.type)) {
    throw new DataError(400, `${label}: only PDF or Word documents are accepted`);
  }
  if (file.size > APPLICATION_FILE_MAX_BYTES) {
    throw new DataError(400, `${label}: file must be 5MB or smaller`);
  }
}

/** Uploads the resume/cover letter to Cloudinary and inserts the application row. */
export async function submitApplication(
  db: Db,
  input: Omit<ApplicationInput, "skills"> & { skills: string[] },
  files: { resume: File; coverLetter?: File | null },
): Promise<void> {
  const parsed = applicationSchema.parse(input);

  assertApplicationFile(files.resume, "Resume");
  if (files.coverLetter) assertApplicationFile(files.coverLetter, "Cover letter");

  const resumePublicId = await uploadPrivateFile(files.resume, "resume");
  const coverLetterPublicId = files.coverLetter ? await uploadPrivateFile(files.coverLetter, "cover letter") : null;

  const { error } = await db.from("applications").insert({
    role_id: parsed.roleId,
    full_name: parsed.fullName,
    email: parsed.email,
    phone: parsed.phone,
    resume_url: resumePublicId,
    cover_letter_url: coverLetterPublicId,
    linkedin_url: parsed.linkedinUrl || null,
    github_url: parsed.githubUrl || null,
    portfolio_url: parsed.portfolioUrl || null,
    expected_salary: parsed.expectedSalary || null,
    experience_years: parsed.experienceYears,
    skills: parsed.skills,
    availability: parsed.availability,
  });
  if (error?.code === "23503") throw new DataError(404, "Selected role no longer exists");
  raise(error);
}

/** Same as listApplications, but with resumeUrl/coverLetterUrl turned into short-lived signed download links. */
export async function listApplicationsWithSignedFiles(
  db: Db,
  query: { page?: number; pageSize?: number } = {},
): Promise<PaginatedResult<ApplicationWithRole>> {
  const result = await listApplications(db, query);
  const items = result.items.map((item) => ({
    ...item,
    resumeUrl: item.resumeUrl ? signPrivateFileUrl(item.resumeUrl) : "",
    coverLetterUrl: item.coverLetterUrl ? signPrivateFileUrl(item.coverLetterUrl) : undefined,
  }));
  return paginate(items, result.total, { page: result.page, pageSize: result.pageSize });
}
