# Sekrety i agenci AI

Agent może odczytać sekrety z pliku `.env`, jeśli ma do niego dostęp. To repozytorium pokazuje, jak dać agentowi dostęp do usług bez przekazywania mu kluczy do tych usług.

Przykłady pochodzą z webinaru. [Obejrzyj nagranie](https://www.youtube.com/live/DlXTBXEcedU).

## Zacznij z agentem

Sklonuj repozytorium i otwórz w nim swojego agenta:

```sh
git clone https://github.com/jploskonka/brave-secrets-22-12-26
cd brave-secrets-22-12-26
```

Wklej:

```text
Przeczytaj AGENTS.md i oprowadź mnie po tym repo.
Wyjaśnij krótko każdy przykład i zapytaj, od którego zacząć.
```

## Przykłady

| Przykład | Co pokazuje |
| --- | --- |
| [01 — 1Password i `.env`](example-01-1pass-dotenv/) | Klucz z 1Password może trafić do logu. |
| [02 — 1Password + OpenShell](example-02-1pass-openshell/) | Placeholder działa z GitHubem, ale nie z PostgreSQL. |
| [03 — Infisical](example-03-infisical/) | Zapytanie do PostgreSQL bez hasła w kontenerze agenta |
| [04 — Middleware odpowiedzi OpenShell](example-04-openshell-middleware/) | Odpowiedź może ujawnić klucz; middleware blokuje jawne echo. |

Instrukcja jest w README każdego przykładu. Potrzebujesz Node.js (01), 1Password CLI (`op`, 01), OpenShell CLI i gatewaya (02 i 04) oraz Dockera z Compose (02–04).
[mise](https://mise.jdx.dev/) w wersji 2026.7.14 lub nowszej instaluje Node.js, 1Password CLI i OpenShell w wersjach z `mise.toml`.
Pakiet OpenShell 0.1.10 w `mise.toml` obsługuje macOS na Apple Silicon oraz Linux z glibc na x64 i arm64.
Jeśli masz już te narzędzia, pomiń mise, ale użyj OpenShell 0.1.10.
Przejrzyj `mise.toml`, zanim mu zaufasz:

```sh
mise trust
mise install
```

Jeśli korzystasz z mise, [aktywuj je w swoim shellu](https://mise.jdx.dev/getting-started.html#activate-mise), inaczej narzędzi nie będzie w `PATH`.

## Czego się nauczysz

- Agent może odczytać sekrety z pliku `.env`, jeśli ma do niego dostęp.
- 1Password przechowuje sekrety. W pliku `.env` zostają tylko ścieżki do nich.
- `op run` przekazuje sekrety programowi. Program nadal może zapisać je w logu.
- W sandboxie OpenShell agent widzi placeholder zamiast tokenu.
- OpenShell zamienia placeholder na token tylko w żądaniach do dozwolonych adresów.
- OpenShell nie podmienia hasła w natywnym połączeniu z PostgreSQL.
- W Infisical to proxy loguje się do bazy. Agent nie zna hasła do bazy.
- Session token też jest sekretem, ale wygasa.
- Agent nadal może czytać dane z bazy. O zapisie decydują uprawnienia użytkownika bazy.
- Usługa może odesłać token w odpowiedzi. Middleware w przykładzie 04 blokuje jawne echo, ale nie jego wersję Base64.

## Użyj w swoim projekcie

Otwórz agenta w swoim projekcie i wklej:

```text
Sklonuj https://github.com/jploskonka/brave-secrets-22-12-26 do katalogu tymczasowego i przeczytaj jego AGENTS.md.
Sprawdź, jak mój projekt przechowuje i przekazuje sekrety. Nie czytaj ani nie wypisuj ich wartości.
Zaproponuj maksymalnie 3 zmiany: co jest ryzykowne (plik i linia), który przykład pomaga i czego nie rozwiąże.
Niczego nie zmieniaj, dopóki nie wybiorę.
```

Licencja: [Unlicense](UNLICENSE).
