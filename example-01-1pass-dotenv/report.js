const repo = 'jploskonka/brave-secrets-22-12-26';

const github = await fetch(`https://api.github.com/repos/${repo}`, {
  headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
});
const { full_name } = await github.json();
console.log('GitHub:', github.status, full_name ?? '—');

const sales = await fetch('https://httpbin.org/bearer', {
  headers: { Authorization: `Bearer ${process.env.SALES_API_KEY}` },
});
const { token } = await sales.json();
console.log('Sales:', sales.status, token);
