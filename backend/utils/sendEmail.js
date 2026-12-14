// backend/utils/sendEmail.js
import nodemailer from "nodemailer";

const sendEmail = async ({ to, subject, text }) => {
  try {
    // Create transporter using SMTP
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,       // e.g., "smtp.gmail.com"
      port: process.env.EMAIL_PORT,       // e.g., 465 for SSL
      secure: process.env.EMAIL_SECURE === "true", // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,     // your email address
        pass: process.env.EMAIL_PASS,     // your email password or app password
      },
    });

    // Email options
    const mailOptions = {
      from: `"Health App" <${process.env.EMAIL_USER}>`, // sender address
      to,     // recipient
      subject,
      text,
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.messageId);
  } catch (err) {
    console.error("Email sending failed:", err);
    throw new Error("Email could not be sent");
  }
};

export default sendEmail;
