import { buildBaseEmailLayout } from "./base";

export function buildInviteRejectedEmailHTML(name) {
  const content = `
    <!-- Greeting -->
    <div style="font-size:12px;color:#888888;text-transform:uppercase;letter-spacing:3px;margin-bottom:8px;font-weight:600;">
      Application Status Update
    </div>
    <div style="font-size:24px;font-weight:700;color:#FFFFFF;margin-bottom:24px;letter-spacing:-0.5px;">
      Hi ${name},
    </div>

    <!-- Message -->
    <div style="font-size:15px;color:#A0A0A0;line-height:1.6;margin-bottom:32px;">
      Thank you for your interest in joining the FUDO Lifting Club. After reviewing your application, we are currently unable to offer you a spot in the club at this time.
      <br /><br />
      Due to limited capacity and our strict community guidelines, we have to make difficult decisions to maintain the environment for our current members. We appreciate your understanding.
    </div>

    <!-- Divider -->
    <div style="height:1px;background:linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%);margin-bottom:24px;"></div>

    <!-- Security notice -->
    <div style="font-size:13px;color:#666666;line-height:1.5;">
      We wish you the best in your lifting journey.
    </div>
  `;

  return buildBaseEmailLayout("Update on your application — FUDO", content);
}
