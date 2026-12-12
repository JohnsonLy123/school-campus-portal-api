const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const User = sequelize.define("User", {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, allowNull: false, defaultValue: "student" },
});

const Department = sequelize.define("Department", {
  name: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, allowNull: false, unique: true },
  chair_name: { type: DataTypes.STRING },
  contact_email: { type: DataTypes.STRING },
  building: { type: DataTypes.STRING },
});

const Announcement = sequelize.define("Announcement", {
  title: { type: DataTypes.STRING, allowNull: false },
  body: { type: DataTypes.TEXT, allowNull: false },
  category: { type: DataTypes.STRING, allowNull: false, defaultValue: "news" },
  is_pinned: { type: DataTypes.BOOLEAN, defaultValue: false },
});

const Event = sequelize.define("Event", {
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  location: { type: DataTypes.STRING },
  start_time: { type: DataTypes.DATE, allowNull: false },
  end_time: { type: DataTypes.DATE },
});

User.hasMany(Announcement, { foreignKey: "author_id" });
Announcement.belongsTo(User, { foreignKey: "author_id" });

Department.hasMany(Announcement, { foreignKey: "department_id" });
Announcement.belongsTo(Department, { foreignKey: "department_id" });

User.hasMany(Event, { foreignKey: "created_by" });
Event.belongsTo(User, { foreignKey: "created_by" });

Department.hasMany(Event, { foreignKey: "department_id" });
Event.belongsTo(Department, { foreignKey: "department_id" });

module.exports = { sequelize, User, Department, Announcement, Event };
