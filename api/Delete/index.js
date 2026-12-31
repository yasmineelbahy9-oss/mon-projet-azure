const { getContainer, requireFilename, json, handleError } = require('../shared/storage');

// DELETE /api/delete?filename=test.txt
module.exports = async function (context, req) {
  try {
    const filename = requireFilename(req);
    await getContainer(req).getBlockBlobClient(filename).delete();
    context.res = json(200, { message: `Fichier ${filename} supprimé` });
  } catch (err) {
    context.res = handleError(context, err);
  }
};
