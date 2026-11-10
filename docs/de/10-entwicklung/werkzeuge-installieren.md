# Werkzeuge installieren

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-29

Bevor du das CMS oder die Web-App einrichtest, installierst du ein paar Werkzeuge. Diese Seite deckt **macOS** (mit [Homebrew](https://brew.sh)) und **Windows** (mit [winget](https://learn.microsoft.com/windows/package-manager/winget/)) ab. Danach geht es weiter mit [CMS lokal einrichten](cms-einrichten.md) und [Web-App lokal einrichten](web-app-einrichten.md).

## Was du brauchst

| Tool                                                                    | Wofür                                                                      |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **[Git](https://git-scm.com)**                                          | Den Code klonen                                                            |
| **[Node 24](https://nodejs.org)** und **[npm](https://www.npmjs.com/)** | Die Web-App und die nativen CMS-Befehle ausführen                          |
| **[Podman](https://podman.io)** + `podman-compose`                      | Das CMS in Containern starten                                              |
| **Einen Editor**                                                        | Den Code lesen und ändern (z. B. [VS Code](https://code.visualstudio.com)) |
| **Das Terminal**                                                        | Die Befehle in dieser Doku ausführen                                       |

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

3. [Git](https://git-scm.com/), [Node](https://nodejs.org/), [Podman](https://podman.io) und den Code-Editor (hier [Visual Studio Code](https://code.visualstudio.com/)) installieren.

    ```bash
    brew install git node podman podman-compose
    brew install --cask visual-studio-code
    ```

4. Podman braucht auf dem Mac eine kleine Linux-VM. Einmalig anlegen und starten.

    ```bash
    podman machine init
    podman machine start
    ```

> **Achtung:** `brew install node` installiert die neueste Node-Version. Diese Doku setzt **Node 24** voraus (`code/web/.nvmrc`). Prüfe die Version (siehe [Installation prüfen](#installation-prüfen)) und nutze bei Bedarf einen Versionsmanager wie [nvm](https://github.com/nvm-sh/nvm).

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

Die übrigen Befehle dieser Seiten führst du unter Windows in **Git Bash** aus. Git Bash ist Teil
von Git für Windows. Die `make`-Tipps in den Setup-Seiten sind optional.

> **Achtung:** Node 24 muss passen, und Podman braucht unter Windows WSL 2 (das Windows-Subsystem für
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

## TODO

**Vor dem Release:**

- [ ] Den Verweis auf „01 Schnellstart" ergänzen, sobald das Kapitel existiert (erste Demo ohne
      lokale Werkzeuge).

**Zu prüfen:**

- [ ] Alle Befehle einmal auf einer frischen Maschine durchspielen — macOS und Windows getrennt. (-> Aliena?)
      Keiner ist in einer laufenden Umgebung getestet.
- [ ] Windows: ob der winget-Name für Node 24 passt (`OpenJS.NodeJS` installiert die aktuelle
      Version) und ob Podman Desktop `podman-compose` mitbringt oder es extra installiert werden muss.
- [ ] Windows: ob Podman Desktop WSL 2 selbst einrichtet oder ob WSL 2 vorher installiert sein muss
      (siehe Achtung im Windows-Abschnitt).
- [ ] macOS: ob `brew install node` eine mit Node 24 kompatible Version liefert oder ob die Doku
      `nvm` als Pflicht nennen sollte.
- [ ] Ob `podman machine` Standardwerte für CPU und Speicher reichen oder ob die SMASCH-Plattform mehr braucht.
