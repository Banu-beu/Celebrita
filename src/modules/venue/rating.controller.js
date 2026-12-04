const { Venues } = require("./venue.model");
const { VenueRatings, validateRating } = require("./rating.model");
const { Users } = require("../user/user.model");

// GET /api/venues/:id/ratings
const listRatings = async (req, res) => {
  const venue = await Venues.findOne({ where: { id: req.params.id, isActive: true } });
  if (!venue) return res.status(404).json({ message: "Məkan tapılmadı" });

  const ratings = await VenueRatings.findAll({
    where: { venueId: venue.id },
    include: [{ model: Users, as: "user", attributes: ["fullname"] }],
    order: [["createdAt", "DESC"]],
  });

  res.status(200).json({
    average: Number(venue.rating).toFixed(1),
    count: ratings.length,
    data: ratings.map((r) => ({
      id: r.id,
      score: r.score,
      comment: r.comment || "",
      user: r.user?.fullname || "İstifadəçi",
      createdAt: r.createdAt,
    })),
  });
};

// POST /api/venues/:id/ratings (login tələb olunur; hər istifadəçi bir aktiv reytinq)
const rateVenue = async (req, res) => {
  const { error, value } = validateRating(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const venue = await Venues.findOne({ where: { id: req.params.id, isActive: true } });
  if (!venue) return res.status(404).json({ message: "Məkan tapılmadı" });

  await VenueRatings.upsert({
    venueId: venue.id,
    userId: req.user.id,
    score: value.score,
    comment: value.comment || "",
  });

  const aggregate = await VenueRatings.findOne({
    where: { venueId: venue.id },
    attributes: [[VenueRatings.sequelize.fn("AVG", VenueRatings.sequelize.col("score")), "average"]],
    raw: true,
  });
  const average = Number(Number(aggregate.average || 0).toFixed(1));
  await venue.update({ rating: average });

  res.status(200).json({
    message: "Qiymətləndirməniz qeydə alındı",
    rating: average.toFixed(1),
  });
};

module.exports = { listRatings, rateVenue };
