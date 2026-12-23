# Agent guide

This workshop shows how applications and agents use secrets, and where protections stop. Reply in the user's language.

## Examples

- [01 — 1Password and `.env`](example-01-1pass-dotenv/README.md): Store secret references in `.env`; `op run` still gives the process values it can log.
- [02 — OpenShell](example-02-1pass-openshell/README.md): Use a placeholder for an allowed HTTP API; native PostgreSQL does not substitute the password.
- [03 — Infisical](example-03-infisical/README.md): The proxy logs in to PostgreSQL; the agent still holds a session token and can read data allowed by the database role.
- [04 — Response middleware](example-04-openshell-middleware/README.md): Block a plain-text token echoed in an HTTP body; the demo filter does not catch its Base64 form.

## Explain the repository

For an open question such as “What is this?”, explain the workshop in a few sentences.
List the examples and offer to walk through one. Run nothing yet.

## Guide an example

Follow its README one step at a time. Explain what each step shows.
The user handles sign-ins, token entry, UI steps, and approvals. Never ask for a secret in chat.
Before cleanup, say what the commands delete.

## Apply to another project

Never open or print secret values. Inspect tracked filenames, code that reads configuration, `.gitignore`, and Compose or CI structure. Report only variable names, not values. Use filename-only searches first; inspect structure only where it can be read without exposing values.
Do not open `.env` files, run `env` or `printenv`, or read logs that may contain keys. If needed, use a command such as `git grep -l -- 'process.env'` to find configuration readers without displaying matching lines.
Map code that reads secrets from `.env` to 01, HTTP API access to 02, database access to 03, and echoed keys in responses to 04. Do not open `.env` to check; mark what you cannot verify.
Give at most three proposals: `file:line`, risk, matching example, and what it does not solve. Change nothing until the user picks.

State limits honestly. Demo passwords, keys, and gateway settings are for local use only. Never copy them into real projects.
