import { buildBaseEmailLayout } from "./base";

export function buildNewEventEmailHTML({
  name,
  eventTitle,
  eventDate,
  eventTime,
  locationName,
  locationUrl,
  workoutTypeLabel,
  difficultyLabel,
  maxParticipants,
  eventType,
  price,
  currency,
  description,
  bannerUrl,
  eventUrl,
}) {
  const formattedDescription = description
    ? description.replace(/\n/g, "<br />")
    : "";

  const capacityStr = maxParticipants
    ? `${maxParticipants} Lifters`
    : "Unlimited";

  const priceStr = eventType === "paid"
    ? `${currency || "INR"} ${price}`
    : "Free Session";

  const locationDisplay = locationUrl
    ? `<a href="${locationUrl}" target="_blank" style="color:#FF1A1A;text-decoration:none;font-weight:600;">${locationName} 🗺️</a>`
    : locationName;

  const posterSection = bannerUrl
    ? `
    <!-- Event Poster -->
    <div style="margin-bottom:24px; text-align:center; background-color:#1A1A1A; border-radius:12px; overflow:hidden;">
      <img src="${bannerUrl}" alt="${eventTitle}" style="width:100%; max-width:416px; height:auto; display:block; border-radius:8px; border:1px solid #333333; margin:0 auto;" />
    </div>
    `
    : "";

  const descriptionSection = formattedDescription
    ? `
    <!-- Description -->
    <div style="font-size:14px;color:#A0A0A0;line-height:1.6;margin-bottom:28px;background-color:#1A1A1A;padding:16px;border-radius:8px;border-left:3px solid #FF1A1A;">
      ${formattedDescription}
    </div>
    `
    : "";

  const content = `
    <!-- Category Header -->
    <div style="font-size:11px;color:#FF1A1A;text-transform:uppercase;letter-spacing:3px;margin-bottom:6px;font-weight:700;">
      New Session Available
    </div>
    <div style="font-size:22px;font-weight:700;color:#FFFFFF;margin-bottom:20px;letter-spacing:-0.5px;text-transform:uppercase;line-height:1.2;">
      Time to lift, ${name}.
    </div>

    ${posterSection}

    <div style="font-size:14px;color:#C0C0C0;line-height:1.5;margin-bottom:24px;">
      A new training session has been scheduled at FUDO. Check out the details below and secure your spot.
    </div>

    <!-- Event Details Card -->
    <div style="background-color:#222222;border:1px solid #333333;border-radius:12px;padding:20px;margin-bottom:24px;">
      <div style="font-size:16px;font-weight:700;color:#FFFFFF;margin-bottom:14px;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #333333;padding-bottom:10px;">
        ${eventTitle}
      </div>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#888888;width:100px;font-family:monospace;font-weight:600;vertical-align:top;">DATE:</td>
          <td style="padding:6px 0;font-size:13px;color:#FFFFFF;font-weight:600;vertical-align:top;">${eventDate}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#888888;width:100px;font-family:monospace;font-weight:600;vertical-align:top;">TIME:</td>
          <td style="padding:6px 0;font-size:13px;color:#FFFFFF;font-weight:600;vertical-align:top;">${eventTime}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#888888;width:100px;font-family:monospace;font-weight:600;vertical-align:top;">VENUE:</td>
          <td style="padding:6px 0;font-size:13px;color:#FFFFFF;font-weight:600;vertical-align:top;">${locationDisplay}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#888888;width:100px;font-family:monospace;font-weight:600;vertical-align:top;">TYPE:</td>
          <td style="padding:6px 0;font-size:13px;color:#FFFFFF;font-weight:600;vertical-align:top;">${workoutTypeLabel}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#888888;width:100px;font-family:monospace;font-weight:600;vertical-align:top;">LEVEL:</td>
          <td style="padding:6px 0;font-size:13px;color:#FFFFFF;font-weight:600;vertical-align:top;">${difficultyLabel}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#888888;width:100px;font-family:monospace;font-weight:600;vertical-align:top;">CAPACITY:</td>
          <td style="padding:6px 0;font-size:13px;color:#FFFFFF;font-weight:600;vertical-align:top;">${capacityStr}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#888888;width:100px;font-family:monospace;font-weight:600;vertical-align:top;">ENTRY:</td>
          <td style="padding:6px 0;font-size:13px;color:#FFFFFF;font-weight:600;vertical-align:top;">${priceStr}</td>
        </tr>
      </table>
    </div>

    ${descriptionSection}

    <!-- CTA Button -->
    <div style="text-align:center;margin-top:28px;margin-bottom:28px;">
      <a href="${eventUrl}" target="_blank" style="display:inline-block;background:linear-gradient(135deg, #FF1A1A 0%, #CC0000 100%);color:#FFFFFF;font-weight:700;font-size:13px;letter-spacing:1px;text-transform:uppercase;text-decoration:none;padding:14px 32px;border-radius:8px;box-shadow:0 4px 12px rgba(255, 26, 26, 0.3);">
        Register For Session
      </a>
    </div>

    <!-- Divider -->
    <div style="height:1px;background:linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%);margin-bottom:20px;"></div>

    <!-- Footer Notice -->
    <div style="font-size:12px;color:#555555;line-height:1.5;text-align:center;">
      Please arrive 10 minutes before the session starts. 
      <br />
      Respect the platform, rack your weights, and leave your ego at the door. 🔥
    </div>
  `;

  return buildBaseEmailLayout(`New Session: ${eventTitle}`, content);
}
