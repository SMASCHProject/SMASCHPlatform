module.exports = ({ env }) => ({
  auth: {
    secret: env('JWT_SECRET'),
  },
  apiToken: {
    salt: env('API_TOKEN_SALT'),
  },
  transfer: {
    token: {
      salt: env('TRANSFER_TOKEN_SALT'),
    },
  },
});
 

/**
 * The auth secret was ADMIN_JWT_SECRET. That lead to an error, which 
 * occurred when trying to delete anything from the strapi admin panel.
 * It's been fixed by using the JWT_SECRET here instead.
 */