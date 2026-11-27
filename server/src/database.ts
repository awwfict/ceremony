import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';

export function createDatabase(connectionString: string) {
  const client = postgres(connectionString, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
  });

  return {
    client,
    db: drizzle(client),
    async checkConnection() {
      await client`select 1`;
    },
    close() {
      return client.end({ timeout: 5 });
    },
  };
}

export type Database = ReturnType<typeof createDatabase>;
