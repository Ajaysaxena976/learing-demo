/**
 * Magnum Brand Design System Constants
 */
export const COLORS = {
    GOLD: '#D4AF37',
    DEEP_BLUE: '#1A1A2E',
    ACCENT_BLUE: '#007bff',
    TEXT_GRAY: '#666666',
    BG_LIGHT: '#F4F7F6',
    WHITE: '#ffffff',
    OFF_WHITE: '#FAFAFA',
    LIGHT_BLUE: '#F8FAFF',
    BORDER: '#EEEEEE'
};

/**
 * Premium Button component for all emails
 */
export const renderButton = (text: string, link: string) => `
    <div style="text-align: center; margin: 30px 0;">
        <a href="${link}" 
           style="background-color: ${COLORS.ACCENT_BLUE}; color: #ffffff; padding: 15px 35px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 4px 15px rgba(0,123,255,0.3);">
           ${text}
        </a>
    </div>
`;

/**
 * Master layout wrapper for all Magnum emails
 */
export const renderBaseLayout = (title: string, content: string, footerMsg = 'Powering the next generation of education.') => {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
</head>
<body style="margin: 0; padding: 0; background-color: ${COLORS.BG_LIGHT}; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table border="0" cellpadding="0" cellspacing="0" width="600" style="background-color: ${COLORS.WHITE}; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
                    <!-- Header -->
                    <tr>
                        <td align="center" style="background-color: ${COLORS.DEEP_BLUE}; padding: 40px 20px;">
                            <h1 style="color: ${COLORS.GOLD}; margin: 0; font-size: 28px; letter-spacing: 2px;">MAGNUM</h1>
                            <p style="color: ${COLORS.WHITE}; margin: 10px 0 0 0; font-size: 14px; opacity: 0.8; text-transform: uppercase; letter-spacing: 1px;">Elevating Excellence</p>
                        </td>
                    </tr>
                    
                    <!-- Content Body -->
                    <tr>
                        <td style="padding: 40px 50px;">
                            ${content}
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td align="center" style="padding: 30px; background-color: ${COLORS.OFF_WHITE}; border-top: 1px solid ${COLORS.BORDER};">
                            <p style="color: ${COLORS.TEXT_GRAY}; font-size: 14px; margin: 0;">${footerMsg}</p>
                            <div style="margin-top: 20px;">
                                <a href="#" style="color: ${COLORS.ACCENT_BLUE}; text-decoration: none; font-size: 12px; margin: 0 10px;">Terms of Service</a>
                                <a href="#" style="color: ${COLORS.ACCENT_BLUE}; text-decoration: none; font-size: 12px; margin: 0 10px;">Privacy Policy</a>
                            </div>
                            <p style="color: #BBBBBB; font-size: 11px; margin-top: 20px;">&copy; ${new Date().getFullYear()} Magnum Meta. All rights reserved.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
  `.trim();
};
