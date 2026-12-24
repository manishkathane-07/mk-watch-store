const { createApp } = require('../src/app');

let appPromise = null;

function getApp() {
  if (!appPromise) {
    appPromise = createApp();
  }
  return appPromise;
}

module.exports = async (req, res) => {
  try {
    const app = await getApp();
    return app(req, res);
  } catch (err) {
    console.error('Vercel handler initialization error:', err);
    res.status(500).json({ error: 'Server failed to initialize' });
  }
};
