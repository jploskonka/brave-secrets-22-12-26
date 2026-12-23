# 02 — GitHub w OpenShell

Zobaczysz odpowiedź GitHub `200` dla niepublicznego repozytorium i placeholder zamiast tokenu w logu.

## Przygotowanie

1. Użyj własnego niepublicznego repozytorium GitHub i podaj jego adres API w linii `const url` w `report.js`. Skrypt pobiera dane repozytorium i zapisuje nagłówki żądania w `app.log`.
2. Utwórz [własny token fine-grained](https://github.com/settings/personal-access-tokens/new) tylko dla tego repozytorium, z uprawnieniem **Metadata: Read-only**.
3. Uruchom Docker Desktop. Jeśli shell nie znajduje poleceń OpenShell, zajrzyj do [instrukcji instalacji narzędzi](../README.md#przykłady).
4. W pierwszym terminalu przejdź do katalogu przykładu, uruchom gateway i zostaw terminal otwarty. `openshell/gateway.toml` to ustawienia OpenShell na tym komputerze, zwykle w `~/.config/openshell/`. Jeśli gateway już działa, pomiń ten krok.

   ```sh
   cd example-02-1pass-openshell
   test -f ~/.local/state/openshell/tls/ca.crt || openshell-gateway generate-certs --output-dir ~/.local/state/openshell/tls
   openshell-gateway --config openshell/gateway.toml
   ```

5. W drugim terminalu przejdź do katalogu przykładu. Zarejestruj lokalny gateway, jeśli nie jest jeszcze zarejestrowany, i wybierz go. Jeśli jest już zarejestrowany, pomiń tylko polecenie `gateway add`.

   ```sh
   cd example-02-1pass-openshell
   openshell gateway add https://127.0.0.1:17670 --local --name openshell
   openshell gateway select openshell
   ```

6. W katalogu przykładu zaimportuj profile. `openshell/github.yaml` określa, którego klucza używa OpenShell, na jaki adres go wysyła i któremu programowi pozwala się połączyć.

   ```sh
   openshell profile import --global -f openshell/github.yaml
   ```

7. W [1Password → Settings → Developer](https://www.1password.dev/environments/nvidia-openshell.md) włącz **Provision OpenShell providers**.
8. Na swoim koncie 1Password w **Developer → View Environments** utwórz własne Environment `GitHub Demo` i zapisz w nim swój token jako `GITHUB_TOKEN`. Nie musisz używać itemów z przykładu 01.
9. Wybierz **Connect → OpenShell provider → Existing profile → github**, nazwij provider `op-dev-demo` i zatwierdź dostęp.

## Uruchomienie

OpenShell zamienia placeholder na token poza sandboxem.

```mermaid
sequenceDiagram
    participant V as 1Password
    participant S as Sandbox
    participant O as OpenShell
    participant A as api.github.com
    V->>O: Token
    S->>O: Żądanie z placeholderem
    O->>A: Żądanie z tokenem
    A-->>S: Odpowiedź
```

```sh
openshell sandbox create --from node:24.24.0-bookworm-slim --provider op-dev-demo --upload ./report.js --no-keep
# W shellu sandboxa:
node report.js && cat app.log
exit
```

## Wynik

```text
GitHub: 200 <owner>/<repo>
{"url":"https://api.github.com/repos/<owner>/<repo>","status":200,"options":{"headers":{"Authorization":"Bearer openshell:resolve:env:…"}}}
```

## 02b — PostgreSQL w OpenShell

PostgreSQL to usługa zewnętrzna tak jak GitHub, ale używa własnego protokołu, w którym OpenShell nie podmienia placeholdera na hasło.

### Przygotowanie

1. W katalogu przykładu uruchom bazę:

   ```sh
   docker compose up -d --wait
   ```

2. Na tym samym gatewayu zaimportuj profile i utwórz provider bez 1Password: hasło jest lokalne i fikcyjne. Profile (YAML) opisuje zasady, a provider łączy je z sekretem. Dla GitHuba provider tworzy 1Password, tutaj robimy to ręcznie.

   ```sh
   openshell profile import --global -f openshell/postgres.yaml
   PGPASSWORD=local-only-postgres openshell provider create --name postgres-demo --type postgres --credential PGPASSWORD
   ```

### Uruchomienie

OpenShell przepuszcza połączenie, ale nie podmienia hasła PostgreSQL.

**Z placeholderem**

```mermaid
sequenceDiagram
    participant S as psql w sandboxie
    participant O as OpenShell
    participant D as PostgreSQL
    S->>O: Placeholder
    O->>D: Placeholder bez zmian
    D-->>S: Błąd logowania
```

**Z fikcyjnym hasłem**

```mermaid
sequenceDiagram
    participant S as psql w sandboxie
    participant O as OpenShell
    participant D as PostgreSQL
    S->>O: Fikcyjne hasło
    O->>D: Fikcyjne hasło
    D-->>S: Wynik: 1
```

```sh
openshell sandbox create --from postgres:18.4-alpine --provider postgres-demo --no-keep
# W shellu sandboxa:
psql -h host.docker.internal -p 15432 -U postgres -c 'SELECT 1'
PGPASSWORD=local-only-postgres psql -h host.docker.internal -p 15432 -U postgres -c 'SELECT 1'
exit
```

### Wynik

Pierwsze polecenie używa placeholdera z `PGPASSWORD` i kończy się błędem `password authentication failed`. Drugie używa fikcyjnego hasła i zwraca `1`, więc połączenie z bazą działa.

## Sprzątanie

1. W katalogu przykładu usuń provider `postgres-demo`, kontenery Compose i dane bazy w volume:

   ```sh
   openshell provider delete postgres-demo
   docker compose down --volumes
   ```

2. W 1Password otwórz **Developer → View Environments → GitHub Demo**. W menu `…` wybierz **Delete workflow**, aby usunąć połączenie z providerem `op-dev-demo`.
3. Jeśli gateway został uruchomiony na potrzeby tego przykładu, zatrzymaj go przez Ctrl+C w pierwszym terminalu.
