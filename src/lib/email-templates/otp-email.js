import { buildBaseEmailLayout } from "./base";

export function buildOTPEmailHTML({ otp, name }) {
  const digits = otp.split("");

  const content = `
    <!-- Greeting -->
    <div style="font-size:12px;color:#888888;text-transform:uppercase;letter-spacing:3px;margin-bottom:8px;font-weight:600;">
      Authentication
    </div>
    <div style="font-size:24px;font-weight:700;color:#FFFFFF;margin-bottom:24px;letter-spacing:-0.5px;">
      Welcome to the Club, ${name}.
    </div>

    <!-- Message -->
    <div style="font-size:15px;color:#A0A0A0;line-height:1.6;margin-bottom:32px;">
      Use the secure code below to verify your email and join. This code will expire in <span style="color:#FFFFFF;font-weight:600;">5 minutes</span>.
    </div>

    <!-- OTP Display -->
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 36px;width:100%;">
      <tr>
        <td align="center">
          <table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-block;">
            <tr>
              ${digits
                .map(
                  (d) => `
              <td style="padding:0 4px;">
                <div style="width:40px;height:52px;background-color:#121212;border:1px solid #333;border-radius:8px;text-align:center;line-height:52px;font-size:24px;font-weight:700;color:#FF1A1A;box-shadow:inset 0 2px 4px rgba(0,0,0,0.5);">
                  ${d}
                </div>
              </td>
              `,
                )
                .join("")}
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Divider -->
    <div style="height:1px;background:linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%);margin-bottom:24px;"></div>

    <!-- Security notice -->
    <div style="font-size:13px;color:#666666;line-height:1.5;">
      If you did not request this login code, you can safely ignore this email.
    </div>
  `;

  return buildBaseEmailLayout("FUDO Verification Code", content);
}
