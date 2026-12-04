const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY);

const sendEmail = async (to, subject, html) => {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const from =
    process.env.EMAIL_FROM ||
    (process.env.EMAIL_USER
      ? `Celebrita <${process.env.EMAIL_USER}>`
      : "Celebrita <onboarding@resend.dev>");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject,
      html,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Resend API error (${response.status}): ${errorText}`);
  }
};

module.exports = { sendEmail, isEmailConfigured };