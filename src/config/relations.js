const { Users } = require("../modules/user/user.model");
const { Venues } = require("../modules/venue/venue.model");
const { MenuPackages } = require("../modules/package/package.model");
const { Bookings } = require("../modules/booking/booking.model");
const { Invites } = require("../modules/invite/invite.model");
const { Rsvps } = require("../modules/rsvp/rsvp.model");
const { Seatings } = require("../modules/seating/seating.model");
const { VenueRatings } = require("../modules/venue/rating.model");

// foreignKey sahəsini (NOT NULL) hər iki tərəfdə eyni verməliyik
const fk = (name, allowNull = false) => ({ name, allowNull });

const relations = () => {
  // User -> Booking
  Users.hasMany(Bookings, { foreignKey: fk("userId"), as: "bookings", onDelete: "CASCADE" });
  Bookings.belongsTo(Users, { foreignKey: fk("userId"), as: "user", onDelete: "CASCADE" });

  // Venue -> Booking (rezervasiyası olan məkan silinə bilməz)
  Venues.hasMany(Bookings, { foreignKey: fk("venueId"), as: "bookings", onDelete: "RESTRICT" });
  Bookings.belongsTo(Venues, { foreignKey: fk("venueId"), as: "venue", onDelete: "RESTRICT" });

  // Menyu paketi -> Booking
  MenuPackages.hasMany(Bookings, { foreignKey: fk("packageId"), as: "bookings", onDelete: "RESTRICT" });
  Bookings.belongsTo(MenuPackages, { foreignKey: fk("packageId"), as: "package", onDelete: "RESTRICT" });

  // User -> Invite
  Users.hasMany(Invites, { foreignKey: fk("userId"), as: "invites", onDelete: "CASCADE" });
  Invites.belongsTo(Users, { foreignKey: fk("userId"), as: "user", onDelete: "CASCADE" });

  // Booking -> Invite (rezervasiya silinsə dəvətnamə qalır, bookingId boş olur)
  Bookings.hasMany(Invites, { foreignKey: fk("bookingId", true), as: "invites", onDelete: "SET NULL" });
  Invites.belongsTo(Bookings, { foreignKey: fk("bookingId", true), as: "booking", onDelete: "SET NULL" });

  // Invite -> RSVP (dəvətnamə silinsə cavablar da silinir)
  Invites.hasMany(Rsvps, { foreignKey: fk("inviteId"), as: "rsvps", onDelete: "CASCADE" });
  Rsvps.belongsTo(Invites, { foreignKey: fk("inviteId"), as: "invite", onDelete: "CASCADE" });


  // User -> VenueRating (bir istifadəçi bir məkana bir reytinq verir)
  Users.hasMany(VenueRatings, { foreignKey: fk("userId"), as: "venueRatings", onDelete: "CASCADE" });
  VenueRatings.belongsTo(Users, { foreignKey: fk("userId"), as: "user", onDelete: "CASCADE" });
  Venues.hasMany(VenueRatings, { foreignKey: fk("venueId"), as: "ratings", onDelete: "CASCADE" });
  VenueRatings.belongsTo(Venues, { foreignKey: fk("venueId"), as: "venue", onDelete: "CASCADE" });

  // User -> Seating (oturma planı)
  Users.hasMany(Seatings, { foreignKey: fk("userId"), as: "seatings", onDelete: "CASCADE" });
  Seatings.belongsTo(Users, { foreignKey: fk("userId"), as: "user", onDelete: "CASCADE" });
};

module.exports = { relations };
