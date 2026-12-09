
import { readJsonBody } from "@/lib/server/read-json-body";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Compatibility layer for tables or columns missing from generated Supabase types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AdminDb = any;

type TaskStatus =
  | "todo"
  | "in_progress"
  | "review"
  | "completed"
  | "blocked";

type ProjectRow = {
  id: string;
  title: string | null;
  description: string | null;
  status: string | null;
  deadline: string | null;
  client_id: string | null;
};

type ProjectRequestRow = {
  id: string;
  project_id: string | null;
  status: string | null;
  message: string | null;
  created_at: string;
  updated_at: string | null;
};

type TaskRow = {
  id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus | string;
  priority: string | null;
  due_date: string | null;
  assigned_to: string;
  created_at: string;
  updated_at: string | null;
};

const headers = {
  "Cache-Control": "private, no-store",
};

const allowedStatuses: readonly TaskStatus[] = [
  "todo",
  "in_progress",
  "review",
  "completed",
  "blocked",
];

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers });
}

async function findClientForUser(admin: AdminDb, userId: string) {
  const byAuthUser = await admin
    .from("clients")
    .select("id")
    .eq("auth_user_id", userId)
    .maybeSingle();

  if (!byAuthUser.error && byAuthUser.data) {
    return byAuthUser.data;
  }

  if (byAuthUser.error) {
    throw byAuthUser.error;
  }

  return byAuthUser.data;
}

export async function GET() {
  const supabase = await createClient();
  const { data: auth, error: authError } =
    await supabase.auth.getUser();

  if (authError || !auth.user) {
    return errorResponse(
      "Sign in to view your projects and tasks.",
      401
    );
  }

  try {
    const admin: AdminDb = createAdminClient();
    const { data: accountProfile, error: accountProfileError } = await admin
      .from("profiles")
      .select("account_type")
      .eq("id", auth.user.id)
      .maybeSingle();
    if (accountProfileError) throw accountProfileError;
    if (accountProfile?.account_type !== "student") {
      return errorResponse("This workspace is available to student accounts only.", 403);
    }

    const client = await findClientForUser(
      admin,
      auth.user.id
    );

    const [projectResult, requestResult, taskResult] =
      await Promise.all([
        client
          ? admin
              .from("projects")
              .select("id,title,description,status,deadline,client_id")
              .eq("client_id", client.id)
              .order("created_at", { ascending: false })
              .limit(100)
          : Promise.resolve({ data: [], error: null }),

        admin
          .from("project_requests")
          .select("id,project_id,status,message,created_at,updated_at")
          .or(`user_id.eq.${auth.user.id},client_id.eq.${client?.id ?? "00000000-0000-0000-0000-000000000000"}`)
          .order("created_at", { ascending: false })
          .limit(100),

        admin
          .from("tasks")
          .select("id,project_id,title,description,status,priority,due_date,assigned_to,created_at,updated_at")
          .eq("assigned_to", auth.user.id)
          .order("created_at", { ascending: false })
          .limit(200),
      ]);

    // Keep each workspace section independent: a legacy request/task schema
    // must not hide valid projects already linked to the signed-in client.
    const workspaceWarnings = [
      projectResult.error ? `Projects: ${projectResult.error.message}` : "",
      requestResult.error ? `Requests: ${requestResult.error.message}` : "",
      taskResult.error ? `Tasks: ${taskResult.error.message}` : "",
    ].filter(Boolean);

    const clientProjects =
      (projectResult.data ?? []) as ProjectRow[];

    const requests =
      (requestResult.error ? [] : requestResult.data ?? []) as ProjectRequestRow[];

    const tasks =
      (taskResult.error ? [] : taskResult.data ?? []) as TaskRow[];

    const projectIds = [
      ...new Set<string>(
        [
          ...clientProjects.map((item) => item.id),
          ...requests.map((item) => item.project_id),
          ...tasks.map((item) => item.project_id),
        ].filter(
          (id): id is string =>
            typeof id === "string" && id.length > 0
        )
      ),
    ];

    // Load projects referenced by the user's requests or tasks,
    // including projects without a linked client record.
    const relatedProjectsResult = projectIds.length
      ? await admin
          .from("projects")
          .select(
            "id,title,description,status,deadline,client_id"
          )
          .in("id", projectIds)
      : { data: [], error: null };

    if (relatedProjectsResult.error) {
      throw relatedProjectsResult.error;
    }

    const relatedProjects =
      (relatedProjectsResult.data ?? []) as ProjectRow[];

    const projectById = new Map<string, ProjectRow>(
      relatedProjects.map(
        (item): [string, ProjectRow] => [item.id, item]
      )
    );

    const nameMap = new Map<string, string>(
      relatedProjects.map(
        (item): [string, string] => [
          item.id,
          item.title || "Project",
        ]
      )
    );

    const tasksByProject = new Map<string, TaskRow[]>();
    for (const task of tasks) {
      if (!task.project_id) continue;
      const projectTasks = tasksByProject.get(task.project_id) ?? [];
      projectTasks.push(task);
      tasksByProject.set(task.project_id, projectTasks);
    }

    const projects = projectIds
      .map((id) => projectById.get(id))
      .filter(
        (item): item is ProjectRow => item !== undefined
      )
      .map((item) => {
        const projectTasks = tasksByProject.get(item.id) ?? [];
        const completedTasks = projectTasks.filter(
          (task) => task.status === "completed"
        ).length;
        const progress = item.status === "completed"
          ? 100
          : projectTasks.length > 0
            ? Math.round((completedTasks / projectTasks.length) * 100)
            : 0;

        return {
          ...item,
          title: item.title || "Project",
          progress_percent: progress,
        };
      });

    return NextResponse.json(
      {
        projects,

        requests: requests.map((item) => ({
          ...item,
          project_title: item.project_id
            ? nameMap.get(item.project_id) || "Project"
            : "Project",
        })),

        tasks: tasks.map((item) => ({
          ...item,
          project_title: item.project_id
            ? nameMap.get(item.project_id) || "Project"
            : "Project",
        })),
        warnings: workspaceWarnings,
      },
      { headers }
    );
  } catch (error) {
    console.error("Student workspace load failed:", error);

    return errorResponse(
      "Could not load projects, requests, or tasks. Verify the project and task schema and migrations.",
      500
    );
  }
}

