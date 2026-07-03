"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function signOut() {
  // NextAuth signOut is handled client-side via next-auth/react signOut()
  // This server action just revalidates and redirects
  revalidatePath("/");
  redirect("/auth/login");
}
