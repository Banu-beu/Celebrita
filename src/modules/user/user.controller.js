const { Users, validateUserUpdate, toClientUser } = require("./user.model");
const { editMessage } = require("../../utils/infoMessages");

const getMe = async (req, res) => {
  const user = await Users.findByPk(req.user.id);
  if (!user) return res.status(404).json({ message: "İstifadəçi tapılmadı" });
  res.status(200).json({ data: toClientUser(user) });
};

const updateMe = async (req, res) => {
  const { error, value } = validateUserUpdate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const user = await Users.findByPk(req.user.id);
  if (!user) return res.status(404).json({ message: "İstifadəçi tapılmadı" });

  // Yalnız ad və telefon dəyişir. Rol və email bu route-dan dəyişmir.
  await user.update(value);
  res.status(200).json(editMessage("Profil", toClientUser(user)));
};

// ----- admin -----
const allUsers = async (req, res) => {
  const users = await Users.findAll({ order: [["createdAt", "DESC"]] });
  res.status(200).json({ data: users.map(toClientUser) });
};

module.exports = { getMe, updateMe, allUsers };
