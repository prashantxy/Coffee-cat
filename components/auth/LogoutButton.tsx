"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { btn } from "@/lib/ui";

export default function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className={`${btn.ghost} cursor-pointer`}
      onClick={async () => {
        await createClient().auth.signOut({ scope: "local" });
        router.replace("/");
        router.refresh();
      }}
    >
      Log out
    </button>
  );
}
