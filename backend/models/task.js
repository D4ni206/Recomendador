const { DataTypes } = require("sequelize");
const db = require("../db");

const Task = db.define("Task", {
  title: DataTypes.STRING,
  status: {
    type: DataTypes.STRING,
    defaultValue: "pendiente"
  }
});

module.exports = Task;