"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendJson } from "@/lib/api-client";
import { btn } from "@/lib/ui";

export default function LogoutButton() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      className={`${btn.ghost} cursor-pointer`}
      onClick={async () => {
        const result = await sendJson("/api/auth/logout", {});
        if (!result.ok) return setFailed(true);
        router.replace("/");
        router.refresh();
      }}
    >
      {failed ? "Try logging out again" : "Log out"}
    </button>
  );
}
