import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const get = (key: string, fallback = ''): string => process.env[key] ?? fallback;
const trimSlash = (s: string): string => s.replace(/\/+$/, '');

const baseUrl = get('BASE_URL', 'https://qa.pomodocloud.com/');

/** Single place for every environment-dependent value. Never read process.env elsewhere. */
export const env = {
  baseUrl,
  apiBaseUrl: trimSlash(get('API_BASE_URL') || baseUrl),
  /** Final path confirmed in Q-01 */
  inventoryPath: '/api/v1/partners/inventory',
  partnerName: get('PARTNER_NAME', 'City Hive'),
  paths: {
    login: get('LOGIN_PATH', '/'),
    techUserConfig: get('TECH_CONFIG_PATH'),
    companyDetails: get('COMPANY_DETAILS_PATH'),
  },
  users: {
    tech: { username: get('TECH_USER'), password: get('TECH_PASSWORD') },
    merchant: { username: get('MERCHANT_USER'), password: get('MERCHANT_PASSWORD') },
  },
  apiKeys: {
    a: get('API_KEY_A'),
    b: get('API_KEY_B'),
    revoked: get('API_KEY_REVOKED'),
    partnerDisabled: get('API_KEY_PARTNER_DISABLED'),
    endpointDisabled: get('API_KEY_ENDPOINT_DISABLED'),
    partnerGloballyDisabled: get('API_KEY_PARTNER_GLOBALLY_DISABLED'),
  },
  authState: {
    tech: path.resolve(__dirname, '../../.auth/tech.json'),
    merchant: path.resolve(__dirname, '../../.auth/merchant.json'),
  },
};

export function requireValue(name: string, value: string): string {
  if (!value) throw new Error(`Missing required configuration: ${name}. Set it in .env (see .env.example).`);
  return value;
}
