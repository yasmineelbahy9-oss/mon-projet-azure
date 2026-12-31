const { BlobSASPermissions } = require('@azure/storage-blob');
const { getContainer, requireFilename, badRequest, json, handleError } = require('../shared/storage');

// GET /api/sas?filename=test.txt&minutes=60
module.exports = async function (context, req) {
  try {
    const filename = requireFilename(req);
    const minutes = Number(req.query.minutes || 60);
    if (!(minutes > 0 && minutes <= 1440)) {
      throw badRequest('"minutes" doit être compris entre 1 et 1440');
    }

    const blob = getContainer(req).getBlockBlobClient(filename);
    if (!(await blob.exists())) {
      context.res = json(404, { erreur: 'Fichier ou conteneur introuvable' });
      return;
    }

    const expiresOn = new Date(Date.now() + minutes * 60 * 1000);
    let url = await blob.generateSasUrl({
      permissions: BlobSASPermissions.parse('r'), // lecture seule
      expiresOn
    });

    // Dans Docker, l'hôte interne n'est pas joignable par le navigateur
    if (process.env.PUBLIC_BLOB_ORIGIN) {
      url = url.replace(/^https?:\/\/[^/]+/, process.env.PUBLIC_BLOB_ORIGIN);
    }

    context.res = json(200, { url, expiration: expiresOn });
  } catch (err) {
    context.res = handleError(context, err);
  }
};
