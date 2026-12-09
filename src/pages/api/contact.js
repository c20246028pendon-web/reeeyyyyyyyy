import { Resend } from "resend";
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server";

export const prerender = false;

function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };

        return entities[character];
    });
}

export async function POST({ request, redirect }) {
    let formData;

    try {
        formData = await request.formData();
    } catch (error) {
        console.error("Could not parse contact form data", error);
        return redirect("/error", 303);
    }

    if (formData.get("site_check")) {
        console.warn("Skipped contact submission because the honeypot was filled");
        return redirect("/thanks", 303);
    }

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (
        !name ||
        !emailLooksValid ||
        !message ||
        name.length > 100 ||
        message.length > 2000
    ) {
        return redirect("/error", 303);
    }

    const apiKey = String(RESEND_API_KEY ?? "").trim();
    const toEmail = String(CONTACT_TO_EMAIL ?? "").trim();

    if (!apiKey || !toEmail) {
        console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
        return redirect("/error", 303);
    }

    const resend = new Resend(apiKey);
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");

    try {
        const { data, error } = await resend.emails.send({
            from: "Website Contact <onboarding@resend.dev>",
            to: toEmail,
            replyTo: email,
            subject: "New website contact message",
            text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
            html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>New website contact message</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#09090b;font-family:Arial,Helvetica,sans-serif;color:#f4f4f5;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;border:1px solid #27272a;border-radius:20px;overflow:hidden;background-color:#111113;">
      <tr>
        <td style="padding:28px 32px;border-bottom:1px solid #27272a;">
          <p style="margin:0;color:#facc15;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">@whoisrey &nbsp; / &nbsp; Portfolio</p>
          <h1 style="margin:18px 0 0;font-size:26px;line-height:1.25;color:#fafafa;">A new message has arrived</h1>
          <p style="margin:10px 0 0;font-size:14px;line-height:1.6;color:#a1a1aa;">Someone reached out through your contact form.</p>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:22px;">
            <tr>
              <td style="padding-bottom:6px;color:#a1a1aa;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">From</td>
            </tr>
            <tr>
              <td style="color:#fafafa;font-size:16px;font-weight:700;line-height:1.5;">${safeName}</td>
            </tr>
            <tr>
              <td style="color:#facc15;font-size:14px;line-height:1.6;">${safeEmail}</td>
            </tr>
          </table>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #3f3f46;border-radius:12px;background-color:#18181b;">
            <tr>
              <td style="padding:20px;color:#e4e4e7;font-size:15px;line-height:1.75;overflow-wrap:anywhere;">${safeMessage}</td>
            </tr>
          </table>
          <p style="margin:24px 0 0;color:#a1a1aa;font-size:13px;line-height:1.6;">Reply directly to this email to get back to ${safeName}.</p>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 32px;border-top:1px solid #27272a;color:#71717a;font-size:12px;line-height:1.6;">
          Sent from the contact form on Johnrey Pendon's portfolio.
        </td>
      </tr>
    </table>
  </body>
</html>`,
        });

        if (error) {
            console.error("Resend rejected contact email", error);
            return redirect("/error", 303);
        }

        if (data?.id) {
            console.info("Resend accepted contact email", { id: data.id });
        }

        return redirect("/thanks", 303);
    } catch (error) {
        console.error("Failed to send contact email", error);
        return redirect("/error", 303);
    }
}
