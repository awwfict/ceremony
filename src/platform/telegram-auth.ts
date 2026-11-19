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
    call: (
      name: string,
      input: Record<string, unknown>,
      callback: (error: TelegramServerlessError | null, result?: TelegramPlayerProfile) => void,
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
 * The Serverless bridge forwards Telegram initData automatically.
 * Telegram validates it before getProfile runs; the client never sends a user ID.
 */
export function authenticateWithTelegram(): Promise<TelegramPlayerProfile | null> {
  const webApp = window.Telegram?.WebApp;
  const serverless = webApp?.Serverless;

  if (!webApp || !serverless) return Promise.resolve(null);

  webApp.ready();

  return new Promise((resolve, reject) => {
    serverless.call!('getProfile', {}, (error, profile) => {
      if (error) {
        reject(new Error(error.message || 'Telegram authentication failed'));
        return;
      }
      if (!profile || !Number.isSafeInteger(profile.telegramUserId)) {
        reject(new Error('The authenticated Telegram profile is invalid'));
        return;
      }
      resolve(profile);
    });
  });
}
