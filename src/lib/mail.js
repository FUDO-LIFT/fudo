import nodemailer from "nodemailer";
import { buildOTPEmailHTML } from "./email-templates/otp-email";
import { buildInviteAppliedEmailHTML } from "./email-templates/invite-applied";
import { buildInviteApprovedEmailHTML } from "./email-templates/invite-approved";
import { buildInviteRejectedEmailHTML } from "./email-templates/invite-rejected";
import { buildThankYouEventEmailHTML } from "./email-templates/thank-you-event";
import { buildRegistrationConfirmationEmailHTML } from "./email-templates/registration-confirmation";
import { buildNewEventEmailHTML } from "./email-templates/new-event";

// Create nodemailer transport using SMTP settings from environment variables
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587", 10),
  secure: process.env.SMTP_PORT === "465", // true for 465, false for 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const FROM_EMAIL = process.env.EMAIL_FROM || "FUDO Lifting Club <psuriya1224@gmail.com>";

export async function sendRegistrationConfirmationEmail(
  to,
  name,
  eventTitle,
  eventDate,
  eventTime,
  locationName,
  qrToken,
  workoutType
) {
  console.log("[SMTP] Sending Event Registration Confirmation to:", to, "from:", FROM_EMAIL);
  try {
    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `Registration Confirmed: ${eventTitle} — FUDO`,
      html: buildRegistrationConfirmationEmailHTML(
        name,
        eventTitle,
        eventDate,
        eventTime,
        locationName,
        qrToken,
        workoutType
      ),
    });
    console.log("[SMTP] Event Confirmation Email sent successfully, messageId:", info.messageId);
    return info;
  } catch (error) {
    console.error("[SMTP] Error sending event confirmation email:", error);
    throw error;
  }
}

export async function sendOTPEmail(to, otp, name) {
  console.log("[SMTP] Sending OTP to:", to, "from:", FROM_EMAIL);
  try {
    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `${otp} — Your FUDO Verification Code`,
      html: buildOTPEmailHTML({ otp, name }),
    });
    console.log("[SMTP] Email sent successfully, messageId:", info.messageId);
    return info;
  } catch (error) {
    console.error("[SMTP] Error sending OTP email:", error);
    throw error;
  }
}

export async function sendInviteAppliedEmail(to, name) {
  console.log("[SMTP] Sending Invite Applied to:", to);
  try {
    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `Application Received — FUDO Lifting Club`,
      html: buildInviteAppliedEmailHTML(name),
    });
    return info;
  } catch (error) {
    console.error("[SMTP] Error sending Invite Applied email:", error);
    throw error;
  }
}

export async function sendInviteApprovedEmail(to, name) {
  console.log("[SMTP] Sending Invite Approved to:", to);
  try {
    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `Application Approved — Welcome to FUDO`,
      html: buildInviteApprovedEmailHTML(name),
    });
    return info;
  } catch (error) {
    console.error("[SMTP] Error sending Invite Approved email:", error);
    throw error;
  }
}

export async function sendInviteRejectedEmail(to, name) {
  console.log("[SMTP] Sending Invite Rejected to:", to);
  try {
    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `Application Status Update — FUDO`,
      html: buildInviteRejectedEmailHTML(name),
    });
    return info;
  } catch (error) {
    console.error("[SMTP] Error sending Invite Rejected email:", error);
    throw error;
  }
}

export async function sendThankYouEventEmail(to, name, eventTitle) {
  console.log("[SMTP] Sending Thank You to:", to);
  try {
    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `Thanks for coming to ${eventTitle} — FUDO`,
      html: buildThankYouEventEmailHTML(name, eventTitle),
    });
    return info;
  } catch (error) {
    console.error("[SMTP] Error sending Thank You email:", error);
    throw error;
  }
}

export async function sendNewEventNotificationEmail(to, name, eventDetails) {
  console.log("[SMTP] Sending New Event Notification to:", to);
  try {
    const info = await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `New Session: ${eventDetails.eventTitle} — FUDO`,
      html: buildNewEventEmailHTML({
        name,
        ...eventDetails,
      }),
    });
    return info;
  } catch (error) {
    console.error("[SMTP] Error sending new event notification email:", error);
    throw error;
  }
}
