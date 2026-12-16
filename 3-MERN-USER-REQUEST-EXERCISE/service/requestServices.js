const Request = require("../model/requestSchema");

const userFields = "name email role";

const createRequest = (userId, requestData) =>
  Request.create({
    title: requestData.title,
    description: requestData.description,
    status: requestData.status,
    user: userId,
  }).then((request) => request.populate("user", userFields));

const getRequestById = (id) =>
  Request.findById(id).populate("user", userFields);

const getAllRequests = (userId, isAdmin) => {
  const filter = isAdmin ? {} : { user: userId };
  return Request.find(filter)
    .populate("user", userFields)
    .sort({ createdAt: -1 });
};

const updateRequest = async (id, updates) => {
  const request = await Request.findById(id);
  if (!request) {
    const error = new Error("Request not found");
    error.statusCode = 404;
    throw error;
  }

  ["title", "description", "status"].forEach((field) => {
    if (updates[field] !== undefined) request[field] = updates[field];
  });

  await request.save();
  return request.populate("user", userFields);
};

const deleteRequest = async (id) => {
  const request = await Request.findByIdAndDelete(id);
  if (!request) {
    const error = new Error("Request not found");
    error.statusCode = 404;
    throw error;
  }
  return request;
};

module.exports = {
  createRequest,
  getRequestById,
  getAllRequests,
  updateRequest,
  deleteRequest,
};
