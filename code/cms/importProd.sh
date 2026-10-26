#!/usr/bin/env bash
#
# Holt die Prod-Daten per Strapi-Transfer in die lokale Instanz.
#
#   ./importProd.sh          Stufe 1: Inhalte ohne Upload-Binaries (Minuten)
#   ./importProd.sh files    Stufe 2: nur die Upload-Binaries, inkl. 360-Videos
#
# Voraussetzung: PROD_TRANSFER_TOKEN in der .env, Token-Typ "Pull".
# Optional: PROD_TRANSFER_URL (Default unten), FORCE=1 ueberspringt die Rueckfrage.
#
# Das Schema der lokalen Instanz muss zu Prod passen -- der Transfer prueft es
# mit schemaStrategy 'strict' und bricht sonst ab. Auf dem cleanup-Branch fehlen
# project und location, dort schlaegt der Import fehl.

set -euo pipefail
cd "$(dirname "$0")"

COMPOSE_FILE=docker-compose.development.yml
SERVICE=smasch
DEFAULT_URL=https://cms.plattform.smasch.eu/admin

case "${1:-data}" in
    data) SCOPE="--exclude files" ;;
    files) SCOPE="--only files" ;;
    *)
        echo "Unbekannte Stufe: $1 (erlaubt: data, files)" >&2
        exit 1
        ;;
esac

[ -f .env ] || {
    echo "Keine .env im Projektverzeichnis gefunden." >&2
    exit 1
}

# Nur auf Vorhandensein pruefen -- den Wert liest erst der Container aus seiner
# Umgebung (env_file), damit das Token nicht in der Host-Prozessliste steht.
grep -qE '^PROD_TRANSFER_TOKEN=.+' .env || {
    echo "PROD_TRANSFER_TOKEN fehlt in der .env." >&2
    echo "Auf Prod unter Settings -> Transfer Tokens anlegen, Typ \"Pull\"." >&2
    exit 1
}

url=$(grep -E '^PROD_TRANSFER_URL=.+' .env | head -1 | cut -d= -f2- || true)
url=${url:-$DEFAULT_URL}

if [ "${FORCE:-}" != "1" ]; then
    echo "Ziel:   lokale Instanz (wird im Umfang '$SCOPE' geleert und ersetzt)"
    echo "Quelle: $url"
    printf 'Fortfahren? [j/N] '
    read -r answer
    case "$answer" in
        j | J | y | Y) ;;
        *)
            echo "Abgebrochen."
            exit 0
            ;;
    esac
fi

# Der Service-Container muss weichen: sonst laufen zwei Strapi-Instanzen auf
# derselben DB, waehrend sie geleert wird -- inklusive des stuendlichen
# deleteNotifications-Cron.
was_running=$(podman inspect -f '{{.State.Running}}' "$SERVICE" 2>/dev/null || echo false)
if [ "$was_running" = "true" ]; then
    echo "Stoppe $SERVICE ..."
    podman stop "$SERVICE" >/dev/null
fi

restart_service() {
    if [ "$was_running" = "true" ]; then
        echo "Starte $SERVICE wieder ..."
        podman start "$SERVICE" >/dev/null 2>&1 || true
    fi
}
trap restart_service EXIT

# --from/--from-token muessen explizit gesetzt sein: STRAPI_TRANSFER_URL und
# STRAPI_TRANSFER_TOKEN greifen nur im interaktiven Modus, der zusaetzlich die
# Richtung abfragt. Ausschliesslich --from, damit kein Push nach Prod moeglich ist.
# DEBUG leeren: das Dockerfile setzt ENV DEBUG=knex:tx, was pro Transaktion zwei
# Zeilen schreibt und echte Transfer-Fehler unauffindbar macht.
podman-compose -f "$COMPOSE_FILE" run --rm -e TRANSFER_URL="$url" -e DEBUG= "$SERVICE" \
    sh -c "npx strapi transfer --from \"\$TRANSFER_URL\" --from-token \"\$PROD_TRANSFER_TOKEN\" $SCOPE --force"

echo
echo "Fertig. Naechster Schritt:"
case "${1:-data}" in
    data) echo "  projects/locations in der DB pruefen (MySQL auf localhost:3307), dann ./importProd.sh files" ;;
    files) echo "  Uploads liegen im Volume smasch-files unter /opt/app/public/uploads" ;;
esac
