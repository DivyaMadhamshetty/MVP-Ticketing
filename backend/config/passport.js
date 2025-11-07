const GoogleStrategy = require('passport-google-oauth20').Strategy;

module.exports = function(passport) {
  const clientID = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackURL = process.env.GOOGLE_CALLBACK || 'http://localhost:4000/auth/google/callback';

  passport.serializeUser((user, done) => {
    done(null, user);
  });

  passport.deserializeUser((obj, done) => {
    done(null, obj);
  });

  passport.use(new GoogleStrategy({
    clientID,
    clientSecret,
    callbackURL
  }, function(accessToken, refreshToken, profile, done) {
    // Simplified: use profile info as user object
    const user = {
      id: profile.id,
      name: profile.displayName,
      email: (profile.emails && profile.emails[0] && profile.emails[0].value) || '',
      provider: 'google'
    };
    return done(null, user);
  }));
};