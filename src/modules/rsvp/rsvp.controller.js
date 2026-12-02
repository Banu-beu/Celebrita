const { Rsvps, toClientRsvp } = require("./rsvp.model");
const { Invites } = require("../invite/invite.model");
const { deleteMessage } = require("../../utils/infoMessages");

// GET /api/rsvps/my  -> mənim dəvətnamələrimə gələn bütün cavablar
const myRsvps = async (req, res) => {
  const rsvps = await Rsvps.findAll({
    include: [{ model: Invites, as: "invite", where: { userId: req.user.id }, attributes: ["id", "bookingId"] }],
    order: [["createdAt", "ASC"]],
  });
  res.status(200).json({ data: rsvps.map(toClientRsvp) });
};

// DELETE /api/rsvps/:id
const deleteRsvp = async (req, res) => {
  const rsvp = await Rsvps.findOne({
    where: { id: Number(req.params.id) || 0 },
    include: [{ model: Invites, as: "invite", where: { userId: req.user.id }, attributes: ["id"] }],
  });
  if (!rsvp) return res.status(404).json({ message: "Cavab tapılmadı" });
  await rsvp.destroy();
  res.status(200).json(deleteMessage("Cavab"));
};

module.exports = { myRsvps, deleteRsvp };
