import { buildBaseEmailLayout } from "./base";

export function buildInviteApprovedEmailHTML(name) {
  const content = `
    <!-- Greeting -->
    <div style="font-size:12px;color:#FF1A1A;text-transform:uppercase;letter-spacing:3px;margin-bottom:8px;font-weight:700;">
      Application Approved
    </div>
    <div style="font-size:24px;font-weight:700;color:#FFFFFF;margin-bottom:24px;letter-spacing:-0.5px;">
      Welcome to the Brotherhood, ${name}.
    </div>

    <!-- Message -->
    <div style="font-size:15px;color:#A0A0A0;line-height:1.6;margin-bottom:32px;">
      Your application has been manually reviewed and approved. You now have full access to view upcoming sessions and register for events.
      <br /><br />
      We expect discipline, punctuality, and respect from all our members. Train like you belong here.
    </div>

    <!-- CTA Button -->
    <div style="text-align:center;margin-bottom:36px;">
      <a href="https://fudolifting.club/auth/login" style="display:inline-block;background:linear-gradient(135deg, #FF1A1A 0%, #CC0000 100%);color:#FFFFFF;font-weight:600;font-size:14px;letter-spacing:1px;text-transform:uppercase;text-decoration:none;padding:14px 32px;border-radius:8px;box-shadow:0 4px 12px rgba(255, 26, 26, 0.3);">
        Login to your Account
      </a>
    </div>

    <!-- Divider -->
    <div style="height:1px;background:linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%);margin-bottom:24px;"></div>

    <!-- Security notice -->
    <div style="font-size:13px;color:#666666;line-height:1.5;">
      If you have issues logging in, simply reply to this email.
    </div>
  `;

  return buildBaseEmailLayout("Application Approved — FUDO", content);
}
