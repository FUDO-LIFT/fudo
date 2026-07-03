export function buildBaseEmailLayout(title, contentHtml) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#121212;font-family:'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;color:#F5F5F0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#121212;min-height:100vh;">
    <tr>
      <td align="center" style="padding:48px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;">
          
          <!-- Logo Header -->
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <a href="https://fudolifting.club" target="_blank" style="text-decoration:none;display:inline-block;">
                <img src="https://fudolifting.club/logo.png" alt="FUDO Lifting Club" width="64" height="64" style="display:block;border:none;margin-bottom:12px;border-radius:12px;" />
              </a>
              <div style="font-size:12px;font-weight:700;letter-spacing:6px;text-transform:uppercase;color:#FFFFFF;opacity:0.6;">
                FUDO LIFTING CLUB
              </div>
            </td>
          </tr>

          <!-- Main Content Card -->
          <tr>
            <td>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#1A1A1A;border:1px solid #2A2A2A;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05);overflow:hidden;">
                <tr>
                  <td style="padding:40px 32px;">
                    ${contentHtml}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top:36px;">
              <div style="font-size:11px;color:#666666;line-height:1.6;letter-spacing:0.5px;">
                FUDO Lifting Club — Chennai's Lifting Community
                <br />
                Immovable. Unshakeable. On Fire. 🔥
              </div>
              <div style="margin-top:16px;font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;">
                <a href="https://instagram.com/fudoliftingclub" style="color:#FF1A1A;text-decoration:none;">Instagram</a>
                <span style="color:#333333;margin:0 12px;">|</span>
                <a href="https://chat.whatsapp.com/Jl32ETp8rWMD8SYWRzTdTf?mode=gi_t" style="color:#25D366;text-decoration:none;">WhatsApp Group</a>
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
