const mongoose = require('mongoose');

/**
 * Runs a function inside a MongoDB transaction when running on a replica set (e.g. MongoDB Atlas),
 * and gracefully falls back to sequential execution on standalone local MongoDB instances.
 */
const runWithOptionalTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    const msg = err?.message || '';
    const isStandaloneError =
      msg.includes('Transaction numbers are only allowed on a replica set member') ||
      msg.includes('sessions are not supported') ||
      err?.code === 20;

    if (isStandaloneError) {
      return work(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
};

module.exports = { runWithOptionalTransaction };
