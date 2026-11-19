export interface TelegramPlayerProfile {
  telegramUserId: number;
  firstName: string;
  lastName: string | null;
  username: string | null;
  languageCode: string | null;
  createdAt: string | number | Date;
}

interface TelegramServerlessError {
  message: string;
  type?: string;
}

interface TelegramWebApp {
  ready: () => void;
  Serverless?: {
    call: <T>(
      name: string,
      input: Record<string, unknown>,
      callback: (error: TelegramServerlessError | null, result?: T) => void,
    ) => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

/**
 * Serverless forwards Telegram initData automatically.
 * The client never sends a player ID; endpoints derive identity from ctx.initData.user.
 */
export function callTelegramServerless<T>(
  name: string,
  input: Record<string, unknown> = {},
): Promise<T | null> {
  const webApp = window.Telegram?.WebApp;
  const serverless = webApp?.Serverless;
  if (!webApp || !serverless) return Promise.resolve(null);

  webApp.ready();
  return new Promise((resolve, reject) => {
    serverless.call<T>(name, input, (error, result) => {
      if (error) {
        reject(new Error(error.message || `Telegram Serverless call failed: ${name}`));
        return;
      }
      resolve(result ?? null);
    });
  });
}

export async function authenticateWithTelegram(): Promise<TelegramPlayerProfile | null> {
  const profile = await callTelegramServerless<TelegramPlayerProfile>('getProfile');
  if (profile === null) return null;
  if (!Number.isSafeInteger(profile.telegramUserId) || profile.telegramUserId <= 0) {
    throw new Error('The authenticated Telegram profile is invalid');
  }
  return profile;
}
