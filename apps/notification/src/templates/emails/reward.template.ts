import { renderBaseLayout, COLORS } from '../base.layout';

/**
 * Template: Reward Earned
 */
export const RewardEarnedTemplate = (amount: number, reason: string) => {
    const content = `
    <h2 style="color: ${COLORS.DEEP_BLUE}; margin-top: 0;">Reward Unlocked!</h2>
    <p style="color: ${COLORS.TEXT_GRAY}; line-height: 1.6;">Congratulations on your latest milestone.</p>
    
    <div style="text-align: center; padding: 30px; background: linear-gradient(135deg, #1A1A2E 0%, #16213E 100%); border-radius: 12px; margin: 25px 0;">
        <span style="color: ${COLORS.GOLD}; font-size: 48px; font-weight: bold;">+${amount}</span>
        <p style="color: #ffffff; margin: 5px 0 0 0; font-size: 16px; text-transform: uppercase;">Magnum Coins Earned</p>
    </div>

    <p style="color: ${COLORS.TEXT_GRAY}; text-align: center; font-style: italic;">"${reason}"</p>

    <p style="color: ${COLORS.TEXT_GRAY}; line-height: 1.6; margin-top: 30px;">
        Keep pushing the boundaries,<br>
        <strong>The Magnum Team</strong>
    </p>
  `;
    return renderBaseLayout('You Earned a Reward!', content);
};
