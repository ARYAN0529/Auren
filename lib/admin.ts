import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
// ye verify kare ga ki admin hai ya nahi
// Call this at the top of every admin page AND every admin server action
export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");

  // Role is read from the DB, never from anything the browser sends
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
                         
  if (profile?.role !== "admin") redirect("/");
  return user;
}