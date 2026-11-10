module.exports = [
  'strapi::errors',
  'strapi::security',
  'strapi::cors',
  'strapi::poweredBy',
  'strapi::logger',
  'strapi::query',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
  // Before every controller: the read scopes only understand the v5 response shape.
  'global::ignore-v4-response-format',
  {
    name: "strapi::body",
    config: {
      formLimit: "1gb", // modify form body
      jsonLimit: "1gb", // modify JSON body
      textLimit: "1gb", // modify text body
      formidable: {
        maxFileSize: 1024 * 1024 * 1024, // multipart data, modify here limit of uploaded file size
      },
    },
  }
];
