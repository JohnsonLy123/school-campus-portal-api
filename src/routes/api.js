const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body } = require("express-validator");
const { User, Department, Announcement, Event } = require("../models");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { validateId, handleValidation } = require("../middleware/validate");

const router = express.Router();

// --- AUTH ---
router.post(
  "/auth/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    handleValidation,
  ],
  async (req, res, next) => {
    try {
      const { name, email, password, role } = req.body;
      const password_hash = await bcrypt.hash(password, 10);
      const user = await User.create({
        name,
        email,
        password_hash,
        role: role === "admin" ? "admin" : "student",
      });
      res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/auth/login",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
    handleValidation,
  ],
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ where: { email } });
      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: "2h",
      });
      res.json({ token, role: user.role });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/auth/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "name", "email", "role", "createdAt"],
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// --- DEPARTMENTS ---
router.get("/departments", async (req, res, next) => {
  try {
    res.json(await Department.findAll());
  } catch (err) {
    next(err);
  }
});

router.get("/departments/:id", validateId, async (req, res, next) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) return res.status(404).json({ error: "Department not found" });
    res.json(dept);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/departments",
  requireAuth,
  requireAdmin,
  [
    body("name").trim().notEmpty().withMessage("Department name is required"),
    body("code").trim().notEmpty().withMessage("Department code is required"),
    handleValidation,
  ],
  async (req, res, next) => {
    try {
      const dept = await Department.create(req.body);
      res.status(201).json(dept);
    } catch (err) {
      next(err);
    }
  }
);

router.put("/departments/:id", requireAuth, requireAdmin, validateId, async (req, res, next) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) return res.status(404).json({ error: "Department not found" });
    await dept.update(req.body);
    res.json(dept);
  } catch (err) {
    next(err);
  }
});

router.delete("/departments/:id", requireAuth, requireAdmin, validateId, async (req, res, next) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) return res.status(404).json({ error: "Department not found" });
    await dept.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// --- ANNOUNCEMENTS ---
router.get("/announcements", async (req, res, next) => {
  try {
    const where = {};
    if (req.query.category) where.category = req.query.category;
    res.json(await Announcement.findAll({ where, include: [Department, User] }));
  } catch (err) {
    next(err);
  }
});

router.get("/announcements/:id", validateId, async (req, res, next) => {
  try {
    const item = await Announcement.findByPk(req.params.id, { include: [Department, User] });
    if (!item) return res.status(404).json({ error: "Announcement not found" });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/announcements",
  requireAuth,
  requireAdmin,
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("body").trim().notEmpty().withMessage("Body is required"),
    handleValidation,
  ],
  async (req, res, next) => {
    try {
      const item = await Announcement.create({ ...req.body, author_id: req.user.id });
      res.status(201).json(item);
    } catch (err) {
      next(err);
    }
  }
);

router.put("/announcements/:id", requireAuth, requireAdmin, validateId, async (req, res, next) => {
  try {
    const item = await Announcement.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: "Announcement not found" });
    await item.update(req.body);
    res.json(item);
  } catch (err) {
    next(err);
  }
});

router.delete("/announcements/:id", requireAuth, requireAdmin, validateId, async (req, res, next) => {
  try {
    const item = await Announcement.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: "Announcement not found" });
    await item.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// --- EVENTS ---
router.get("/events", async (req, res, next) => {
  try {
    res.json(await Event.findAll({ include: [Department] }));
  } catch (err) {
    next(err);
  }
});

router.get("/events/:id", validateId, async (req, res, next) => {
  try {
    const ev = await Event.findByPk(req.params.id, { include: [Department] });
    if (!ev) return res.status(404).json({ error: "Event not found" });
    res.json(ev);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/events",
  requireAuth,
  requireAdmin,
  [
    body("title").trim().notEmpty().withMessage("Event title is required"),
    body("start_time").isISO8601().withMessage("Valid start_time ISO date is required"),
    handleValidation,
  ],
  async (req, res, next) => {
    try {
      const ev = await Event.create({ ...req.body, created_by: req.user.id });
      res.status(201).json(ev);
    } catch (err) {
      next(err);
    }
  }
);

router.put("/events/:id", requireAuth, requireAdmin, validateId, async (req, res, next) => {
  try {
    const ev = await Event.findByPk(req.params.id);
    if (!ev) return res.status(404).json({ error: "Event not found" });
    await ev.update(req.body);
    res.json(ev);
  } catch (err) {
    next(err);
  }
});

router.delete("/events/:id", requireAuth, requireAdmin, validateId, async (req, res, next) => {
  try {
    const ev = await Event.findByPk(req.params.id);
    if (!ev) return res.status(404).json({ error: "Event not found" });
    await ev.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
