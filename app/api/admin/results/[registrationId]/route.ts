import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminToken } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { getResultData, upsertSubjectMarks } from "@/lib/result-data";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ registrationId: string }> }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  const admin = token ? verifyAdminToken(token) : null;
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { registrationId } = await params;
  const year = req.nextUrl.searchParams.get("year") === "2" ? 2 : 1;
  const { data, error } = await getResultData(registrationId, year);

  if (error || !data) {
    return NextResponse.json({ error }, { status: 400 });
  }

  return NextResponse.json({ result: data });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ registrationId: string }> }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  const admin = token ? verifyAdminToken(token) : null;
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { registrationId } = await params;
  let body: { marks?: unknown; year?: unknown };
  try {
    body = (await req.json()) ?? {};
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { marks } = body;

  // Which exam year these marks are for. Without it the 1st-year result used to be returned
  // after saving 2nd-year marks, which made the form switch back to 1st-year subjects.
  const year = body?.year === 2 || body?.year === "2" ? 2 : 1;

  if (!Array.isArray(marks) || marks.length === 0) {
    return NextResponse.json(
      { error: "marks must be a non-empty array of {subject_id, theory_marks, practical_marks, ca_marks}" },
      { status: 400 }
    );
  }

  for (const m of marks) {
    if (
      !m.subject_id ||
      typeof m.theory_marks !== "number" ||
      typeof m.practical_marks !== "number" ||
      typeof m.ca_marks !== "number"
    ) {
      return NextResponse.json(
        { error: "Each mark entry needs subject_id, theory_marks, practical_marks, ca_marks (numbers)" },
        { status: 400 }
      );
    }
  }

  // Safety: marks may only be written for subjects that belong to THIS student's course AND this year,
  // so one year's marks can never overwrite the other year's.
  const { data: reg } = await supabaseAdmin
    .from("student_registrations")
    .select("course")
    .eq("id", registrationId)
    .maybeSingle();
  if (!reg) {
    return NextResponse.json({ error: "Student registration not found" }, { status: 404 });
  }

  const { data: yearSubjects, error: subjError } = await supabaseAdmin
    .from("course_subjects")
    .select("id")
    .eq("course_name", reg.course)
    .eq("year_number", year);

  if (!subjError) {
    const allowed = new Set((yearSubjects ?? []).map((s) => s.id));
    const stray = marks.find((m: { subject_id: string }) => !allowed.has(m.subject_id));
    if (stray) {
      return NextResponse.json(
        { error: `These marks do not belong to the ${year === 2 ? "2nd" : "1st"} Year subjects. Nothing was saved. Please reload the page and try again.` },
        { status: 400 }
      );
    }
  } else if (!subjError.message?.includes("year_number")) {
    console.error("Result save: subject lookup error:", subjError.message);
    return NextResponse.json({ error: "Could not verify subjects. Please try again." }, { status: 500 });
  }

  const { error: upsertError } = await upsertSubjectMarks(registrationId, marks);
  if (upsertError) {
    return NextResponse.json({ error: upsertError }, { status: 500 });
  }

  const { data, error } = await getResultData(registrationId, year);
  if (error || !data) {
    return NextResponse.json({ error }, { status: 400 });
  }

  return NextResponse.json({ result: data });
}
