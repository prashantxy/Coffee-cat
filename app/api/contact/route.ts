import { sendEmail } from "@/lib/email/send";
import { contactEmail } from "@/lib/email/templates";
import { requireEnv } from "@/lib/env";
import { clientIp, handle, parseBody, rateLimit } from "@/lib/http";
import { contactSchema } from "@/lib/validators";

export async function POST(request: Request) {
  return handle("contact", async () => {
    await rateLimit(`contact:${clientIp(request)}`, 5, 3600);
    const input = await parseBody(request, contactSchema);
    // Stops many addresses together from using up the quota that order emails need.
    await rateLimit("contact:all", 50, 86_400);
    await sendEmail(requireEnv("ADMIN_EMAIL"), contactEmail(input), { replyTo: input.email });
    return Response.json({ success: true });
  });
}
