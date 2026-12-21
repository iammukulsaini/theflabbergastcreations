interface ContactEmailPayload {
  name: string;
  email: string;
  phone: string;
  message: string;
  toEmail: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendContactEmail(payload: ContactEmailPayload): Promise<{
  sent: boolean;
  reason?: string;
}> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.info(
      "[Contact Email] RESEND_API_KEY is not set; inquiry saved to database only."
    );
    return { sent: false, reason: "missing-api-key" };
  }

  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "The Flabbergast Creations <onboarding@resend.dev>";
  const toEmail =
    process.env.CONTACT_TO_EMAIL?.trim() ||
    payload.toEmail ||
    "theflabbergastcreations@gmail.com";

  const html = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: #f7f5f1; color: #100f17; padding: 32px; border: 1px solid #dfddd7;">
      <p style="font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: #c1994f; margin: 0 0 8px;">New Studio Inquiry</p>
      <h1 style="font-size: 26px; font-weight: normal; margin: 0 0 24px;">The Flabbergast Creations</h1>
      <table style="width: 100%; border-collapse: collapse; font-family: sans-serif; font-size: 14px;">
        <tr>
          <td style="padding: 8px 0; color: #7d7d84; width: 100px;">Name</td>
          <td style="padding: 8px 0; font-weight: 600;">${escapeHtml(payload.name)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #7d7d84;">Email</td>
          <td style="padding: 8px 0;"><a href="mailto:${escapeHtml(payload.email)}" style="color: #100f17;">${escapeHtml(payload.email)}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #7d7d84;">Phone</td>
          <td style="padding: 8px 0;">${escapeHtml(payload.phone || "Not provided")}</td>
        </tr>
      </table>
      <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #dfddd7; font-family: sans-serif; font-size: 14px; line-height: 1.6; white-space: pre-line;">
        ${escapeHtml(payload.message)}
      </div>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: payload.email,
        subject: `New Portfolio Inquiry from ${payload.name}`,
        html,
        text: `Name: ${payload.name}\nEmail: ${payload.email}\nPhone: ${payload.phone || "N/A"}\n\n${payload.message}`,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("[Contact Email] Resend API error:", errText);
      return { sent: false, reason: "resend-error" };
    }

    return { sent: true };
  } catch (err) {
    console.error("[Contact Email] Network error:", err);
    return { sent: false, reason: "network-error" };
  }
}
