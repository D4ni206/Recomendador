const { DataTypes } = require("sequelize");
const db = require("../db");

const User = db.define("User", {
  user: DataTypes.STRING,
  password: DataTypes.STRING
});

module.exports = User;