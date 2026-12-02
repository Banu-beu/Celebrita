const slugify = require("slugify");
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
  res.status(200).json({ data: venues.map(toClientVenue) });
};

const getVenue = async (req, res) => {
  const venue = await Venues.findOne({ where: { id: req.params.id, isActive: true } });
  if (!venue) return res.status(404).json({ message: "Məkan tapılmadı" });
  res.status(200).json({ data: toClientVenue(venue) });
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

module.exports = { listVenues, getVenue, createVenue, updateVenue, deleteVenue, uploadVenueImages };
