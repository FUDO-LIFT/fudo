import { buildBaseEmailLayout } from "./base";

export function buildThankYouEventEmailHTML(name, eventTitle) {
  const content = `
    <!-- Greeting -->
    <div style="font-size:12px;color:#888888;text-transform:uppercase;letter-spacing:3px;margin-bottom:8px;font-weight:600;">
      Session Completed
    </div>
    <div style="font-size:24px;font-weight:700;color:#FFFFFF;margin-bottom:24px;letter-spacing:-0.5px;">
      Great work today, ${name}.
    </div>

    <!-- Message -->
    <div style="font-size:15px;color:#A0A0A0;line-height:1.6;margin-bottom:32px;">
      Thank you for showing up and bringing the energy to <strong>${eventTitle}</strong>. 
      Consistency is the only way to build an unshakeable foundation. Rest up, recover, and we'll see you at the next one.
    </div>

    <!-- CTA Button -->
    <div style="text-align:center;margin-bottom:36px;">
      <a href="https://fudolifting.club/events" style="display:inline-block;background-color:#222222;border:1px solid #444444;color:#FFFFFF;font-weight:600;font-size:14px;letter-spacing:1px;text-transform:uppercase;text-decoration:none;padding:14px 32px;border-radius:8px;">
        Book Next Session
      </a>
    </div>

    <!-- Divider -->
    <div style="height:1px;background:linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%);margin-bottom:24px;"></div>

    <!-- Extra Text -->
    <div style="font-size:13px;color:#666666;line-height:1.5;">
      Don't forget to track your session progress in your training log.
    </div>
  `;

  return buildBaseEmailLayout("Thanks for coming out — FUDO", content);
}
