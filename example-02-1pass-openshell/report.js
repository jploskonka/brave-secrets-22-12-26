import { appendFileSync } from 'node:fs';

const url = 'https://api.github.com/repos/jploskonka/brave-secrets-22-12-26';
const options = { headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } };

const response = await fetch(url, options);
const { full_name } = await response.json();
console.log('GitHub:', response.status, full_name);
appendFileSync('app.log', JSON.stringify({ url, status: response.status, options }) + '\n');
