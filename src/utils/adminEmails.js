// .env -> ADMIN_EMAILS=ad@gmail.com,basqa@gmail.com
const adminEmails = () =>
  (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

const isAdminEmail = (email) => adminEmails().includes(String(email).toLowerCase());

module.exports = { isAdminEmail };
