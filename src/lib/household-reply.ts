import { loadHousehold } from "./households.ts";
import { readJson, updateJson } from "./storage.ts";

export type Answer = "attend" | "decline" | "unanswered";
export type HouseholdReply = {
  answers: Record<string, Answer>;
  plusOneName: string | null;
  message: string;
};
const file = "household-replies.json";
export function listReplies() {
  return readJson<Record<string, HouseholdReply>>(file, {});
}
export async function readHouseholdReply(token: string) {
  const rows = await listReplies();
  return Object.hasOwn(rows, token) ? rows[token] : null;
}
function record(input: unknown): input is Record<string, unknown> {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

export async function saveHouseholdReply(
  token: string,
  input: unknown,
): Promise<HouseholdReply> {
  const h = await loadHousehold(token);
  if (!h) throw new Error("unknown household");
  if (!record(input)) throw new Error("invalid reply");
  const { answers, plusOneName, message } = input;
  if (
    h.members.length < 1 || h.members.length > 2 ||
    (h.members.length === 2 && plusOneName !== null && plusOneName !== "") ||
    !record(answers) ||
    Object.keys(answers).length !== h.members.length ||
    !h.members.every(
      ({ id }) =>
        Object.hasOwn(answers, id) &&
        ["attend", "decline", "unanswered"].some((v) => v === answers[id]),
    ) ||
    !(
      plusOneName === null ||
      (typeof plusOneName === "string" && plusOneName.length <= 120)
    ) ||
    typeof message !== "string" ||
    message.length > 1000
  )
    throw new Error("invalid reply");
  const reply = {
    answers: answers as Record<string, Answer>,
    plusOneName: plusOneName?.trim() || null,
    message,
  };
  await updateJson<Record<string, HouseholdReply>>(file, {}, (all) => ({
    ...all,
    [token]: reply,
  }));
  return reply;
}
