const { get } = require('../../database');

/** Admin-set value (Settings → System) wins over the environment variable; works before the DB is ready (tests, startup). */
module.exports = (key, env) => {
  let v = '';
  try { v = (get('SELECT value FROM system_settings WHERE key=?', [key])?.value || '').trim(); } catch { /* db not initialised */ }
  return v || (process.env[env] || '').trim();
};
