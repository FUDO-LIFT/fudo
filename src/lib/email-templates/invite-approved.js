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

    <!-- Community Channels Card -->
    <div style="background-color:#222222;border:1px solid #333333;border-radius:12px;padding:24px;margin-bottom:32px;text-align:center;">
      <div style="font-size:16px;font-weight:700;color:#FFFFFF;margin-bottom:8px;text-transform:uppercase;letter-spacing:1px;">
        Join the Club Channels
      </div>
      <div style="font-size:14px;color:#A0A0A0;line-height:1.5;margin-bottom:20px;">
        Join our official WhatsApp group for real-time updates and follow our Instagram for session recaps and announcements.
      </div>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;margin:0 auto;">
        <tr>
          <td align="center">
            <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
              <tr>
                <td style="padding: 0 8px;">
                  <a href="https://chat.whatsapp.com/Jl32ETp8rWMD8SYWRzTdTf?mode=gi_t" style="display:inline-block;background-color:#25D366;color:#FFFFFF;font-weight:600;font-size:12px;letter-spacing:0.5px;text-transform:uppercase;text-decoration:none;padding:10px 20px;border-radius:6px;">
                    Join WhatsApp
                  </a>
                </td>
                <td style="padding: 0 8px;">
                  <a href="https://instagram.com/fudoliftingclub" style="display:inline-block;background-color:#FF1A1A;color:#FFFFFF;font-weight:600;font-size:12px;letter-spacing:0.5px;text-transform:uppercase;text-decoration:none;padding:10px 20px;border-radius:6px;">
                    Instagram
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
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
