import { renderBaseLayout, renderButton, COLORS } from '../base.layout';

/**
 * Template: Welcome Email
 */
export const WelcomeEmailTemplate = (name: string, dashboardLink: string) => {
    const content = `
    <h2 style="color: ${COLORS.DEEP_BLUE}; margin-top: 0;">Welcome to Magnum, ${name}!</h2>
    <p style="color: ${COLORS.TEXT_GRAY}; line-height: 1.6;">We are delighted to have you join our elite community of learners and educators.</p>
    <p style="color: ${COLORS.TEXT_GRAY}; line-height: 1.6;">Magnum is more than a platform—it's a commitment to your professional and personal growth. Your journey towards mastery starts here.</p>
    
    <div style="background-color: ${COLORS.LIGHT_BLUE}; border-left: 4px solid ${COLORS.ACCENT_BLUE}; padding: 20px; margin: 25px 0;">
        <p style="color: ${COLORS.DEEP_BLUE}; font-weight: bold; margin: 0;">Pro Tip:</p>
        <p style="color: ${COLORS.TEXT_GRAY}; margin: 5px 0 0 0; font-size: 14px;">Complete your profile today to get customized course recommendations tailored to your goals.</p>
    </div>

    ${renderButton('Go to Dashboard', dashboardLink)}

    <p style="color: ${COLORS.TEXT_GRAY}; line-height: 1.6; margin-top: 30px;">
        To Your Success,<br>
        <strong>The Magnum Team</strong>
    </p>
  `;
    return renderBaseLayout('Welcome to Magnum', content);
};
