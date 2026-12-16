const requestServices = require("../service/requestServices");

const createRequest = async (req, res, next) => {
  try {
    const request = await requestServices.createRequest(req.user._id, req.body);
    res.status(201).json({ success: true, request });
  } catch (error) {
    next(error);
  }
};

const getRequests = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === "ADMIN";
    const requests = await requestServices.getAllRequests(
      req.user._id,
      isAdmin
    );
    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

const getRequest = async (req, res, next) => {
  try {
    const request = await requestServices.getRequestById(req.params.id);
    if (!request) {
      const error = new Error("Request not found");
      error.statusCode = 404;
      throw error;
    }

    if (
      req.user.role !== "ADMIN" &&
      request.user._id.toString() !== req.user._id.toString()
    ) {
      const error = new Error("Forbidden: access denied");
      error.statusCode = 403;
      throw error;
    }

    res.status(200).json({ success: true, request });
  } catch (error) {
    next(error);
  }
};

const updateRequest = async (req, res, next) => {
  try {
    const existing = await requestServices.getRequestById(req.params.id);
    if (!existing) {
      const error = new Error("Request not found");
      error.statusCode = 404;
      throw error;
    }

    if (
      req.user.role !== "ADMIN" &&
      existing.user._id.toString() !== req.user._id.toString()
    ) {
      const error = new Error("Forbidden: access denied");
      error.statusCode = 403;
      throw error;
    }

    const allowedUpdates = {};
    ["title", "description", "status"].forEach((field) => {
      if (req.body[field] !== undefined) allowedUpdates[field] = req.body[field];
    });

    const request = await requestServices.updateRequest(
      req.params.id,
      allowedUpdates
    );
    res.status(200).json({ success: true, request });
  } catch (error) {
    next(error);
  }
};

const deleteRequest = async (req, res, next) => {
  try {
    const existing = await requestServices.getRequestById(req.params.id);
    if (!existing) {
      const error = new Error("Request not found");
      error.statusCode = 404;
      throw error;
    }

    if (
      req.user.role !== "ADMIN" &&
      existing.user._id.toString() !== req.user._id.toString()
    ) {
      const error = new Error("Forbidden: access denied");
      error.statusCode = 403;
      throw error;
    }

    await requestServices.deleteRequest(req.params.id);
    res.status(200).json({ success: true, message: "Request deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getRequests,
  getRequest,
  updateRequest,
  deleteRequest,
};
