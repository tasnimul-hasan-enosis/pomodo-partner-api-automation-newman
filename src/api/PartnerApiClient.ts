import type { APIRequestContext } from '@playwright/test';
import { env } from '../config/env';

export interface InventoryCallOptions {
  /** undefined/null => header is not sent at all */
  apiKey?: string | null;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  query?: Record<string, string | number>;
  path?: string;
}

export interface InventoryCallResult<T = any> {
  status: number;
  headers: Record<string, string>;
  body: T;
  durationMs: number;
}

/**
 * Thin typed wrapper around the Partner API. Used by Playwright E2E flows only
 * (UI action -> API effect). Contract/negative API checks live in Postman.
 */
export class PartnerApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async getInventory<T = any>(opts: InventoryCallOptions = {}): Promise<InventoryCallResult<T>> {
    const started = Date.now();
    const res = await this.request.fetch(`${env.apiBaseUrl}${opts.path ?? env.inventoryPath}`, {
      method: opts.method ?? 'GET',
      headers: { ...(opts.apiKey ? { 'X-Api-Key': opts.apiKey } : {}), ...opts.headers },
      params: opts.query,
      failOnStatusCode: false,
    });
    const durationMs = Date.now() - started;
    const text = await res.text();
    let body: any = text;
    try {
      body = JSON.parse(text);
    } catch {
      /* non-JSON body is returned as text */
    }
    return { status: res.status(), headers: res.headers(), body, durationMs };
  }
}
