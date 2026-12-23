# Infisical: PostgreSQL bez hasła u agenta

Zobaczysz, jak agent liczy wczorajsze zamówienia, choć nie zna hasła do bazy.

## Przygotowanie

Potrzebujesz uruchomionego Dockera z Compose oraz shella Bash lub Zsh. Nie potrzebujesz konta w chmurze Infisical: utworzysz konto w lokalnym panelu.

Polecenia przygotowania wykonuj w Bash lub Zsh na swoim komputerze. Tokeny wklejaj po `read` i zatwierdzaj Enterem, żeby nie pojawiły się na ekranie ani w historii shella.

1. Zacznij w głównym katalogu sklonowanego repozytorium i zostań w `example-03-infisical` po wykonaniu tych poleceń:

   ```sh
   cd example-03-infisical
   docker compose up -d --wait
   docker compose build agent
   ```

2. Na stronie [pierwszej konfiguracji](http://127.0.0.1:18080/v4/admin/signup) utwórz konto **Super Admin** → **Continue**.
3. Wpisz `Demo` → **Create organization**.
4. Zostaw **Invite only** → **Continue** → **Finish setup** → **Go to dashboard**.
5. W [lokalnym panelu](http://127.0.0.1:18080/) wybierz **Agent Vault → New project**, wpisz `Demo` → **Create project**. Po zalogowaniu możesz wrócić tu przez ten sam link.
6. Zostań w projekcie `Demo`. Wybierz **Infrastructure → Proxies → Create proxy**. Wpisz `demo-proxy`, wybierz **Service hosts only** → **Create proxy**.
7. Skopiuj **Proxy token**, uruchom polecenie i wklej token:

   ```bash
   (read -rs token && echo && INFISICAL_AGENT_VAULT_PROXY_TOKEN="$token" docker compose up -d --wait proxy)
   ```

8. Zamknij okno tokenu (**Done**). W **Get started → Create an access bundle** wpisz `demo` → **Create**. Jeśli wracasz później, otwórz [lokalny panel](http://127.0.0.1:18080/) → **Agent Vault → Demo**.
9. **Add services → Services → Create new service → PostgreSQL**.
10. **Name** i **Database**: `orders`; **Host**: `db`; **Port**: `5432`. Wyłącz **Use TLS** → **Continue**.
11. **Username**: `orders_reader`; **Password**: `local-only-orders` → **Continue → Continue → Add service**.
12. W access bundle `demo` wybierz **Create session → Your own sandbox → Create now**; **Expires**: **8 hours** → **Create session**. Aby wrócić do access bundle, otwórz [lokalny panel](http://127.0.0.1:18080/) → **Agent Vault → Demo → All resources → Access bundles → demo**.
13. Skopiuj tylko token po `--session-token`. Uruchom polecenie, wklej token i zamknij okno (**Done**):

    ```bash
    (read -rs token && echo && INFISICAL_AGENT_VAULT_SESSION_TOKEN="$token" docker compose up -d --force-recreate agent)
    ```

Tokeny są zapisane tylko w istniejących kontenerach. Jeśli odtwarzasz proxy, podaj token ponownie w kroku 7; jeśli odtwarzasz agenta, zrób to w kroku 13. Gdy nie masz tokenu proxy, wygeneruj nowy w panelu. Po 8 godzinach ponownie wybierz **Create session** (krok 12) i powtórz krok 13.

## Uruchomienie

W Bash lub Zsh na swoim komputerze, w katalogu `example-03-infisical`, otwórz shell agenta:

```sh
docker compose exec agent bash --norc --noediting -i
```

W shellu agenta (`agent$ `) uruchom:

```sh
env | cut -d= -f1 | grep -E 'PASS|PROXY_TOKEN' || echo 'Brak hasła i tokenu proxy w env'
psql "postgres://agent@127.0.0.1:52817/?sslmode=disable" -c "SELECT count(*) FROM orders WHERE created_at::date = current_date - 1"
```

Wpisz `exit`, żeby wrócić do shella na swoim komputerze.

## Wynik

```text
Brak hasła i tokenu proxy w env
 count
-------
     2
(1 row)
```

## Sprzątanie

W Bash lub Zsh na swoim komputerze, w katalogu `example-03-infisical`, uruchom:

```sh
docker compose --profile vault down --volumes
```

Polecenie usuwa kontenery i dane tego przykładu, w tym lokalne konto i projekt Infisical. Nie wymaga podawania tokenów.
