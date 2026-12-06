const { fn, col } = require("sequelize");
const { Venues } = require("./venue.model");
const { VenueRatings, validateRating } = require("./rating.model");
const { Users } = require("../user/user.model");

const getRatingStats = async (venueId) => {
  try {
    const rows = await VenueRatings.findAll({
      attributes: [
        "venueId",
        [fn("AVG", col("score")), "avg"],
        [fn("COUNT", col("id")), "count"],
      ],
      where: venueId ? { venueId } : undefined,
      group: ["venueId"],
      raw: true,
    });

    return Object.fromEntries(
      rows.map((r) => [
        r.venueId,
        { avg: Number(r.avg || 0), count: Number(r.count || 0) },
      ])
    );
  } catch (err) {
    console.error("Reytinq statistikası hesablanmadı:", err.message);
    return {};
  }
};

// GET /api/venues/:id/ratings
const listRatings = async (req, res) => {
  const venue = await Venues.findOne({ where: { id: req.params.id, isActive: true } });
  if (!venue) return res.status(404).json({ message: "Məkan tapılmadı" });

  const stats = await getRatingStats(venue.id);
  const stat = stats[venue.id];

  const rows = await VenueRatings.findAll({
    where: { venueId: venue.id },
    include: [{ model: Users, as: "user", attributes: ["id", "fullname"] }],
    order: [["updatedAt", "DESC"], ["id", "DESC"]],
    limit: 50,
  });

  const mine = req.user ? rows.find((r) => r.userId === req.user.id) || null : null;
  const averageRating = stat ? stat.avg.toFixed(1) : Number(venue.rating || 0).toFixed(1);
  const ratingCount = stat ? stat.count : 0;

  const items = rows.map((r) => ({
    id: r.id,
    userId: r.userId,
    score: Number(r.score),
    comment: r.comment || "",
    userName: r.user?.fullname || "İstifadəçi",
    createdAt: r.updatedAt || r.createdAt,
  }));

  res.status(200).json({
    average: averageRating,
    count: ratingCount,
    data: {
      averageRating,
      ratingCount,
      myScore: mine ? Number(mine.score) : 0,
      myComment: mine ? mine.comment || "" : "",
      items,
    },
    items,
  });
};

// POST /api/venues/:id/ratings
const rateVenue = async (req, res) => {
  const { error, value } = validateRating(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const venue = await Venues.findOne({ where: { id: req.params.id, isActive: true } });
  if (!venue) return res.status(404).json({ message: "Məkan tapılmadı" });

  const where = { venueId: venue.id, userId: req.user.id };
  const payload = {
    score: Number(value.score),
    comment: typeof value.comment === "string" ? value.comment.trim() : "",
  };

  const existing = await VenueRatings.findOne({ where });
  if (existing) {
    await existing.update(payload);
  } else {
    await VenueRatings.create({ ...where, ...payload });
  }

  const stats = await getRatingStats(venue.id);
  const stat = stats[venue.id] || { avg: Number(value.score), count: 1 };
  const average = stat.avg.toFixed(1);

  await venue.update({ rating: average });

  res.status(200).json({
    message: "Qiymətləndirməniz qeydə alındı",
    rating: average,
    data: {
      averageRating: average,
      ratingCount: stat.count,
      myScore: Number(value.score),
      myComment: payload.comment,
    },
  });
};

module.exports = { listRatings, rateVenue, getRatingStats };