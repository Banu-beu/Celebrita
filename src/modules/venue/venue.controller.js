const slugify = require("slugify");
const { fn, col } = require("sequelize");
const { VenueRatings, validateRating } = require("./rating.model");
const { Users } = require("../user/user.model");
const { Venues, validateVenue, validateVenueUpdate, toClientVenue } = require("./venue.model");
const { Bookings } = require("../booking/booking.model");
const { createMessage, editMessage, deleteMessage } = require("../../utils/infoMessages");
const { deleteSingleOldImage } = require("../../utils/deleteOldImages");

const DEFAULT_EVENTS = ["Toy", "Nişan", "Ad günü", "Korporativ", "Digər"];

// ----- public -----
const listVenues = async (req, res) => {
  const venues = await Venues.findAll({
    where: { isActive: true },
    order: [["sortOrder", "ASC"], ["createdAt", "ASC"]],
  });
  const stats = await ratingStats();
  res.status(200).json({ data: venues.map((v) => withRating(toClientVenue(v), stats[v.id])) });
};

const getVenue = async (req, res) => {
  const venue = await Venues.findOne({ where: { id: req.params.id, isActive: true } });
  if (!venue) return res.status(404).json({ message: "Məkan tapılmadı" });
  const stats = await ratingStats(venue.id);
  res.status(200).json({ data: withRating(toClientVenue(venue), stats[venue.id]) });
};

// ----- reytinq (ulduz + rəy) -----
// { venueId: { avg, count } } — yalnız qiymət verilmiş məkanlar üçün
const ratingStats = async (venueId) => {
  try {
    const rows = await VenueRatings.findAll({
      attributes: ["venueId", [fn("AVG", col("score")), "avg"], [fn("COUNT", col("id")), "count"]],
      where: venueId ? { venueId } : undefined,
      group: ["venueId"],
      raw: true,
    });
    return Object.fromEntries(rows.map((r) => [r.venueId, { avg: Number(r.avg), count: Number(r.count) }]));
  } catch (err) {
    // Reytinq cədvəli problemi məkanların göstərilməsinə mane olmasın
    console.error("Reytinq hesablanmadı:", err.message);
    return {};
  }
};

// Qiymət verilibsə real orta göstərilir, verilməyibsə məkanın başlanğıc reytinqi qalır
const withRating = (venue, stat) =>
  stat ? { ...venue, rating: stat.avg.toFixed(1), ratingCount: stat.count } : { ...venue, ratingCount: 0 };

// GET /api/venues/:id/ratings -> orta, say, son rəylər, (giriş varsa) öz qiymətim
const listRatings = async (req, res) => {
  const venue = await Venues.findByPk(req.params.id);
  if (!venue) return res.status(404).json({ message: "Məkan tapılmadı" });

  const stat = (await ratingStats(venue.id))[venue.id];
  const rows = await VenueRatings.findAll({
    where: { venueId: venue.id },
    include: [{ model: Users, as: "user", attributes: ["fullname"] }],
    order: [["updatedAt", "DESC"]],
    limit: 30,
  });
  const mine = req.user ? rows.find((r) => r.userId === req.user.id) || null : null;
  res.status(200).json({
    data: {
      averageRating: stat ? stat.avg.toFixed(1) : Number(venue.rating).toFixed(1),
      ratingCount: stat ? stat.count : 0,
      myScore: mine ? mine.score : 0,
      items: rows.map((r) => ({
        score: r.score,
        comment: r.comment || "",
        userName: r.user?.fullname || "İstifadəçi",
        createdAt: r.updatedAt,
      })),
    },
  });
};

// POST /api/venues/:id/ratings { score: 1..5, comment? }  (giriş lazımdır)
const rateVenue = async (req, res) => {
  const { error, value } = validateRating(req.body);
  if (error) return res.status(400).json({ message: "Ulduz 1 ilə 5 arasında olmalıdır" });

  const venue = await Venues.findOne({ where: { id: req.params.id, isActive: true } });
  if (!venue) return res.status(404).json({ message: "Məkan tapılmadı" });

  const where = { venueId: venue.id, userId: req.user.id };
  const data = { score: value.score, comment: value.comment || null };
  const existing = await VenueRatings.findOne({ where });
  if (existing) await existing.update(data);
  else await VenueRatings.create({ ...where, ...data });

  const stat = (await ratingStats(venue.id))[venue.id];
  await venue.update({ rating: stat.avg.toFixed(1) });
  res.status(200).json({
    message: "Reytinqiniz qeydə alındı",
    data: { averageRating: stat.avg.toFixed(1), ratingCount: stat.count, myScore: value.score },
  });
};

// ----- admin -----
const createVenue = async (req, res) => {
  const { error, value } = validateVenue(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  // "Grand Palace Baku" -> "grand-palace-baku" (təkrarlanırsa sonuna rəqəm əlavə olunur)
  const baseId = slugify(value.name, { lower: true, strict: true }) || "venue";
  let id = baseId;
  for (let n = 2; await Venues.findByPk(id); n++) id = `${baseId}-${n}`;

  const venue = await Venues.create({
    ...value,
    id,
    events: value.events || DEFAULT_EVENTS,
    images: value.images || [],
  });
  res.status(201).json(createMessage("Məkan", toClientVenue(venue)));
};

const updateVenue = async (req, res) => {
  const { error, value } = validateVenueUpdate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const venue = await Venues.findByPk(req.params.id);
  if (!venue) return res.status(404).json({ message: "Məkan tapılmadı" });

  // Siyahıdan çıxarılan yüklənmiş şəkilləri diskdən də silirik
  if (value.images) {
    const keep = new Set(value.images.map((i) => i.url));
    venue.images.filter((i) => !keep.has(i.url)).forEach((i) => deleteSingleOldImage(i.url));
  }

  await venue.update(value);
  res.status(200).json(editMessage("Məkan", toClientVenue(venue)));
};

const deleteVenue = async (req, res) => {
  const venue = await Venues.findByPk(req.params.id);
  if (!venue) return res.status(404).json({ message: "Məkan tapılmadı" });

  // Rezervasiyası olan məkanı silmirik, yalnız gizlədirik
  const used = await Bookings.count({ where: { venueId: venue.id } });
  if (used > 0) {
    await venue.update({ isActive: false });
    return res.status(200).json({ message: "Məkanın rezervasiyaları olduğu üçün silinmədi, gizlədildi" });
  }

  venue.images.forEach((i) => deleteSingleOldImage(i.url));
  await venue.destroy();
  res.status(200).json(deleteMessage("Məkan"));
};

// POST /api/venues/:id/images  (form-data, sahə adı: images)
const uploadVenueImages = async (req, res) => {
  const venue = await Venues.findByPk(req.params.id);
  if (!venue) {
    (req.files || []).forEach((f) => deleteSingleOldImage(`/uploads/venues/${f.filename}`));
    return res.status(404).json({ message: "Məkan tapılmadı" });
  }
  if (!req.files?.length) return res.status(400).json({ message: "Ən azı bir şəkil seçin" });

  const added = req.files.map((f) => ({ url: `/uploads/venues/${f.filename}`, alt: venue.name }));
  await venue.update({ images: [...venue.images, ...added] });
  res.status(200).json(editMessage("Məkan şəkilləri", toClientVenue(venue)));
};

module.exports = { listVenues, getVenue, listRatings, rateVenue, createVenue, updateVenue, deleteVenue, uploadVenueImages };
