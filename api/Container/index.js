const { getContainer, json, handleError } = require('../shared/storage');

// POST /api/container?container=images
module.exports = async function (context, req) {
  try {
    const container = getContainer(req);
    const result = await container.createIfNotExists();
    context.res = result.succeeded
      ? json(201, { message: `Conteneur ${container.containerName} créé` })
      : json(200, { message: `Conteneur ${container.containerName} existe déjà` });
  } catch (err) {
    context.res = handleError(context, err);
  }
};
