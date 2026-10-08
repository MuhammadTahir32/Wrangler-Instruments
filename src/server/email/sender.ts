/**
 * Transactional Email Sender Architecture (P5-10)
 * Pluggable email delivery client supporting Resend and In-Memory Mock provider.
 */

import type { EmailSender, EmailSendPayload, EmailSendResult } from "./types";

export const DEFAULT_FROM_ADDRESS = "Wrangler Surgical Instruments <orders@wranglersurgical.com>";
export const DEFAULT_REPLY_TO_ADDRESS = "export@wranglersurgical.com";

/**
 * Resend Email Delivery Client (Production / Staging Cloudflare runtime)
 */
export class ResendEmailSender implements EmailSender {
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(apiKey: string, baseUrl = "https://api.resend.com") {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async send(payload: EmailSendPayload): Promise<EmailSendResult> {
    try {
      const response = await fetch(`${this.baseUrl}/emails`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: payload.from || DEFAULT_FROM_ADDRESS,
          to: payload.toName ? `${payload.toName} <${payload.to}>` : payload.to,
          subject: payload.subject,
          html: payload.html,
          text: payload.text,
          reply_to: payload.replyTo || DEFAULT_REPLY_TO_ADDRESS,
          headers: {
            "X-Entity-Ref-ID": crypto.randomUUID(),
            ...payload.headers,
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return {
          success: false,
          error: `Resend HTTP ${response.status}: ${errorText}`,
        };
      }

      const data = (await response.json()) as { id?: string };
      return {
        success: true,
        messageId: data.id || crypto.randomUUID(),
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network failure while sending email";
      return {
        success: false,
        error: msg,
      };
    }
  }
}

/**
 * In-Memory Mock Email Delivery Client (Unit Testing, Local Offline Dev, and CI)
 */
export class MockEmailSender implements EmailSender {
  private sentEmails: EmailSendPayload[] = [];
  public shouldFail = false;
  public failureMessage = "Simulated delivery provider rejection";

  async send(payload: EmailSendPayload): Promise<EmailSendResult> {
    if (this.shouldFail) {
      return {
        success: false,
        error: this.failureMessage,
      };
    }

    this.sentEmails.push({ ...payload });
    return {
      success: true,
      messageId: `mock-msg-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
    };
  }

  getSentEmails(): EmailSendPayload[] {
    return [...this.sentEmails];
  }

  getLastEmail(): EmailSendPayload | undefined {
    return this.sentEmails[this.sentEmails.length - 1];
  }

  clearSentEmails(): void {
    this.sentEmails = [];
  }
}

/**
 * Factory to instantiate appropriate email sender based on environment secrets
 */
export function createEmailSender(apiKey?: string): EmailSender {
  if (apiKey && apiKey.trim().length > 0 && !apiKey.startsWith("mock-")) {
    return new ResendEmailSender(apiKey);
  }
  return new MockEmailSender();
}
