import nodemailer from "nodemailer";

export async function sendVerificationEmail(email: string, token: string, origin: string) {
  const user = process.env.GMAIL_USER;
  const password = process.env.GMAIL_APP_PASSWORD;
  if (!user || !password) throw new Error("Gmail sending variables are not configured");

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass: password },
  });

  const verificationLink = `${origin}/api/auth/verify-email?token=${encodeURIComponent(token)}`;
  await transporter.sendMail({
    from: `NexusCrew <${user}>`,
    to: email,
    subject: "Confirme ton adresse e-mail NexusCrew",
    text: `Clique sur ce lien pour confirmer ton adresse e-mail NexusCrew : ${verificationLink}`,
    html: `<p>Bienvenue sur NexusCrew.</p><p><a href="${verificationLink}">Confirmer mon adresse e-mail</a></p><p>Ce lien expire dans 24 heures.</p>`,
  });
}
