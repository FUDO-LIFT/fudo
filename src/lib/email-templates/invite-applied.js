import { buildBaseEmailLayout } from "./base";

export function buildInviteAppliedEmailHTML(name) {
  const content = `
    <!-- Greeting -->
    <div style="font-size:12px;color:#888888;text-transform:uppercase;letter-spacing:3px;margin-bottom:8px;font-weight:600;">
      Application Received
    </div>
    <div style="font-size:24px;font-weight:700;color:#FFFFFF;margin-bottom:24px;letter-spacing:-0.5px;">
      Hey ${name}, we got your application.
    </div>

    <!-- Message -->
    <div style="font-size:15px;color:#A0A0A0;line-height:1.6;margin-bottom:32px;">
      Thank you for applying to join the FUDO Lifting Club. 
      We review every application thoroughly to ensure our community maintains its standards of dedication and respect.
      <br /><br />
      We will notify you soon once your profile has been reviewed.
    </div>

    <!-- Divider -->
    <div style="height:1px;background:linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%);margin-bottom:24px;"></div>

    <!-- Extra Text -->
    <div style="font-size:13px;color:#666666;line-height:1.5;">
      While you wait, feel free to check out our <a href="https://instagram.com/fudoliftingclub" style="color:#FF1A1A;text-decoration:none;">Instagram</a> to see what we are all about.
    </div>
  `;

  return buildBaseEmailLayout("Application Received — FUDO", content);
}
