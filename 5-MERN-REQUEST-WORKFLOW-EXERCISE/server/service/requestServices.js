const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

const baseFind = { isDeleted: { $ne: true } };

const createDraft = (userId, body) => {
  return Request.create({
    user: userId,
    loanType: body.loanType,
    amount: body.amount,
    tenureMonths: body.tenureMonths,
    purpose: body.purpose,
    status: "DRAFT",
  });
};

const populateRequest = (query) =>
  query.populate("user", "name email role").populate("reviewedBy", "name email");

const findVisibleRequest = async (id, user) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid request id");
    error.status = 400;
    throw error;
  }
  const request = await populateRequest(Request.findOne({ _id: id, ...baseFind }));
  if (!request) {
    const error = new Error("Request not found");
    error.status = 404;
    throw error;
  }
  if (request.status === "DRAFT" && user.role === "ADMIN") {
    const error = new Error("Request not found");
    error.status = 404;
    throw error;
  }
  return request;
};

module.exports = { baseFind, createDraft, populateRequest, findVisibleRequest };
