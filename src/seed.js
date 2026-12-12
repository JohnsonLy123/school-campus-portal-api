const { sequelize, Department, Announcement, Event } = require("./models");

async function seed() {
  await sequelize.sync({ alter: true });

  const [csDept] = await Department.findOrCreate({
    where: { code: "CS" },
    defaults: {
      name: "Computer Science",
      chair_name: "Dr. Alan Turing",
      contact_email: "cs@campus.edu",
      building: "Science Hall 204",
    },
  });

  const [libDept] = await Department.findOrCreate({
    where: { code: "LIB" },
    defaults: {
      name: "Campus Library",
      chair_name: "Sarah Jenkins",
      contact_email: "library@campus.edu",
      building: "Main Library 101",
    },
  });

  await Announcement.findOrCreate({
    where: { title: "Spring Registration Open" },
    defaults: {
      body: "Course registration for the upcoming semester opens Monday at 8:00 AM.",
      category: "academics",
      is_pinned: true,
      department_id: csDept.id,
    },
  });

  await Event.findOrCreate({
    where: { title: "Finals Study Night" },
    defaults: {
      description: "Extended library hours with tutoring and coffee.",
      location: "Main Library Reading Room",
      start_time: new Date("2026-12-15T18:00:00.000Z"),
      end_time: new Date("2026-12-15T23:00:00.000Z"),
      department_id: libDept.id,
    },
  });

  console.log("Database seeded successfully.");
  await sequelize.close();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
