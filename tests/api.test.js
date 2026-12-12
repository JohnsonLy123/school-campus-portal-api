const request = require("supertest");
const app = require("../src/app");
const { sequelize, User, Announcement } = require("../src/models");

const adminEmail = "admin_test@campus.edu";
const studentEmail = "student_test@campus.edu";
let adminToken = "";
let studentToken = "";
let createdId = null;

beforeAll(async () => {
  await sequelize.sync({ alter: true });
  await Announcement.destroy({ where: {} });
  await User.destroy({ where: { email: [adminEmail, studentEmail] } });

  await request(app).post("/api/auth/register").send({
    name: "Admin User",
    email: adminEmail,
    password: "Password123!",
    role: "admin",
  });

  await request(app).post("/api/auth/register").send({
    name: "Student User",
    email: studentEmail,
    password: "Password123!",
    role: "student",
  });

  const adminLogin = await request(app).post("/api/auth/login").send({
    email: adminEmail,
    password: "Password123!",
  });
  adminToken = adminLogin.body.token;

  const studentLogin = await request(app).post("/api/auth/login").send({
    email: studentEmail,
    password: "Password123!",
  });
  studentToken = studentLogin.body.token;
});

afterAll(async () => {
  await Announcement.destroy({ where: {} });
  await User.destroy({ where: { email: [adminEmail, studentEmail] } });
  await sequelize.close();
});

describe("Campus Portal API", () => {
  test("GET /api/announcements returns 200", async () => {
    const res = await request(app).get("/api/announcements");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("Authenticated student can view their own profile via GET /api/auth/me", async () => {
    const unauthRes = await request(app).get("/api/auth/me");
    expect(unauthRes.statusCode).toBe(401);

    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(meRes.statusCode).toBe(200);
    expect(meRes.body.email).toBe(studentEmail);
    expect(meRes.body.role).toBe("student");
    expect(meRes.body.password_hash).toBeUndefined();
  });

  test("POST /api/announcements blocks missing token (401) and student role (403)", async () => {
    const payload = { title: "Finals Schedule", body: "Finals start next week." };

    const noToken = await request(app).post("/api/announcements").send(payload);
    expect(noToken.statusCode).toBe(401);

    const studentRes = await request(app)
      .post("/api/announcements")
      .set("Authorization", `Bearer ${studentToken}`)
      .send(payload);
    expect(studentRes.statusCode).toBe(403);
  });

  test("Admin can create, read, and delete an announcement", async () => {
    const createRes = await request(app)
      .post("/api/announcements")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Campus Maintenance", body: "Scheduled network window Sunday." });

    expect(createRes.statusCode).toBe(201);
    createdId = createRes.body.id;

    const getRes = await request(app).get(`/api/announcements/${createdId}`);
    expect(getRes.statusCode).toBe(200);
    expect(getRes.body.title).toBe("Campus Maintenance");

    const delRes = await request(app)
      .delete(`/api/announcements/${createdId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delRes.statusCode).toBe(204);
  });
});
