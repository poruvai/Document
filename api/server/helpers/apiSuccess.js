function APISuccess(res, message, data, status = 200) {
  message = message || "Success.";
  data = data || {};
  return res.status(status).json({ success: true, status, message, data });
}

export { APISuccess };
