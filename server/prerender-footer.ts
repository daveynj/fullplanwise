import { trustpilotProfileUrl, trustpilotLinkLabel } from '@shared/site-facts';

/**
 * The Trustpilot profile link as plain HTML, shared by the server-rendered
 * footers so crawlers that do not run JavaScript see it. The React footers
 * use the same URL and label from shared/site-facts.ts.
 */
export function trustpilotLinkHtml(): string {
  return `<a href="${trustpilotProfileUrl}" rel="noopener">${trustpilotLinkLabel}</a>`;
}
