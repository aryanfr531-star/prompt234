// Server helper to read which demo student is currently selected in the browser cookie.

import { cookies } from "next/headers";
import { ACTIVE_USER_COOKIE, DEFAULT_USER_ID, DEMO_USERS, type DemoUserProfile } from "./demo-users";

export async function getActiveDemoUser(): Promise<DemoUserProfile> {
  const store = await cookies();
  const id = store.get(ACTIVE_USER_COOKIE)?.value ?? DEFAULT_USER_ID;
  return DEMO_USERS.find((u) => u.id === id) ?? DEMO_USERS[0];
}
