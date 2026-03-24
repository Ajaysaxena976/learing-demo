import { renderBaseLayout, renderButton, COLORS } from '../base.layout';

/**
 * Template: Email Verification
 */
export const VerificationEmailTemplate = (name: string, link: string) => {
    const content = `
    <h2 style="color: ${COLORS.DEEP_BLUE}; margin-top: 0;">Confirm Your Identity</h2>
    <p style="color: ${COLORS.TEXT_GRAY}; line-height: 1.6;">Hello ${name},</p>
    <p style="color: ${COLORS.TEXT_GRAY}; line-height: 1.6;">Welcome to the inner circle of <strong>Magnum</strong>. Before we unlock your access to our premium educational suite, we need to verify your email address.</p>
    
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
