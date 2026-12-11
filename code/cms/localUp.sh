cd "$(dirname "$0")" || exit 1
if [ ! -f .env ]; then
    echo "code/cms/.env is missing. Create it from the template first: cp .env.example .env" >&2
    exit 1
fi

podman-compose -f docker-compose.development.yml build
podman-compose -f docker-compose.development.yml down
podman-compose -f docker-compose.development.yml up -d --remove-orphans
podman-compose -f docker-compose.development.yml logs -f