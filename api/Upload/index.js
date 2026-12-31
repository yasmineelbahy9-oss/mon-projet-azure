const multipart = require('parse-multipart-data');
const { getContainer, badRequest, json, handleError } = require('../shared/storage');

// Convertit le body en Buffer, quel que soit le type reçu
function toBuffer(body) {
  if (body === undefined || body === null) return null;
  if (Buffer.isBuffer(body)) return body;
  if (typeof body === 'string') return Buffer.from(body);
  return Buffer.from(JSON.stringify(body));
}

// Extrait le fichier d'un formulaire multipart ou d'un body brut
function readFile(req) {
  const contentType = req.headers['content-type'] || 'application/octet-stream';
  const body = toBuffer(req.body);
  if (!body) throw badRequest('Aucun contenu envoyé');

  if (contentType.startsWith('multipart/form-data')) {
    const parts = multipart.parse(body, multipart.getBoundary(contentType));
    const file = parts.find((part) => part.filename);
    if (!file) throw badRequest('Aucun fichier dans le formulaire');
    return { name: file.filename, type: file.type, data: file.data };
  }
  return { name: null, type: contentType, data: body };
}

// POST /api/upload?filename=test.txt
module.exports = async function (context, req) {
  try {
    const file = readFile(req);
    const filename = req.query.filename || file.name || `fichier-${Date.now()}.txt`;

    const container = getContainer(req);
    await container.createIfNotExists();
    await container.getBlockBlobClient(filename).upload(file.data, file.data.length, {
      blobHTTPHeaders: { blobContentType: file.type || 'application/octet-stream' }
    });

    context.res = json(201, {
      message: `Fichier ${filename} uploadé avec succès`,
      taille: file.data.length
    });
  } catch (err) {
    context.res = handleError(context, err);
  }
};
