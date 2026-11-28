export const confirmEmailTemplate = ({ otp, title = "Confirm Your Email" }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f9;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
    <tr>
      <td align="center">
        <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:#4f46e5;padding:24px;text-align:center;color:#ffffff;font-size:22px;font-weight:bold;">
              Saraha App
            </td>
          </tr>
          <tr>
            <td style="padding:32px;color:#333333;font-size:15px;line-height:1.6;">
              <h2 style="margin-top:0;color:#111827;">${title}</h2>
              <p>Use the verification code below to confirm your email address. This code expires in 10 minutes.</p>
              <div style="margin:24px 0;text-align:center;">
                <span style="display:inline-block;padding:14px 28px;font-size:26px;font-weight:bold;letter-spacing:6px;color:#4f46e5;background:#eef2ff;border-radius:8px;">
                  ${otp}
                </span>
              </div>
              <p style="color:#6b7280;font-size:13px;">If you did not request this, you can safely ignore this email.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

export const resetPasswordTemplate = ({ otp, title = "Reset Your Password" }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f9;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
    <tr>
      <td align="center">
        <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:#dc2626;padding:24px;text-align:center;color:#ffffff;font-size:22px;font-weight:bold;">
              Saraha App - Password Reset
            </td>
          </tr>
          <tr>
            <td style="padding:32px;color:#333333;font-size:15px;line-height:1.6;">
              <h2 style="margin-top:0;color:#111827;">${title}</h2>
              <p>We received a request to reset your password. Use the OTP code below to proceed. This code expires in 10 minutes.</p>
              <div style="margin:24px 0;text-align:center;">
                <span style="display:inline-block;padding:14px 28px;font-size:26px;font-weight:bold;letter-spacing:6px;color:#dc2626;background:#fef2f2;border-radius:8px;">
                  ${otp}
                </span>
              </div>
              <p style="color:#6b7280;font-size:13px;">If you did not request a password reset, please secure your account immediately.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
