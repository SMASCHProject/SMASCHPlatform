# Werkzeuge installieren

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-29
>
> **Aufwand (geschätzt):** etwa 30–60 Minuten · **Vorkenntnisse:** keine

Bevor du das CMS oder die Web-App einrichtest, installierst du ein paar Werkzeuge. Diese Seite deckt **macOS** (mit [Homebrew](https://brew.sh)) und **Windows** (mit [winget](https://learn.microsoft.com/windows/package-manager/winget/)) ab. Danach geht es weiter mit [CMS lokal einrichten](cms-einrichten.md) und [Web-App lokal einrichten](web-app-einrichten.md).

## Mit KI-Unterstützung aufsetzen

> [!TIP]
> Du musst die Schritte nicht allein durchgehen. Gib einem KI-Assistenten im
> Projektordner diesen Prompt. Er liest die passenden Seiten und führt dich durch das Aufsetzen.

```text
Lies zuerst docs/de/09-entwicklung/werkzeuge-installieren.md, docs/de/09-entwicklung/cms-einrichten.md
und docs/de/09-entwicklung/web-app-einrichten.md. Ziel: die SMASCH-Plattform lokal auf <mein
Betriebssystem> zum Laufen bringen. Prüfe mit mir, ob Git, Node 24 und Podman passend installiert
sind, und klone das Repository. Führe mich dann durch das Einrichten von CMS und Web-App und erkläre
jeden Befehl (besonders die make-Ziele), bevor ich ihn ausführe. Bei Fehlern hilf mir mit
docs/de/07-fehlerbehebung/entwicklung.md und docs/de/07-fehlerbehebung/ausprobieren.md.
```

## Was du brauchst

| Tool                                                                    | Wofür                                                                      |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **[Git](https://git-scm.com)**                                          | Den Code klonen                                                            |
| **[Node 24](https://nodejs.org)** und **[npm](https://www.npmjs.com/)** | Die Web-App und die nativen CMS-Befehle ausführen                          |
| **[Podman](https://podman.io)** + `podman-compose`                      | Das CMS in Containern starten                                              |
| **Einen Editor**                                                        | Den Code lesen und ändern (z. B. [VS Code](https://code.visualstudio.com)) |
| **Das Terminal**                                                        | Die Befehle in dieser Doku ausführen                                       |

> **Neu im Terminal?** Viele Befehle melden bei Erfolg nichts zurück, und einen misslungenen Befehl
> kannst du meist wiederholen. Wie du dir bei Problemen selbst weiterhilfst, steht unter
> [Hilfe zur Selbsthilfe](../07-fehlerbehebung/selbsthilfe.md).

## macOS

> Auf dem Mac installierst du alles über Homebrew.

**So geht's:**

1. Das Terminal öffnen und die Command Line Tools von Apple installieren (enthalten u. a. einen Compiler).

    ```bash
    xcode-select --install
    ```

2. [Homebrew](https://brew.sh) installieren, falls noch nicht vorhanden.

    ```bash
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    ```

    > **Hinweis:** Beim Einfügen kann macOS (ab Version 26.4) „Möglicherweise schädliche Software, Einsetzen blockiert" zeigen. Da der Befehl aus dieser Anleitung stammt, klickst du auf **Trotzdem einsetzen** (mehr dazu unter [Probleme beim Ausprobieren](../07-fehlerbehebung/ausprobieren.md)).

3. Homebrew zum PATH hinzufügen. Zum Schluss zeigt der Installer **Next steps** an. Diese Befehle musst du ausführen, sonst findet das Terminal den Befehl `brew` im nächsten Schritt nicht (`command not found: brew`).

    Nimm die Befehle aus der **Next steps**-Ausgabe deines Installers und führe sie einzeln aus.

4. [Git](https://git-scm.com/), [Node](https://nodejs.org/), [Podman](https://podman.io) und den Code-Editor (hier [Visual Studio Code](https://code.visualstudio.com/)) installieren.

    ```bash
    brew install git node podman podman-compose
    brew install --cask visual-studio-code
    ```

5. Podman braucht auf dem Mac eine kleine Linux-VM. Einmalig anlegen und starten:

    ```bash
    podman machine init --provider applehv --memory 8192
    podman machine start
    ```

> [!IMPORTANT]
> Nimm den Befehl genau so — beide Zusätze sind nötig, sonst bricht später das CMS beim Start ab. Hast du die VM schon ohne sie angelegt? Dann einmal `podman machine rm` und die zwei Befehle oben neu ausführen (das löscht nur die lokale Test-Datenbank).

> [!WARNING]
> `brew install node` installiert die neueste Node-Version. Diese Doku setzt **Node 24** voraus (`code/web/.nvmrc`). Prüfe die Version (siehe [Installation prüfen](#installation-prüfen)) und nutze bei Bedarf einen Versionsmanager wie [nvm](https://github.com/nvm-sh/nvm).

## Windows

> Auf Windows installierst du Git, Node und den Editor über winget. Für Podman nutzt du Podman
> Desktop.

**So geht's:**

1. [Git](https://git-scm.com/), [Node](https://nodejs.org/) und einen Code-Editor (hier [Visual Studio Code](https://code.visualstudio.com/)) installieren (in PowerShell oder der Eingabeaufforderung).

    ```powershell
    winget install Git.Git
    winget install OpenJS.NodeJS
    winget install Microsoft.VisualStudioCode
    ```

2. [Podman Desktop](https://podman-desktop.io) installieren.

    ```powershell
    winget install RedHat.Podman-Desktop
    ```

> [!IMPORTANT]
> Unter Windows regelt WSL 2 den Speicher der VM selbst — meist reicht das. Falls `make cms` später beim Start abbricht, leg die Datei `%USERPROFILE%\.wslconfig` mit diesen zwei Zeilen an und führe danach `wsl --shutdown` aus (Podman Desktop neu starten):
>
> ```ini
> [wsl2]
> memory=8GB
> ```

Die übrigen Befehle dieser Seiten führst du unter Windows in **Git Bash** aus. Git Bash ist Teil
von Git für Windows. Die `make`-Tipps in den Setup-Seiten sind optional.

> [!IMPORTANT]
> Node 24 muss passen, und Podman braucht unter Windows WSL 2 (das Windows-Subsystem für
> Linux, Version 2). Prüfe beides, bevor du weitermachst (siehe [Installation prüfen](#installation-prüfen)).

## Installation prüfen

> Mit diesen Befehlen siehst du, ob alles korrekt installiert ist.
> Node muss **24** anzeigen, der Rest muss nur vorhanden sein.

```bash
git --version
node --version
npm --version
podman --version
podman machine list
podman-compose --version
```

## Repository klonen

> Der Code von CMS und Web-App liegt in einem gemeinsamen Repository. Du lädst es einmal herunter.
> Die Befehle auf den nächsten Seiten startest du in dem Ordner, in dem du es geklont hast.

```bash
git clone https://github.com/SMASCHProject/SMASCHPlatform.git
```

## Siehe auch

- [CMS lokal einrichten](cms-einrichten.md) — der nächste Schritt: das CMS starten.
- [Web-App lokal einrichten](web-app-einrichten.md) — danach die Web-App.
