# Get Started with SMASCH CMS (Strapi)

Clone the repo and setup your local `.env` by copying `.env.example`.

Specify the `ADMIN_USER_*` data (can be anything for developing locally, but most of us use `admin@example.org` as username
for Strapi Admin User) to setup a default admin on boot. Same for `DATABASE_*` variables. Whatever you set here as usernames
and password will be used for initialising the database and Strapi with a default user.

```sh
# show list of existing volumes
docker volume ls

# remove volume by name
docker volume rm <volume_name>
```

Not all environment variables require volume recreation when changed (restarting the containers might be enough), but if
something isn't correctly wrong and relates to your env variables, it's a good starting point.

For starting all backend services, we use Docker Compose. You can simply run the `localUp.sh` script to run all services.
Running `localUp.sh` again shuts the services down first and then restarts them, so that changes are correctly applied if
necessary. This setup will start strapi in development mode. In this mode extra functionality like the **Content
Type Builder** is enabled that let's you change the strapi setup directly out of the strapi admin panel and it will update
your local source code accordingly.

You can access Strapi Admin interface via `localhost:1339/admin` now. If setup, you can login with your Super Admin user
credentials in your `.env` file.

Learn more in "Booting Up STRAPI" section below.

## Environment variables

In order to run and configure the SMASCH CMS (Strapi) application properly the following environment variables have to
defined.

| Name                 | Description                                                                                                                                 |     Type     | Custom |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | :----------: | :----: |
| HOST                 | The address/url at which the application should be reachable                                                                                |    string    |   ❌   |
| PORT                 | The port the application should run on                                                                                                      |   integer    |   ❌   |
| APP_KEYS             | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/configurations/server                                                          | string array |   ❌   |
| API_TOKEN_SALT       | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/configurations/api-tokens                                                      |    string    |   ❌   |
| ADMIN_JWT_SECRET     | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/installation/docker#development-dockerfile                                     |    string    |   ❌   |
| TRANSFER_TOKEN_SALT  | See Strapi Documentation: https://docs-v5.strapi.io/user-docs/settings/transfer-tokens                                                      |    string    |   ❌   |
| JWT_SECRET           | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/installation/docker#development-dockerfile                                     |    string    |   ❌   |
| DATABASE_CLIENT      | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/installation/docker#development-dockerfile                                     |    string    |   ❌   |
| DATABASE_FILENAME    | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/installation/docker#development-dockerfile                                     |    string    |   ❌   |
| DATABASE_HOST        | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/installation/docker#development-dockerfile                                     |    string    |   ❌   |
| DATABASE_PORT        | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/installation/docker#development-dockerfile                                     |   integer    |   ❌   |
| DATABASE_NAME        | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/installation/docker#development-dockerfile                                     |    string    |   ❌   |
| DATABASE_USERNAME    | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/installation/docker#development-dockerfile                                     |    string    |   ❌   |
| DATABASE_PASSWORD    | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/installation/docker#development-dockerfile                                     |    string    |   ❌   |
| NODE_ENV             | See Strapi Documentation: https://docs-v5.strapi.io/dev-docs/installation/docker#development-dockerfile                                     |    string    |   ❌   |
| BASE_PATH            | The actual base url where the service is publicly available.                                                                                |    string    |   ✅   |
| ADMIN_USER_MAIL      | Initial Admin user email. ℹ️ (**Optional**) User creation skipped if any `ADMIN_USER_*` is missing or empty.                                |    string    |   ✅   |
| ADMIN_USER_PASSWORD  | Initial Admin user password. ℹ️ (**Optional**) User creation skipped if any `ADMIN_USER_*` is missing or empty.                             |    string    |   ✅   |
| ADMIN_USER_FIRSTNAME | Initial Admin user name. ℹ️ (**Optional**) User creation skipped if any `ADMIN_USER_*` is missing or empty.                                 |    string    |   ✅   |
| ADMIN_USER_LASTNAME  | Initial Admin user lastname. ℹ️ (**Optional**) User creation skipped if any `ADMIN_USER_*` is missing or empty.                             |    string    |   ✅   |
| ADMIN_USER_USERNAME  | Initial Admin user username. ℹ️ (**Optional**) User creation skipped if any `ADMIN_USER_*` is missing or empty.                             |    string    |   ✅   |
| NODEMAILER_USER      | Username for the email account used in Nodemailer provider                                                                                  |    string    |   ✅   |
| NODEMAILER_EMAIL     | Email for the email account used in Nodemailer provider                                                                                     |    string    |   ✅   |
| NODEMAILER_PASSWORD  | Password for the email account used in Nodemailer provider                                                                                  |    string    |   ✅   |
| FRONTEND_BASE_URL    | Public base URL of the frontend (no trailing slash); used in the confirmation email link                                                    |    string    |   ✅   |
| ADD_MOCK_DATA        | `true` seeds an example contact and FAQ (`src/seed/mock/`) into empty tables. Partners and accounts: `make example`. Local development only |   boolean    |   ✅   |

|

## License

Licensed under the EUPL-1.2 — see the [LICENSE](LICENSE) file.
