import { renderBaseLayout, renderButton, COLORS } from '../base.layout';

/**
 * Template: Validator Email Verification
 */
export const ValidatorVerificationEmailTemplate = (link: string) => {
    const content = `
    <div style="background: #DEE1E6; padding: 5px 10px; border-radius: 4px; display: inline-block; font-size: 10px; font-weight: bold; color: #1a202c; margin-bottom: 20px;">VALIDATOR IDENTITY CHECK</div>
    <h2 style="color: ${COLORS.DEEP_BLUE}; margin-top: 0;">Access Your Nomination Portal</h2>
    <p style="color: ${COLORS.TEXT_GRAY}; line-height: 1.6;">Hello Magnum Validator,</p>
    <p style="color: ${COLORS.TEXT_GRAY}; line-height: 1.6;">You have initiated the validation process on <strong>Magnum</strong>. Please verify your email to unlock the nomination form.</p>
    
    ${renderButton('Verify Email Address', link)}
    
    <p style="color: ${COLORS.TEXT_GRAY}; font-size: 13px; line-height: 1.6;">
        If the button above doesn't work, copy and paste this link into your browser:<br>
        <span style="color: ${COLORS.ACCENT_BLUE}; word-break: break-all;">${link}</span>
    </p>
    <p style="color: ${COLORS.TEXT_GRAY}; line-height: 1.6; margin-top: 30px;">
        Stay Focused,<br>
        <strong>The Magnum Team</strong>
    </p>
  `;
    return renderBaseLayout('Verify Your Email - Magnum', content);
};
