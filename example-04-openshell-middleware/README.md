# 04 — Middleware odpowiedzi OpenShell

Zobaczysz, że usługa może odesłać fikcyjny klucz, a middleware, który filtruje odpowiedzi, może zablokować taką odpowiedź.

Gateway przygotowuje sandbox, a supervisor obsługuje jego ruch.

```mermaid
flowchart TD
    G["Gateway"] -->|Tworzy i konfiguruje| S["Sandbox"]
    G -->|Zasady i dane providera| P["Supervisor OpenShell"]
    S <-->|Żądanie i wynik| P
    P <-->|Żądanie z kluczem i odpowiedź| E["Echo"]
    P <-->|Opcjonalne sprawdzenie odpowiedzi| M["Middleware"]
```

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

Echo może odesłać klucz jawnie lub w Base64.

```mermaid
sequenceDiagram
    participant S as Sandbox
    participant P as Supervisor
    participant E as Echo
    participant M as Middleware
    S->>P: Żądanie z placeholderem
    P->>E: Żądanie z kluczem
    alt Bez middleware
        E-->>P: Jawny klucz
        P-->>S: 200 i jawny klucz
    else Z middleware, jawna odpowiedź
        E-->>P: Jawny klucz
        P->>M: Jawna odpowiedź
        M-->>P: Blokada
        P-->>S: 403, bez klucza
    else Z middleware, odpowiedź Base64
        E-->>P: Klucz w Base64
        P->>M: Odpowiedź Base64
        M-->>P: Brak dopasowania
        P-->>S: 200 i klucz w Base64
    end
```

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
