import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const getReminderOffsetMinutes = (reminderType: string): number => {
  const mapping: Record<string, number> = {
    at_time: 0,
    "5m": 5,
    "10m": 10,
    "15m": 15,
    "30m": 30,
    "1h": 60,
    "2h": 120,
    "1d": 1440,
    "2d": 2880,
    "1w": 10080,
  };
  return mapping[reminderType] ?? 0;
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    const now = new Date();
    const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1000);

    const { data: schedules, error: fetchError } = await supabase
      .from("schedules")
      .select("*, tasks(id, title, project_id, projects(user_id)), profiles!tasks_user_id_fkey(email)")
      .neq("reminder_type", "none")
      .eq("reminder_sent", false)
      .gte("start_time", now.toISOString())
      .lte("start_time", fiveMinutesFromNow.toISOString());

    if (fetchError) {
      console.error("Error fetching schedules:", fetchError);
      throw fetchError;
    }

    if (!schedules || schedules.length === 0) {
      return new Response(JSON.stringify({ processed: 0 }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let processed = 0;

    for (const schedule of schedules) {
      const reminderType = schedule.reminder_type;
      const offsetMinutes = getReminderOffsetMinutes(reminderType);
      const startTime = new Date(schedule.start_time);
      const reminderTime = new Date(startTime.getTime() - offsetMinutes * 60 * 1000);

      if (now >= reminderTime) {
        const task = schedule.tasks;
        if (!task || !task.projects) {
          console.error("Missing task or project for schedule:", schedule.id);
          continue;
        }

        const userId = task.projects.user_id;

        const { data: profile } = await supabase
          .from("profiles")
          .select("email")
          .eq("id", userId)
          .maybeSingle();

        if (!profile?.email) {
          console.error("No email found for user:", userId);
          continue;
        }

        const functionUrl = `${SUPABASE_URL}/functions/v1/send-schedule-reminder`;
        const response = await fetch(functionUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          },
          body: JSON.stringify({
            scheduleId: schedule.id,
            taskTitle: task.title,
            startTime: schedule.start_time,
            location: schedule.location,
            recipientEmail: profile.email,
          }),
        });

        if (response.ok) {
          await supabase
            .from("schedules")
            .update({ reminder_sent: true })
            .eq("id", schedule.id);
          processed++;
        } else {
          console.error("Failed to send reminder for schedule:", schedule.id);
        }
      }
    }

    return new Response(JSON.stringify({ processed }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error processing reminders:", error);
    return new Response(JSON.stringify({ error: "Failed to process reminders" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
