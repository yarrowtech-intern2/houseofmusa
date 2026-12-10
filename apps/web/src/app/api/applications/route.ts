import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { DataError } from "@hausofmusa/data";
import { submitApplication } from "@hausofmusa/data/server";
import { getDb } from "@/lib/api";

// Cloudinary's Node SDK (used inside submitApplication) needs the Node
// runtime, not the Edge runtime Next.js otherwise defaults route handlers to.
export const runtime = "nodejs";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const resume = formData.get("resume");
    if (!(resume instanceof File)) {
      return NextResponse.json({ message: "A resume file is required." }, { status: 400 });
    }
    const coverLetter = formData.get("coverLetter");

    await submitApplication(
      getDb(),
      {
        roleId: readString(formData, "roleId"),
        fullName: readString(formData, "fullName"),
        email: readString(formData, "email"),
        phone: readString(formData, "phone"),
        linkedinUrl: readString(formData, "linkedinUrl"),
        githubUrl: readString(formData, "githubUrl"),
        portfolioUrl: readString(formData, "portfolioUrl"),
        expectedSalary: readString(formData, "expectedSalary"),
        experienceYears: Number(readString(formData, "experienceYears") || 0),
        skills: readString(formData, "skills")
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        availability: readString(formData, "availability"),
      },
      { resume, coverLetter: coverLetter instanceof File ? coverLetter : null },
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof DataError) {
      return NextResponse.json({ message: err.message, fieldErrors: err.fieldErrors }, { status: err.status });
    }
    if (err instanceof ZodError) {
      return NextResponse.json({ message: err.issues[0]?.message ?? "Invalid submission." }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ message: "Something went wrong — please try again." }, { status: 500 });
  }
}
