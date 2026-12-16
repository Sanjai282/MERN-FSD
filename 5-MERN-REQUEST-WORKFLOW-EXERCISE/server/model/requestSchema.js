const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    loanType: { type: String, required: [true, "Loan type is required"], enum: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"] },
    amount: { type: Number, required: [true, "Amount is required"], min: [10000, "Amount must be at least 10000"], max: [10000000, "Amount must not exceed 10000000"] },
    tenureMonths: { type: Number, required: [true, "Tenure is required"], min: [6, "Tenure must be from 6 to 360 months"], max: [360, "Tenure must be from 6 to 360 months"], validate: { validator: Number.isInteger, message: "Tenure must be a whole number" } },
    purpose: { type: String, required: [true, "Purpose is required"], trim: true, minlength: [10, "Purpose must be 10 to 200 characters"], maxlength: [200, "Purpose must be 10 to 200 characters"] },
    status: { type: String, enum: ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"], default: "DRAFT" },
    submittedAt: Date,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    remarks: { type: String, trim: true, maxlength: [300, "Remarks must not exceed 300 characters"] },
    reviewedAt: Date,
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.models.Request || mongoose.model("Request", requestSchema);
