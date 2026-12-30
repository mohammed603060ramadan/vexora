import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const headers = { "Cache-Control": "private, no-store" };

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers });
}

function validOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  if (!validOrigin(request)) return json({ error: "Invalid request origin." }, 403);

  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return json({ error: "Authentication required." }, 401);
  }
  if (authData.user.app_metadata?.role !== "admin") {
    return json({ error: "Administrator access required." }, 403);
  }

  try {
    const admin = createAdminClient();
    const { data: enrollments, error: enrollmentsError } = await admin
      .from("enrollments")
      .select("id,student_id,course_id,status,progress_percent,enrolled_at")
      .order("enrolled_at", { ascending: false })
      .limit(2000);

    if (enrollmentsError) throw enrollmentsError;

    const rows = enrollments ?? [];
    const courseIds = [...new Set(rows.map((row: { course_id: string }) => row.course_id))];
    const studentIds = [...new Set(rows.map((row: { student_id: string }) => row.student_id))];

    const [coursesResult, profilesResult] = await Promise.all([
      courseIds.length
        ? admin.from("courses").select("id,title,slug").in("id", courseIds)
        : Promise.resolve({ data: [], error: null }),
      studentIds.length
        ? admin.from("profiles").select("id,full_name").in("id", studentIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (coursesResult.error) throw coursesResult.error;
    if (profilesResult.error) throw profilesResult.error;

    const courses = Object.fromEntries((coursesResult.data ?? []).map((course: { id: string }) => [course.id, course]));
    const profiles = Object.fromEntries((profilesResult.data ?? []).map((profile: { id: string }) => [profile.id, profile]));

    return json({ enrollments: rows, courses, profiles });
  } catch (error) {
    console.error("Admin course enrollments read failed:", error instanceof Error ? error.message : "Unknown error");
    return json({ error: "Could not load course enrollments. Please try again." }, 500);
  }
}
