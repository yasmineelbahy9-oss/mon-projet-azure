const { getContainer, requireFilename, handleError } = require('../shared/storage');

// GET /api/download?filename=test.txt
module.exports = async function (context, req) {
  try {
    const filename = requireFilename(req);
    const response = await getContainer(req).getBlockBlobClient(filename).download();

    // Le SDK renvoie un flux : on le rassemble dans un Buffer
    const chunks = [];
    for await (const chunk of response.readableStreamBody) {
      chunks.push(Buffer.from(chunk));
    }

    context.res = {
      status: 200,
      isRaw: true,
      headers: {
        'Content-Type': response.contentType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
        'Access-Control-Allow-Origin': '*'
      },
      body: Buffer.concat(chunks)
    };
  } catch (err) {
    context.res = handleError(context, err);
  }
};
