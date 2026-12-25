/**
 * Optional local development helper (not required when MONGO_URI is set).
 *
 * Starts an in-memory MongoDB and then runs the API exactly like `npm start`
 * does, pointing MONGO_URI at the temporary database. Useful for a quick
 * local run without provisioning Atlas. Data is discarded when it stops.
 *
 * Usage: node scripts/dev-memory.js
 */
const path = require('node:path');
const { spawn } = require('node:child_process');
const { MongoMemoryServer } = require('mongodb-memory-server');

(async () => {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri('employees_dev');

  console.log(`In-memory MongoDB ready: ${uri}`);

  const serverRoot = path.join(__dirname, '..');
  const child = spawn(process.execPath, [path.join(serverRoot, 'server.js')], {
    cwd: serverRoot,
    stdio: 'inherit',
    env: { ...process.env, MONGO_URI: uri, PORT: process.env.PORT || '5000' },
  });

  const shutdown = async () => {
    child.kill('SIGTERM');
    await mongod.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  child.on('exit', async (code) => {
    await mongod.stop();
    process.exit(code ?? 0);
  });
})();
