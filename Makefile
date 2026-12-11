# Dev-Befehle für das SMASCH-Monorepo.
#
# Schneller Start:
#   make demo      # Erststart, alles in einem: Pakete, CMS, Beispieldaten, Web-App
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
CMS_URL := http://localhost:1339
WEB_URL := http://localhost:3001

# Liest einen Wert aus einer .env-Datei: $(call env_value,<datei>,<variable>)
env_value = $$(grep -E '^$(2)=' $(1) 2>/dev/null | cut -d= -f2-)

.DEFAULT_GOAL := help
.PHONY: help install cms wait-cms token web all demo down reset logs example

help:
	@echo "SMASCH – Dev-Befehle:"
	@echo "  make install   Web-App-Pakete installieren (einmalig, nach Updates)"
	@echo "  make cms       CMS-Container starten (detached)"
	@echo "  make web       Web-App-Dev-Server starten (http://localhost:3001)"
	@echo "  make all       CMS starten, dann die Web-App"
	@echo "  make demo      Erststart in einem Befehl: install, CMS, Beispieldaten, Web-App"
	@echo "  make logs      CMS-Logs anzeigen (Strg-C beendet nur die Anzeige)"
	@echo "  make token     API-Token der Web-App einrichten (macht make cms von selbst)"
	@echo "  make down      CMS-Container stoppen"
	@echo "  make reset     lokale Datenbank und Uploads löschen (fragt vorher nach)"
	@echo "  make example   Beispieldaten einspielen (Partner, Konten, Vorlagen, Projekt)"

install:
	cd $(WEB_DIR) && npm install

cms:
	@[ -f $(CMS_DIR)/.env ] || { printf "\n⚠️  $(CMS_DIR)/.env fehlt. Lege sie aus der Vorlage an:\n   cp $(CMS_DIR)/.env.example $(CMS_DIR)/.env\n\n"; exit 1; }
	cd $(CMS_DIR) && $(COMPOSE) build && $(COMPOSE) down && $(COMPOSE) up -d --remove-orphans
	@$(MAKE) --no-print-directory wait-cms

# Richtet das API-Token der Web-App ein: prüft das Token in code/web/.env und legt es im CMS neu
# an, wenn es nicht passt. Läuft am Ende von „make cms“ von selbst.
token:
	@node scripts/dev-api-token.mjs

# Wartet, bis das CMS antwortet, und sagt, wie es weitergeht. Höchstens etwa 10 Minuten.
wait-cms:
	@printf "\n⏳ Das CMS startet. Beim ersten Mal dauert das ein paar Minuten "; \
	for i in $$(seq 1 120); do \
		if curl -s -o /dev/null -w '%{http_code}' $(CMS_URL)/_health | grep -q 204; then \
			printf "\n\n✅ Das CMS läuft.\n"; \
			printf "   🔑 Strapi-Admin-Panel: $(CMS_URL)/admin\n"; \
			printf "      Anmelden mit $(call env_value,$(CMS_DIR)/.env,ADMIN_USER_MAIL) und dem Passwort $(call env_value,$(CMS_DIR)/.env,ADMIN_USER_PASSWORD)\n"; \
			node scripts/dev-api-token.mjs; \
			printf "   👉 Weiter mit „make example“ für Beispieldaten und „make web“ für die Web-App.\n\n"; \
			exit 0; \
		fi; \
		printf "."; sleep 5; \
	done; \
	printf "\n\n⚠️  Das CMS antwortet noch nicht. „make logs“ zeigt, was gerade passiert.\n\n"; \
	exit 1

# Die Web-App läuft im Vordergrund. Ein kleiner Wächter im Hintergrund meldet, sobald sie antwortet.
# Seine erste Anfrage lässt Next.js die Startseite bauen, deshalb darf sie bis zu 2 Minuten dauern.
web:
	@printf "\n🌱 Die Web-App startet unter $(WEB_URL). Beenden mit Strg-C.\n\n"
	@( for i in $$(seq 1 60); do \
		if curl -s -o /dev/null -m 120 $(WEB_URL); then \
			printf "\n✅ Die Web-App läuft: $(WEB_URL)\n"; \
			printf "   🔑 Mit den Beispieldaten (make example) meldest du dich z. B. als mira.holler@example.org\n"; \
			printf "      oder als Gruppenaccount Beetbande an, Passwort jeweils smasch-demo.\n\n"; \
			exit 0; \
		fi; \
		sleep 2; \
	done ) &
	cd $(WEB_DIR) && npm run dev

all:
	$(MAKE) cms
	$(MAKE) web

# Erststart in einem Befehl: Web-App-Pakete, CMS (mit Warten), Beispieldaten, dann die Web-App.
# Fasst die Schnellstart-Schritte 2–4 zusammen. „example“ ist idempotent (mehrfach ausführbar).
demo:
	$(MAKE) install
	$(MAKE) cms
	$(MAKE) example
	$(MAKE) web

logs:
	cd $(CMS_DIR) && $(COMPOSE) logs -f

down:
	cd $(CMS_DIR) && $(COMPOSE) down

# Löscht die lokale Datenbank und alle hochgeladenen Dateien. Danach legt „make cms" alles neu an.
reset:
	@printf "⚠️  Das löscht die lokale Datenbank und alle hochgeladenen Dateien. Fortfahren? [j/N] "; \
	read answer; \
	if [ "$$answer" != "j" ] && [ "$$answer" != "J" ]; then echo "Abgebrochen."; exit 1; fi
	cd $(CMS_DIR) && $(COMPOSE) down -v
	@printf "\n🧹 Erledigt. Starte neu mit „make cms“ und spiel die Beispieldaten mit „make example“ ein.\n\n"

# Spielt die Beispieldaten aus example-protopractice/ in das laufende CMS ein. Mehrfach
# ausführbar: Was schon da ist, wird übersprungen.
example:
	node example-protopractice/seed.mjs
