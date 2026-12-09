import { Resend } from "resend";
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server";

export const prerender = false;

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

    try {
        const { data, error } = await resend.emails.send({
            from: "Website Contact <onboarding@resend.dev>",
            to: toEmail,
            replyTo: email,
            subject: "New website contact message",
            text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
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