export async function PATCH(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return errorResponse("Request origin could not be verified.", 403);
  try {
    if (new URL(origin).origin !== new URL(request.url).origin) {
      return errorResponse("Invalid request origin.", 403);
    }
  } catch {
    return errorResponse("Invalid request origin.", 403);
  }

  const supabase = await createClient();
  const { data: auth, error: authError } =
    await supabase.auth.getUser();

  if (authError || !auth.user) {
    return errorResponse(
      "Sign in to update a task.",
      401
    );
  }

  const body = await readJsonBody(request, 2_048);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return errorResponse("Invalid or oversized JSON body.", 400);
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("taskId" in body) ||
    !("status" in body) ||
    typeof body.taskId !== "string" ||
    body.taskId.trim().length === 0 ||
    typeof body.status !== "string" ||
    !allowedStatuses.includes(body.status as TaskStatus)
  ) {
    return errorResponse(
      "A valid task and status are required.",
      400
    );
  }

  const taskId = body.taskId;
  const status = body.status as TaskStatus;

  try {
    const admin: AdminDb = createAdminClient();
    const { data: accountProfile, error: accountProfileError } = await admin
      .from("profiles")
      .select("account_type")
      .eq("id", auth.user.id)
      .maybeSingle();
    if (accountProfileError) throw accountProfileError;
    if (accountProfile?.account_type !== "student") {
      return errorResponse("Only student accounts can update student workspace tasks.", 403);
    }

    const { data: task, error: taskError } = await admin
      .from("tasks")
      .select("id,assigned_to,status")
      .eq("id", taskId)
      .maybeSingle();

    if (taskError) {
      throw taskError;
    }

    if (!task || task.assigned_to !== auth.user.id) {
      return errorResponse(
        "This task is not assigned to your account.",
        404
      );
    }

    const { data, error } = await admin
      .from("tasks")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", taskId)
      .eq("assigned_to", auth.user.id)
      .select("id,status,updated_at")
      .single();

    if (error) {
      throw error;
    }

    await admin.from("student_activity_logs").insert({
      user_id: auth.user.id,
      activity_type: "task_updated",
      title: "Task status updated",
      description: `Task status changed to ${status.replaceAll("_", " ")}.`,
      metadata: { task_id: taskId, status },
    });

    return NextResponse.json(
      { task: data },
      { headers }
    );
  } catch (error) {
    console.error("Student task update failed:", error);

    return errorResponse(
      "Could not update this task.",
      500
    );
  }
}
