const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email"]
  },
  age: {
    type: Number,
    required: false
  },
  password: {
    type: String,
    required: false,
    select: false
  },
  role: {
    type: String,
    enum: ["USER", "ADMIN"],
    default: "USER",
    set: (value) => (typeof value === "string" ? value.toUpperCase() : value)
  }
}, {
  toJSON: {
    transform(_document, result) {
      delete result.password;
      delete result.__v;
      return result;
    }
  }
});

module.exports = mongoose.model("User", userSchema);