import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const BASELINE_URL = new URL('../docs/platform-compatibility.json', import.meta.url);

export function parseLatestBotApiVersion(markdown) {
  const match = markdown.match(/\*\*Bot API\s+(\d+\.\d+)\*\*/i)
    ?? markdown.match(/\bBot API\s+(\d+\.\d+)/i);
  return match?.[1] ?? null;
}

export function parseLatestServerlessChangeDate(document) {
  const htmlMatch = document.match(/<h4[^>]*>\s*([A-Z][a-z]+\s+\d{1,2},\s+\d{4})\s*<\/h4>/i);
  if (htmlMatch) return htmlMatch[1];

  const markdownMatch = document.match(/^####\s+([A-Z][a-z]+\s+\d{1,2},\s+\d{4})\s*$/m);
  if (markdownMatch) return markdownMatch[1];

  // The hosted documentation may render the date without a semantic heading.
  const plainTextMatch = document.match(/\b([A-Z][a-z]+\s+\d{1,2},\s+\d{4})\b/);
  return plainTextMatch?.[1] ?? null;
}

async function fetchDocument(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Ceremony-Platform-Compatibility-Check' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(url + ' returned HTTP ' + response.status);
  }
  return response.text();
}

export async function checkPlatformCompatibility() {
  const baseline = JSON.parse(await readFile(BASELINE_URL, 'utf8'));
  const [botApiDocument, serverlessDocument] = await Promise.all([
    fetchDocument(baseline.telegramBotApi.changelogUrl),
    fetchDocument(baseline.telegramServerless.documentationUrl),
  ]);

  const currentBotApiVersion = parseLatestBotApiVersion(botApiDocument);
  const currentServerlessDate = parseLatestServerlessChangeDate(serverlessDocument);
  const problems = [];

  if (!currentBotApiVersion) {
    problems.push('Could not detect the latest Telegram Bot API version.');
  } else if (currentBotApiVersion !== baseline.telegramBotApi.reviewedVersion) {
    problems.push(
      'Telegram Bot API changed: reviewed ' + baseline.telegramBotApi.reviewedVersion +
      ', current ' + currentBotApiVersion +
      '. Review the changelog and update the baseline only after checking compatibility.',
    );
  }

  if (!currentServerlessDate) {
    problems.push('Could not detect the latest Telegram Serverless documentation change date.');
  } else if (currentServerlessDate !== baseline.telegramServerless.reviewedChangeDate) {
    problems.push(
      'Telegram Serverless documentation changed: reviewed through ' +
      baseline.telegramServerless.reviewedChangeDate + ', current ' + currentServerlessDate +
      '. Review SDK, runtime, database, and deployment changes before updating the baseline.',
    );
  }

  for (const feature of baseline.telegramBotApi.requiredFeatures) {
    if (!botApiDocument.includes(feature)) {
      problems.push('Telegram Bot API changelog no longer contains expected feature: ' + feature);
    }
  }

  for (const feature of baseline.telegramServerless.requiredFeatures) {
    if (!serverlessDocument.includes(feature)) {
      problems.push('Telegram Serverless documentation no longer contains expected feature: ' + feature);
    }
  }

  if (problems.length > 0) {
    for (const problem of problems) console.error('Platform compatibility check: ' + problem);
    throw new Error('Platform compatibility review required.');
  }

  console.log(
    'Platform baseline unchanged: Telegram Bot API ' + currentBotApiVersion +
    '; Telegram Serverless docs reviewed through ' + currentServerlessDate + '.',
  );
}

const invokedPath = process.argv[1] ? pathToFileURL(process.argv[1]).href : '';
if (import.meta.url === invokedPath) {
  checkPlatformCompatibility().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
