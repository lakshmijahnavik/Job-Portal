const express = require("express");
const rateLimit = require("express-rate-limit");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const authKeys = require("../lib/authKeys");

const User = require("../db/User");
const JobApplicant = require("../db/JobApplicant");
const Recruiter = require("../db/Recruiter");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      message: "Too many login attempts, please try again later.",
    });
  },
});

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

const createToken = (user) =>
  jwt.sign({ _id: user._id, type: user.type }, authKeys.jwtSecretKey, authKeys.jwtOptions);

router.post("/signup", signupLimiter, async (req, res) => {
  const data = req.body;
  if (!data || !["recruiter", "applicant"].includes(data.type) || typeof data.password !== "string" || data.password.length < 12 || typeof data.name !== "string" || !data.name.trim()) {
    return res.status(400).json({ message: "Provide a name, a role, and a password of at least 12 characters" });
  }
  let user = new User({
    email: data.email,
    password: data.password,
    type: data.type,
  });

  try {
    await user.save();
      const userDetails =
        user.type == "recruiter"
          ? new Recruiter({
              userId: user._id,
              name: data.name,
              contactNumber: data.contactNumber,
              bio: data.bio,
            })
          : new JobApplicant({
              userId: user._id,
              name: data.name,
              education: data.education,
              skills: data.skills,
              rating: data.rating,
              resume: data.resume,
              profile: data.profile,
            });

    try {
      await userDetails.save();
    } catch (error) {
      await User.deleteOne({ _id: user._id });
      throw error;
    }
    return res.status(201).json({ token: createToken(user), type: user.type });
  } catch (error) {
    if (error && error.code === 11000) return res.status(409).json({ message: "An account with this email already exists" });
    return res.status(400).json({ message: error.message || "Unable to create account" });
  }
});

router.post("/login", loginLimiter, (req, res, next) => {
  passport.authenticate(
    "local",
    { session: false },
    function (err, user, info) {
      if (err) {
        return next(err);
      }
      if (!user) {
        res.status(401).json(info);
        return;
      }
      // Token
      const token = createToken(user);
      res.json({
        token: token,
        type: user.type,
      });
    }
  )(req, res, next);
});

module.exports = router;
