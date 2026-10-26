podman-compose -f docker-compose.development.yml build
podman-compose -f docker-compose.development.yml down
podman-compose -f docker-compose.development.yml up -d --remove-orphans
podman-compose -f docker-compose.development.yml logs -f