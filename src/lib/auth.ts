import { cookies } from "next/headers";

export const SESSION_COOKIE = "lexum_admin";

/** 현재 요청이 관리자 세션을 가지고 있는지 */
export async function isAuthed(): Promise<boolean> {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) return false;
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value === secret;
}
