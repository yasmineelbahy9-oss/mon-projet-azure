const fs = require('fs/promises');
const path = require('path');
const { handleError } = require('../shared/storage');

// GET /api/web
module.exports = async function (context, req) {
  try {
    const page = path.join(__dirname, '..', '..', 'frontend', 'index.html');
    context.res = {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
      body: await fs.readFile(page, 'utf8')
    };
  } catch (err) {
    context.res = handleError(context, err);
  }
};
