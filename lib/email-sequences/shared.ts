import { marketingFooterHtml } from '../email-marketing';

export interface SequenceEmail {
  day: number;
  subject: string;
  html: string;
  preview?: string;
  requiresReviewReplyOptIn?: boolean;
  skipIfSnapshot?: boolean;
}

const BASE_URL = 'https://competitor-review-spy.com';
const REPLY_URL = 'https://reviewreplyai.ca';

export function previewText(text: string): string {
  return `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${text}</div>`;
}

export function wrap(content: string, preview?: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#111827;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;background:#ffffff;color:#111827">
    ${preview ? previewText(preview) : ''}
    ${content}
    ${marketingFooterHtml()}
  </div>
</body>
</html>`;
}

export function h1(text: string): string {
  return `<h1 style="color:#FF3232;font-size:26px;font-weight:800;text-transform:uppercase;letter-spacing:2px;margin:0 0 8px;line-height:1.2">${text}</h1>`;
}

export function h2(text: string): string {
  return `<h2 style="color:#111827;font-size:18px;font-weight:700;margin:24px 0 10px">${text}</h2>`;
}

export function p(text: string): string {
  return `<p style="color:#374151;line-height:1.75;margin:0 0 16px">${text}</p>`;
}

export function stat(number: string, label: string): string {
  return `<div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:8px;padding:16px 20px;margin:16px 0">
    <span style="color:#FF3232;font-size:32px;font-weight:800">${number}</span>
    <span style="color:#6b7280;font-size:14px;display:block;margin-top:4px">${label}</span>
  </div>`;
}

export function cta(text: string, url: string): string {
  return `<a href="${url}" style="display:inline-block;background:#FF3232;color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:700;font-size:14px;text-transform:uppercase;letter-spacing:1px;margin:8px 0">${text}</a>`;
}

export function quote(text: string, attribution?: string): string {
  return `<blockquote style="border-left:3px solid #FF3232;margin:20px 0;padding:12px 20px;background:#f8fafc;border-radius:0 6px 6px 0">
    <p style="color:#111827;font-style:italic;margin:0 0 ${attribution ? '8px' : '0'}">"${text}"</p>
    ${attribution ? `<cite style="color:#6b7280;font-size:12px;font-style:normal">- ${attribution}</cite>` : ''}
  </blockquote>`;
}

export function twoCol(left: { label: string; value: string; color: string }, right: { label: string; value: string; color: string }): string {
  return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0">
    <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:8px;padding:14px">
      <p style="color:#6b7280;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:0 0 6px">${left.label}</p>
      <p style="color:${left.color};font-weight:700;font-size:15px;margin:0">${left.value}</p>
    </div>
    <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:8px;padding:14px">
      <p style="color:#6b7280;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:0 0 6px">${right.label}</p>
      <p style="color:${right.color};font-weight:700;font-size:15px;margin:0">${right.value}</p>
    </div>
  </div>`;
}

export { BASE_URL, REPLY_URL };
