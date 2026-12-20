import { escapeHtml, isEmail } from './security';
import { unsubscribeOneClickUrl, unsubscribePageUrl } from './unsubscribe-token';

export const BRAND_NAME = 'Competitor Review Spy';
export const SENDER_NAME = 'Angel at Competitor Review Spy';
export const ACCOUNT_SENDER_NAME = 'Competitor Review Spy';

const UNSUBSCRIBE_LINK = '{{UNSUBSCRIBE_LINK}}';
const MAILING_ADDRESS = '{{MAILING_ADDRESS}}';

export function resendFromHeader(address: string): string {
  return `${SENDER_NAME} <${address}>`;
}

export function businessMailingAddress(): string {
  return process.env.BUSINESS_MAILING_ADDRESS?.trim() ?? '';
}

export function replyToEmail(): string | undefined {
  const value = process.env.REPLY_TO_EMAIL?.trim() ?? '';
  return isEmail(value) ? value : undefined;
}

function mailingAddressHtml(): string {
  return MAILING_ADDRESS;
}

export function marketingFooterHtml(): string {
  return `
  <div style="margin-top:40px;padding-top:20px;border-top:1px solid rgba(245,242,235,0.1)">
    <p style="color:rgba(245,242,235,0.45);font-size:12px;line-height:1.7;margin:0">
      ${BRAND_NAME}<br>
      ${mailingAddressHtml()}${UNSUBSCRIBE_LINK}
    </p>
  </div>`;
}

export function transactionalFooterHtml(): string {
  return `
  <div style="margin-top:40px;padding-top:20px;border-top:1px solid rgba(245,242,235,0.1)">
    <p style="color:rgba(245,242,235,0.45);font-size:12px;line-height:1.7;margin:0">
      ${BRAND_NAME}<br>
      ${mailingAddressHtml()}
      Questions? Reply to this email or write to support@competitor-review-spy.com.
    </p>
  </div>`;
}

function addressHtmlFromEnv(): string {
  const address = businessMailingAddress();
  return address
    ? `${address
        .split(/\r\n|\r|\n/)
        .map((line) => escapeHtml(line))
        .join('<br>')}<br>`
    : '';
}

export function personalizeMarketingHtml(html: string, email: string): string {
  const page = unsubscribePageUrl(email);
  const link = page
    ? `<a href="${escapeHtml(page)}" style="color:#FF3232;text-decoration:underline">Unsubscribe</a>`
    : 'To stop these emails, contact support@competitor-review-spy.com.';
  return html.split(UNSUBSCRIBE_LINK).join(link).split(MAILING_ADDRESS).join(addressHtmlFromEnv());
}

export function personalizeTransactionalHtml(html: string): string {
  return html.split(MAILING_ADDRESS).join(addressHtmlFromEnv());
}

export function replyToSendFields(): { reply_to?: string } {
  const replyTo = replyToEmail();
  return replyTo ? { reply_to: replyTo } : {};
}

export function marketingSendFields(email: string): {
  reply_to?: string;
  headers?: Record<string, string>;
} {
  const oneClick = unsubscribeOneClickUrl(email);
  return {
    ...replyToSendFields(),
    ...(oneClick
      ? {
          headers: {
            'List-Unsubscribe': `<${oneClick}>`,
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          },
        }
      : {}),
  };
}
