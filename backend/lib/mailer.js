require("dotenv").config();
const nodemailer = require("nodemailer");

// Fill SMTP_HOST/PORT/USER/PASS in backend/.env with Mailtrap or Gmail SMTP credentials for local testing.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendMail = (to, subject, text) =>
  transporter.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject,
    text,
  });

module.exports = { sendMail };
