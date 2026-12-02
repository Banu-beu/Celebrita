const crypto = require("crypto");
const { Invites, validateInvite, toClientInvite, toPublicInvite } = require("./invite.model");
const { Rsvps, validateRsvp } = require("../rsvp/rsvp.model");
const { Bookings } = require("../booking/booking.model");
const { createMessage, editMessage, deleteMessage } = require("../../utils/infoMessages");

const MAX_RSVPS_PER_INVITE = 500;

// Seçilən rezervasiya bu istifadəçiyə aiddirmi?
const checkBooking = async (bookingId, userId) => {
  if (!bookingId) return true;
  return Boolean(await Bookings.findOne({ where: { id: bookingId, userId } }));
};

// POST /api/invites
const createInvite = async (req, res) => {
  const { error, value } = validateInvite(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  if (!(await checkBooking(value.bookingId, req.user.id))) {
    return res.status(404).json({ message: "Seçilən rezervasiya tapılmadı" });
  }

  const invite = await Invites.create({
    id: crypto.randomBytes(8).toString("hex"), // 16 simvollu təsadüfi id
    userId: req.user.id,
    bookingId: value.bookingId || null,
    title: value.title,
    host: value.host,
    date: value.date,
    time: value.time,
    venueName: value.venue,
    message: value.message,
    color: value.color,
    design: value.design,
  });
  res.status(201).json(createMessage("Dəvətnamə", toClientInvite(invite)));
};

// GET /api/invites/my
const myInvites = async (req, res) => {
  const invites = await Invites.findAll({ where: { userId: req.user.id }, order: [["createdAt", "DESC"]] });
  res.status(200).json({ data: invites.map(toClientInvite) });
};

// PUT /api/invites/:id
const updateInvite = async (req, res) => {
  const { error, value } = validateInvite(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const invite = await Invites.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!invite) return res.status(404).json({ message: "Dəvətnamə tapılmadı" });

  if (!(await checkBooking(value.bookingId, req.user.id))) {
    return res.status(404).json({ message: "Seçilən rezervasiya tapılmadı" });
  }

  await invite.update({
    bookingId: value.bookingId || null,
    title: value.title,
    host: value.host,
    date: value.date,
    time: value.time,
    venueName: value.venue,
    message: value.message,
    color: value.color,
    design: value.design,
  });
  res.status(200).json(editMessage("Dəvətnamə", toClientInvite(invite)));
};

// DELETE /api/invites/:id
const deleteInvite = async (req, res) => {
  const invite = await Invites.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!invite) return res.status(404).json({ message: "Dəvətnamə tapılmadı" });
  await invite.destroy(); // RSVP-lər də avtomatik silinir (CASCADE)
  res.status(200).json(deleteMessage("Dəvətnamə"));
};

// ---------- QONAQLAR ÜÇÜN (giriş tələb olunmur) ----------

// GET /api/invites/:id/public
const getPublicInvite = async (req, res) => {
  const invite = await Invites.findByPk(req.params.id);
  if (!invite) return res.status(404).json({ message: "Dəvətnamə tapılmadı" });
  res.status(200).json({ data: toPublicInvite(invite) });
};

// POST /api/invites/:id/rsvp
const submitRsvp = async (req, res) => {
  const { error, value } = validateRsvp(req.body);
  if (error) {
    const msg =
      error.details[0].path[0] === "names"
        ? "Hər qonaq üçün ad və soyadı daxil edin (maksimum 5 nəfər)"
        : error.details[0].message;
    return res.status(400).json({ message: msg });
  }

  const invite = await Invites.findByPk(req.params.id);
  if (!invite) return res.status(404).json({ message: "Dəvətnamə tapılmadı" });

  const total = await Rsvps.count({ where: { inviteId: invite.id } });
  if (total >= MAX_RSVPS_PER_INVITE) {
    return res.status(400).json({ message: "Bu dəvətnamə üçün cavab limiti dolub" });
  }

  await Rsvps.create({ inviteId: invite.id, answer: value.answer, names: value.names });
  res.status(201).json({ message: "Cavabınız qeydə alındı" });
};

module.exports = { createInvite, myInvites, updateInvite, deleteInvite, getPublicInvite, submitRsvp };
