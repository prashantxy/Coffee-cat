"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendJson } from "@/lib/api-client";

/** Sends an admin change, then reloads the page data. */
export function useSave() {
  const router = useRouter();
  const [state, setState] = useState<{ busy?: boolean; error?: string; saved?: boolean }>({});

  async function save<T>(url: string, body: unknown, method: "POST" | "PATCH" = "PATCH"): Promise<T | null> {
    setState({ busy: true });
    const result = await sendJson<T>(url, body, method);
    setState(result.ok ? { saved: true } : { error: result.error });
    if (!result.ok) return null;
    router.refresh();
    return result.data;
  }
  return { ...state, save };
}
