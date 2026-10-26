module.exports = {
    async setupProfilePicturesFolder({ strapi }) {
        let profilePicturesFolder = await strapi
            .query('plugin::upload.folder')
            .findOne({ where: { name: 'profilePictures' } });
        if (!profilePicturesFolder) {
            // `create` returns the folder it made, so there is nothing to read back.
            profilePicturesFolder = await strapi.plugins.upload.services.folder.create({
                name: 'profilePictures'
            });
        }
        strapi.log.info(`profilePictures folder ready (id ${profilePicturesFolder?.id}).`);
    },
    async setupSchoolPicturesFolder({ strapi }) {
        let schoolPicturesFolder = await strapi
            .query('plugin::upload.folder')
            .findOne({ where: { name: 'schoolPictures' } });
        if (!schoolPicturesFolder) {
            schoolPicturesFolder = await strapi.plugins.upload.services.folder.create({
                name: 'schoolPictures'
            });
        }
        strapi.log.info(`schoolPictures folder ready (id ${schoolPicturesFolder?.id}).`);
    },

    async setupPPImageFolder({ strapi }) {
        let protopracticesImages = await strapi
            .query('plugin::upload.folder')
            .findOne({ where: { name: 'protopracticesImages' } });
        if (!protopracticesImages) {
            protopracticesImages = await strapi.plugins.upload.services.folder.create({
                name: 'protopracticesImages'
            });
        }
        strapi.log.info(`protopracticesImages folder ready (id ${protopracticesImages?.id}).`);
    }
};
