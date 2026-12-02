const { Seatings, validateSeating } = require("./seating.model");
const { Rsvps } = require("../rsvp/rsvp.model");
const { Invites } = require("../invite/invite.model");

// GET /api/seating -> { "planKey": { "1": ["12","15"] }, ... }
const getSeating = async (req, res) => {
  const rows = await Seatings.findAll({ where: { userId: req.user.id } });
  const data = {};
  rows.forEach((r) => (data[r.planKey] = r.assignments));
  res.status(200).json({ data });
};

// PUT /api/seating  { planKey, map }
const saveSeating = async (req, res) => {
  const { error, value } = validateSeating(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  // Masalara yalnız öz dəvətnamələrinə gələn RSVP qonaqları yerləşdirilə bilər.
  // Yeni format: "RSVP_ID:QONAQ_INDEX"; köhnə RSVP_ID formatı da geriyə uyğun saxlanılır.
  const mine = await Rsvps.findAll({
    attributes: ["id", "names", "answer"],
    include: [{ model: Invites, as: "invite", where: { userId: req.user.id }, attributes: [] }],
  });
  const allowed = new Set();
  mine.filter(r => r.answer === "yes").forEach(r => {
    (r.names || []).forEach((_, index) => allowed.add(`${r.id}:${index}`));
    allowed.add(String(r.id)); // köhnə qrup təyinatlarının oxunması üçün
  });
  const used = Object.values(value.map).flat();
  if (used.some(token => {
    const [id, index] = String(token).split(":");
    if (index === undefined) return !allowed.has(String(id));
    return !allowed.has(`${id}:${index}`);
  })) {
    return res.status(400).json({ message: "Planda sizə aid olmayan qonaq var" });
  }
  if (new Set(used).size !== used.length) {
    return res.status(400).json({ message: "Bir qonaq yalnız bir masada yerləşdirilə bilər" });
  }

  const existing = await Seatings.findOne({ where: { userId: req.user.id, planKey: value.planKey } });
  if (existing) await existing.update({ assignments: value.map });
  else await Seatings.create({ userId: req.user.id, planKey: value.planKey, assignments: value.map });

  res.status(200).json({ message: "Oturma planı saxlandı" });
};

module.exports = { getSeating, saveSeating };
