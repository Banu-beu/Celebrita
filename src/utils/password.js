const crypto = require('crypto');
const promisify = require('util').promisify;
const scrypt = promisify(crypto.scrypt);
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64);
  return `${salt}:${key.toString('hex')}`;
}
async function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const key = await scrypt(password, salt, 64);
  const a = Buffer.from(hash, 'hex'), b = Buffer.from(key);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
module.exports = { hashPassword, verifyPassword };
