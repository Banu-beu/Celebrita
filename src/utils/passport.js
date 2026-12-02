const passport = require("passport");
const { Strategy: GoogleStrategy } = require("passport-google-oauth20");
const { Users } = require("../modules/user/user.model");
const { isAdminEmail } = require("./adminEmails");

const googleEnabled = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CALLBACK_URL
);

if (googleEnabled) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase();
          if (!email) return done(new Error("Google-dan email alınmadı"));

          const [user] = await Users.findOrCreate({
            where: { email },
            defaults: {
              fullname: profile.displayName || email.split("@")[0],
              role: isAdminEmail(email) ? "admin" : "user",
              registerMethod: "googleAuth",
              emailVerified: true,
              image: profile.photos?.[0]?.value || null,
            },
          });

          const changes = { emailVerified: true };
          if (isAdminEmail(email) && user.role !== "admin") changes.role = "admin";
          await user.update(changes);

          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );
}

module.exports = { passport, googleEnabled };
