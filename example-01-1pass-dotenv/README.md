# 01 — 1Password i `.env`

Zobaczysz, jak skrypt dostaje klucze z 1Password i jak jeden z nich może trafić do logu błędu.

## Przygotowanie

1. Użyj własnego repozytorium GitHub i utwórz dla niego [własny token](https://github.com/settings/personal-access-tokens/new) z uprawnieniem **Metadata: Read-only**. W `report.js` zmień linię `const repo` na swoje `<owner>/<repo>`.
2. W 1Password [utwórz dwa itemy typu API Credential](https://support.1password.com/1password-com-items/): `Personal → GH_TOKEN` na token GitHub oraz `Shared dev → SALES_API_KEY` na wymyśloną wartość `demo_sales_7f3a91c2`. W obu użyj pola `credential`. Jeśli masz inne nazwy vaultów lub itemów, zmień ścieżki w `.env`.
3. W [ustawieniach Developer](onepassword://settings/developers) włącz **Integrate with 1Password CLI**.

Użyj tylko wymyślonego `SALES_API_KEY`: skrypt wysyła go do `httpbin.org`.

## Uruchomienie

```sh
cd example-01-1pass-dotenv
op run --env-file=.env -- node report.js
op run --env-file=.env -- node report-log-error.js
cat app.log
```

## Wynik

```text
GitHub: 200 <owner>/<repo>
Sales: 200 <concealed by 1Password>
{"error":"HTTP 500","options":{"headers":{"Authorization":"Bearer demo_sales_7f3a91c2"}}}
```
