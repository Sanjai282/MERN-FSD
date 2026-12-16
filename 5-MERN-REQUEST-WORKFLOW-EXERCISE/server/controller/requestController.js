const Request = require("../model/requestSchema");
const { baseFind, createDraft, populateRequest, findVisibleRequest } = require("../service/requestServices");

const fail = (status, message) => {
  const error = new Error(message);
  error.status = status;
  throw error;
};

const create = async (req, res, next) => {
  try {
    const request = await createDraft(req.user._id, req.body);
    res.status(201).json({ success: true, message: "Draft created successfully", data: request });
  } catch (error) { next(error); }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await populateRequest(Request.find({ user: req.user._id, ...baseFind }).sort({ createdAt: -1 }));
    res.status(200).json({ success: true, message: "Requests fetched successfully", count: requests.length, data: requests });
  } catch (error) { next(error); }
};

const getAllRequests = async (req, res, next) => {
  try {
    const requests = await populateRequest(Request.find({ status: { $ne: "DRAFT" }, ...baseFind }).sort({ createdAt: -1 }));
    res.status(200).json({ success: true, message: "Requests fetched successfully", count: requests.length, data: requests });
  } catch (error) { next(error); }
};

const getOne = async (req, res, next) => {
  try {
    const request = await findVisibleRequest(req.params.id, req.user);
    if (req.user.role === "USER" && request.user._id.toString() !== req.user._id.toString()) {
      fail(403, "Access denied: you can only access your own requests");
    }
    res.status(200).json({ success: true, message: "Request fetched successfully", data: request });
  } catch (error) { next(error); }
};

const edit = async (req, res, next) => {
  try {
    const request = await findVisibleRequest(req.params.id, req.user);
    if (request.user._id.toString() !== req.user._id.toString()) {
      fail(403, "Access denied: only the owner can edit, submit, cancel or discard this request");
    }
    if (request.status !== "DRAFT") fail(409, "Only DRAFT requests can be edited");
    if (!req.body || Object.keys(req.body).length === 0) fail(400, "No fields provided to update");
    const allowed = ["loanType", "amount", "tenureMonths", "purpose"];
    if (Object.keys(req.body).some((key) => !allowed.includes(key))) {
      fail(400, "Only loanType, amount, tenureMonths and purpose can be edited");
    }
    Object.assign(request, req.body);
    await request.save();
    res.status(200).json({ success: true, message: "Draft updated successfully", data: request });
  } catch (error) { next(error); }
};

const submit = async (req, res, next) => {
  try {
    const request = await findVisibleRequest(req.params.id, req.user);
    if (request.user._id.toString() !== req.user._id.toString()) {
      fail(403, "Access denied: only the owner can edit, submit, cancel or discard this request");
    }
    if (request.status !== "DRAFT") fail(409, "Only DRAFT requests can be submitted");
    request.status = "PENDING";
    request.submittedAt = new Date();
    await request.save();
    res.status(200).json({ success: true, message: "Request submitted successfully", data: request });
  } catch (error) { next(error); }
};

const discard = async (req, res, next) => {
  try {
    const request = await findVisibleRequest(req.params.id, req.user);
    if (request.user._id.toString() !== req.user._id.toString()) {
      fail(403, "Access denied: only the owner can edit, submit, cancel or discard this request");
    }
    if (request.status !== "DRAFT") fail(409, "Only DRAFT requests can be discarded");
    request.isDeleted = true;
    request.deletedAt = new Date();
    await request.save();
    res.status(200).json({ success: true, message: "Draft discarded successfully", data: request });
  } catch (error) { next(error); }
};

const cancel = async (req, res, next) => {
  try {
    const request = await findVisibleRequest(req.params.id, req.user);
    if (request.user._id.toString() !== req.user._id.toString()) {
      fail(403, "Access denied: only the owner can edit, submit, cancel or discard this request");
    }
    if (request.status !== "PENDING") fail(409, "Only PENDING requests can be cancelled");
    request.status = "CANCELLED";
    await request.save();
    res.status(200).json({ success: true, message: "Request cancelled successfully", data: request });
  } catch (error) { next(error); }
};

const decide = async (req, res, next) => {
  try {
    const { status, remarks } = req.body;
    if (status !== "APPROVED" && status !== "REJECTED") {
      fail(400, "Status must be APPROVED or REJECTED");
    }
    if (status === "REJECTED" && (!remarks || !remarks.trim())) {
      fail(400, "Remarks are required when rejecting a request");
    }
    if (remarks !== undefined && remarks.length > 300) {
      fail(400, "Remarks must not exceed 300 characters");
    }
    const request = await findVisibleRequest(req.params.id, req.user);
    if (request.status !== "PENDING") fail(409, "Only PENDING requests can be approved or rejected");
    request.status = status;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    if (remarks !== undefined) request.remarks = remarks.trim();
    await request.save();
    const populated = await populateRequest(Request.findById(request._id));
    const message = status === "APPROVED" ? "Request approved successfully" : "Request rejected successfully";
    res.status(200).json({ success: true, message, data: populated });
  } catch (error) { next(error); }
};

module.exports = { create, getMyRequests, getAllRequests, getOne, edit, submit, discard, cancel, decide };
