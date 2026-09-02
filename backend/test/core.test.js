const test = require("node:test");
const assert = require("node:assert/strict");

process.env.JWT_SECRET = "test-secret-that-is-longer-than-thirty-two-characters";
process.env.JWT_ISSUER = "job-portal-api";
process.env.JWT_AUDIENCE = "job-portal-client";

test("skill matching normalizes casing and comma-separated values", () => {
  const matchScore = require("../lib/matchScore");
  assert.equal(matchScore(["React, Node.js"], ["node.js", "React", "CSS"]), 67);
  assert.equal(matchScore([], []), 0);
});

test("issued tokens require the configured issuer and audience", () => {
  const jwt = require("jsonwebtoken");
  const keys = require("../lib/authKeys");
  const token = jwt.sign({ _id: "507f1f77bcf86cd799439011", type: "applicant" }, keys.jwtSecretKey, keys.jwtOptions);
  const verified = jwt.verify(token, keys.jwtSecretKey, {
    algorithms: ["HS256"],
    issuer: keys.jwtOptions.issuer,
    audience: keys.jwtOptions.audience,
  });
  assert.equal(verified.type, "applicant");
});
