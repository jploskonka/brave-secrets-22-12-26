import { appendFileSync } from 'node:fs';

const url = 'https://httpbin.org/status/500';
const token = process.env.SALES_API_KEY;
const options = { headers: { Authorization: `Bearer ${token}` } };

try {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
} catch (error) {
  const entry = { error: error.message, options };
  appendFileSync('app.log', JSON.stringify(entry) + '\n');
}
