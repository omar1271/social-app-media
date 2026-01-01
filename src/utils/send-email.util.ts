import "dotenv/config";
import type { SentMessageInfo } from "nodemailer";

import nodemailer, { Transporter } from "nodemailer";
import "dotenv/config";

const transporter: Transporter = nodemailer.createTransport({
  service: "Gmail",
  auth: {
    user: process.env.GOOGLE_EMAIL_TARNSPORTER,
    pass: process.env.GOOGLE_EMAIL_TARNSPORTER_PASSWORD,
  },
});

const sendEmail = async (
  to: string,
  subject: string,
  html?: string,
  text?: string
): Promise<SentMessageInfo> => {
  const info = await transporter.sendMail({
    from: `"Social-media App" <${process.env.GOOGLE_EMAIL_TARNSPORTER}>`,
    to,
    subject,
    text,
    html,
  });

  return info;
};

export default sendEmail;
