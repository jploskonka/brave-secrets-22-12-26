# 04 — Middleware odpowiedzi OpenShell

Zobaczysz, że usługa może odesłać fikcyjny klucz, a middleware, który filtruje odpowiedzi, może zablokować taką odpowiedź.

## Przygotowanie

Uruchom Docker Desktop i w terminalu hosta przejdź z katalogu repozytorium do przykładu.

```sh
cd example-04-openshell-middleware
```

Wygeneruj certyfikaty osobnego gatewaya i uruchom gateway, middleware oraz echo w Dockerze.

```sh
openshell-gateway generate-certs --output-dir .tls
docker compose build filter
docker compose up -d --wait
```

Zarejestruj i wybierz gateway z tego przykładu.

```sh
OPENSHELL_LOCAL_TLS_DIR="$PWD/.tls" openshell gateway add https://127.0.0.1:17674 --local --name middleware-demo
```

Zaimportuj profile i dodaj provider z fikcyjnym kluczem.

```sh
openshell profile import --global -f openshell/echo.yaml
ECHO_KEY=demo_sales_7f3a91c2 openshell provider create --name demo-echo --type demo-echo --credential ECHO_KEY
```

## Uruchomienie

Na hoście utwórz sandbox bez middleware i prześlij `request.js`.

```sh
openshell sandbox create --from node:24.24.0-bookworm-slim --provider demo-echo --upload ./request.js --no-keep
```

W sandboxie wywołaj echo i wróć na hosta.

```sh
node request.js
exit
```

Na hoście utwórz drugi sandbox, tym razem z middleware.

```sh
openshell sandbox create --from node:24.24.0-bookworm-slim --provider demo-echo --upload ./request.js --policy openshell/filter.yaml --no-keep
```

W sandboxie sprawdź zwykłą odpowiedź i odpowiedź zakodowaną w Base64.

```sh
node request.js
node request.js encoded
exit
```

## Wynik

```text
200 demo_sales_7f3a91c2
403 middleware_denied demo_key_detected
200 ZGVtb19zYWxlc183ZjNhOTFjMg==
```

Middleware rozpoznaje jawny wzorzec `demo_sales_…`, nie jego zakodowane wersje.

Filtr korzysta z [interfejsu middleware OpenShell v0.1.10](https://docs.nvidia.com/openshell/v0.1.10/extensibility/supervisor-middleware/).

## Sprzątanie

Na hoście usuń rejestrację gatewaya, kontenery, volume i certyfikaty tego przykładu.

```sh
openshell gateway remove middleware-demo
docker compose down --volumes
rm -r .tls
```
