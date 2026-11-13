# Dev-Befehle für das SMASCH-Monorepo.
#
# Schneller Start:
#   make install   # einmalig: Web-App-Pakete
#   make all       # CMS (Container) + Web-App (Dev-Server)
#
# Das CMS läuft als Container (detached), die Web-App als Dev-Server im
# Vordergrund. `make all` stoppst du mit Strg-C — das beendet nur die Web-App;
# das CMS läuft weiter, bis `make down`. Hintergründe:
# docs/de/10-entwicklung/cms-einrichten.md und web-app-einrichten.md.

CMS_DIR := code/cms
WEB_DIR := code/web
COMPOSE := podman-compose -f docker-compose.development.yml

.DEFAULT_GOAL := help
.PHONY: help install cms web all down logs example

help:
	@echo "SMASCH – Dev-Befehle:"
	@echo "  make install   Web-App-Pakete installieren (einmalig, nach Updates)"
	@echo "  make cms       CMS-Container starten (detached)"
	@echo "  make web       Web-App-Dev-Server starten (http://localhost:3001)"
	@echo "  make all       CMS starten, dann die Web-App"
	@echo "  make logs      CMS-Logs anzeigen (Strg-C beendet nur die Anzeige)"
	@echo "  make down      CMS-Container stoppen"
	@echo "  make example   Beispieldaten einspielen (Partner, Konten, Vorlagen, Projekt)"

install:
	cd $(WEB_DIR) && npm install

cms:
	cd $(CMS_DIR) && $(COMPOSE) build && $(COMPOSE) down && $(COMPOSE) up -d --remove-orphans

web:
	cd $(WEB_DIR) && npm run dev

all:
	$(MAKE) cms
	$(MAKE) web

logs:
	cd $(CMS_DIR) && $(COMPOSE) logs -f

down:
	cd $(CMS_DIR) && $(COMPOSE) down

# Spielt die Beispieldaten aus example-protopractice/ in das laufende CMS ein. Mehrfach
# ausführbar: Was schon da ist, wird übersprungen.
example:
	node example-protopractice/seed.mjs
