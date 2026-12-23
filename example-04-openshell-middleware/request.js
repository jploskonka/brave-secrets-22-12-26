const path = process.argv[2] === 'encoded' ? 'encoded' : 'bearer';
const response = await fetch(`http://host.docker.internal:18084/${path}`, {
  headers: { Authorization: `Bearer ${process.env.ECHO_KEY}` },
});
const { token, error, reason_code, failure_code } = await response.json();
console.log([response.status, token ?? error, reason_code ?? failure_code].filter(Boolean).join(' '));
