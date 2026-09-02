const jwtSecretKey = process.env.JWT_SECRET;

if (!jwtSecretKey || jwtSecretKey.length < 32) {
  throw new Error("JWT_SECRET must be set to a random value of at least 32 characters.");
}

module.exports = {
  jwtSecretKey,
  jwtOptions: {
    algorithm: "HS256",
    expiresIn: process.env.JWT_EXPIRES_IN || "8h",
    issuer: process.env.JWT_ISSUER || "job-portal-api",
    audience: process.env.JWT_AUDIENCE || "job-portal-client",
  },
};
