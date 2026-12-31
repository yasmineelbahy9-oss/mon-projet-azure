const { BlobServiceClient } = require('@azure/storage-blob');

// Retourne le client du conteneur demandé (?container=...) ou du conteneur par défaut
function getContainer(req) {
  const connStr = process.env.STORAGE_CONNECTION_STRING;
  if (!connStr) throw new Error('STORAGE_CONNECTION_STRING non définie');

  const name = req.query.container || process.env.BLOB_CONTAINER_NAME || 'uploads';
  if (!/^[a-z0-9](-?[a-z0-9]){2,62}$/.test(name)) {
    throw badRequest('Nom de conteneur invalide (3 à 63 caractères : minuscules, chiffres, tirets)');
  }

  // Peu de tentatives, pour échouer vite si Azurite est arrêté
  const service = BlobServiceClient.fromConnectionString(connStr, {
    retryOptions: { maxTries: 2, retryDelayInMs: 200, maxRetryDelayInMs: 500 }
  });
  return service.getContainerClient(name);
}

function requireFilename(req) {
  const filename = (req.query.filename || '').trim();
  if (!filename) throw badRequest('Paramètre "filename" obligatoire');
  return filename;
}

function badRequest(message) {
  const err = new Error(message);
  err.statusCode = 400;
  err.isClientError = true;
  return err;
}

function json(status, body) {
  return {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    },
    body
  };
}

// Transforme une exception en réponse HTTP claire
function handleError(context, err) {
  context.log.error(err.message);

  if (err.isClientError) return json(400, { erreur: err.message });
  if (err.statusCode === 404) return json(404, { erreur: 'Fichier ou conteneur introuvable' });

  const azuriteArrete =
    err.code === 'ECONNREFUSED' ||
    /ECONNREFUSED|ENOTFOUND/.test(err.message) ||
    (err.name === 'RestError' && !err.statusCode);
  if (azuriteArrete) {
    return json(503, { erreur: 'Stockage indisponible : vérifiez qu\'Azurite est démarré' });
  }

  return json(500, { erreur: err.message });
}

module.exports = { getContainer, requireFilename, badRequest, json, handleError };
