













export const sendSuccess = (
res,
message,
data,
statusCode = 200,
meta) =>
{
  const response = { success: true, message };
  if (data !== undefined) response.data = data;
  if (meta) response.meta = meta;
  return res.status(statusCode).json(response);
};

export const sendError = (
res,
message,
statusCode = 500,
errors) =>
{
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors })
  });
};