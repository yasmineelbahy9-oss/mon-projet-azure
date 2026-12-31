const { getContainer, json, handleError } = require('../shared/storage');

// GET /api/list
module.exports = async function (context, req) {
  try {
    const container = getContainer(req);
    const fichiers = [];

    // Conteneur pas encore créé : la liste est simplement vide
    if (await container.exists()) {
      for await (const blob of container.listBlobsFlat()) {
        fichiers.push({
          nom: blob.name,
          taille: blob.properties.contentLength,
          type: blob.properties.contentType,
          modifie: blob.properties.lastModified
        });
      }
    }

    context.res = json(200, { fichiers, total: fichiers.length });
  } catch (err) {
    context.res = handleError(context, err);
  }
};
