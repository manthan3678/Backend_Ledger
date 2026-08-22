const mongoose = require("mongoose");

function connectDB() {
  mongoose
    .connect(process.env.MONGO_URL)
    .then(() => {
      console.log("Server Connected To DB");
    })
    .catch((error) => {
      console.log("Not Connected To DB", error.message);
      process.exit(1);
    });
}

module.exports = connectDB;
