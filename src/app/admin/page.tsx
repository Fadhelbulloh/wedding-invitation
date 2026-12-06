import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { expectedSession } from "@/lib/admin-auth";
import { listHouseholds, readNotes } from "@/lib/households";
import { listReplies } from "@/lib/household-reply";
import HouseholdEditor from "./HouseholdEditor";

export default async function AdminPage() {
  if ((await cookies()).get("admin_session")?.value !== expectedSession())
    redirect("/admin/login");
  const [households, notes, replies] = await Promise.all([
    listHouseholds(),
    readNotes(),
    listReplies(),
  ]);
  return (
    <HouseholdEditor households={households} notes={notes} replies={replies} />
  );
}
