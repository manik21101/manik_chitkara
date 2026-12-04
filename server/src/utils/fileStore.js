const fs = require('fs');
const path = require('path');
const os = require('os');

const usesRemoteStore = () => Boolean(process.env.VERCEL) || process.env.STORAGE_DRIVER === 'mongo';

const toKey = (publicPath) => String(publicPath || '').replace(/^\/+/, '');

const saveBuffer = async ({ key, mime, buffer }) => {
  const StoredFile = require('../models/StoredFile');
  await StoredFile.findOneAndUpdate(
    { key },
    { key, mime, size: buffer.length, data: buffer },
    { upsert: true }
  );
};

const deleteStoredFile = async (publicPath) => {
  if (!usesRemoteStore() || !publicPath) return;
  const StoredFile = require('../models/StoredFile');
  await StoredFile.deleteOne({ key: toKey(publicPath) });
};

const materializeStoredFile = async (publicPath) => {
  if (!publicPath) return null;
  const StoredFile = require('../models/StoredFile');
  const file = await StoredFile.findOne({ key: toKey(publicPath) });
  if (!file) return null;
  const tmpPath = path.join(os.tmpdir(), path.basename(toKey(publicPath)));
  fs.writeFileSync(tmpPath, file.data);
  return tmpPath;
};

const findStoredFile = async (key) => {
  const StoredFile = require('../models/StoredFile');
  return StoredFile.findOne({ key });
};

module.exports = {
  usesRemoteStore,
  toKey,
  saveBuffer,
  deleteStoredFile,
  materializeStoredFile,
  findStoredFile
};
