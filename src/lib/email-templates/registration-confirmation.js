import { buildBaseEmailLayout } from "./base";

export function buildRegistrationConfirmationEmailHTML(
  name,
  eventTitle,
  eventDate,
  eventTime,
  locationName,
  qrToken,
  workoutType
) {
  // Free public API for generating QR code image
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrToken)}`;

  const isPaidEvent = workoutType === "badminton";
  const paidNotice = isPaidEvent
    ? `
      <!-- Paid Event Notice -->
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color: #2b1c1c; border: 1px solid #FF1A1A; border-radius: 8px; margin-bottom: 24px; border-collapse: collapse;">
        <tr>
          <td style="padding: 16px; font-family: sans-serif; font-size: 13px; color: #FFFFFF; line-height: 1.5; text-align: center;">
            <strong style="color: #FF1A1A; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 6px;">⚠️ Paid Session Details</strong>
            Please note: This is a paid session. Direct payment is required. You do not need to pay on the website; a representative from FUDO will contact you directly with the payment details.
          </td>
        </tr>
      </table>
    `
    : "";

  const content = `
    <!-- Greeting -->
    <div style="font-size:12px;color:#FF1A1A;text-transform:uppercase;letter-spacing:3px;margin-bottom:8px;font-weight:700;">
      Registration Confirmed
    </div>
    <div style="font-size:22px;font-weight:700;color:#FFFFFF;margin-bottom:20px;letter-spacing:-0.5px;text-transform:uppercase;line-height:1.2;">
      You're in, ${name}!
    </div>

    ${paidNotice}

    <!-- Event Details Card -->
    <div style="background-color:#222222;border:1px solid #333333;border-radius:12px;padding:20px;margin-bottom:28px;">
      <div style="font-size:16px;font-weight:700;color:#FFFFFF;margin-bottom:12px;text-transform:uppercase;letter-spacing:0.5px;">
        ${eventTitle}
      </div>
      <div style="font-size:14px;color:#A0A0A0;margin-bottom:8px;display:flex;align-items:center;">
        <strong style="color:#FFFFFF;margin-right:6px;">DATE:</strong> ${eventDate}
      </div>
      <div style="font-size:14px;color:#A0A0A0;margin-bottom:8px;">
        <strong style="color:#FFFFFF;margin-right:6px;">TIME:</strong> ${eventTime}
      </div>
      <div style="font-size:14px;color:#A0A0A0;">
        <strong style="color:#FFFFFF;margin-right:6px;">VENUE:</strong> ${locationName}
      </div>
    </div>

    <!-- QR Code Section -->
    <table role="presentation" align="center" cellpadding="0" cellspacing="0" width="240" style="margin: 0 auto 28px auto; background-color: #222222; border: 1px solid #333333; border-radius: 12px; border-collapse: collapse;">
      <tr>
        <td align="center" style="padding: 20px;">
          <div style="font-size: 10px; font-weight: 700; color: #FFFFFF; letter-spacing: 2.5px; text-transform: uppercase; margin-bottom: 14px; font-family: 'Courier New', Courier, monospace;">
            Your Check-In Pass
          </div>
          
          <!-- White card frame for the QR Code -->
          <table role="presentation" align="center" cellpadding="0" cellspacing="0" style="background-color: #FFFFFF; border-radius: 8px; padding: 10px; border-collapse: collapse; margin: 0 auto;">
            <tr>
              <td align="center">
                <img src="${qrCodeUrl}" alt="Check-in QR Code" width="180" height="180" style="display: block; border: none; outline: none; text-decoration: none;" />
              </td>
            </tr>
          </table>
          
          <div style="font-size: 9px; color: #888888; margin-top: 12px; font-family: monospace; letter-spacing: 0.5px; text-transform: uppercase;">
            DO NOT SHARE THIS QR CODE
          </div>
        </td>
      </tr>
    </table>

    <!-- Instructions -->
    <div style="font-size:14px;color:#A0A0A0;line-height:1.6;margin-bottom:28px;text-align:center;">
      Show this QR code to the admin at the venue to check in.
      <br /><br />
      Please arrive 10 minutes before the session starts. Respect the platform, rack your weights, and leave your ego at the door.
    </div>

    <!-- WhatsApp Group Banner -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#222222;border:1px solid #333333;border-radius:12px;margin-bottom:28px;border-collapse:collapse;">
      <tr>
        <td style="padding:16px;text-align:center;">
          <div style="font-size:14px;font-weight:700;color:#FFFFFF;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">
            📢 Join WhatsApp Group
          </div>
          <div style="font-size:13px;color:#A0A0A0;line-height:1.5;margin-bottom:12px;">
            Join our official WhatsApp group to get real-time updates and connect with the lifters for this session.
          </div>
          <a href="https://chat.whatsapp.com/Jl32ETp8rWMD8SYWRzTdTf?mode=gi_t" style="display:inline-block;background-color:#25D366;color:#FFFFFF;font-weight:600;font-size:12px;letter-spacing:0.5px;text-transform:uppercase;text-decoration:none;padding:8px 16px;border-radius:6px;">
            Join WhatsApp Group
          </a>
        </td>
      </tr>
    </table>

    <!-- Divider -->
    <div style="height:1px;background:linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%);margin-bottom:20px;"></div>

    <!-- Notice -->
    <div style="font-size:12px;color:#555555;line-height:1.5;text-align:center;">
      Need to cancel? You can manage your registrations directly from your profile dashboard on the website.
    </div>
  `;

  return buildBaseEmailLayout(`Registration Confirmed — ${eventTitle}`, content);
}
