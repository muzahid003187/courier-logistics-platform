export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. The server may be waking up—please retry.';
  }
  if (!error.response) {
    return 'Unable to reach the server. Please check your connection.';
  }
  const { detail } = error.response.data || {};
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0];
    const field = Array.isArray(first.loc) ? first.loc[first.loc.length - 1] : '';
    const msg = first.msg || fallback;
    return field ? `${field}: ${msg}` : msg;
  }
  return error.response.data?.message || fallback;
}

export function getApiFieldErrors(error) {
  const fieldErrors = {};
  const detail = error?.response?.data?.detail;
  if (Array.isArray(detail)) {
    detail.forEach((err) => {
      if (Array.isArray(err.loc) && err.loc.length > 0) {
        const key = err.loc[err.loc.length - 1];
        if (key && key !== 'body') {
          fieldErrors[key] = err.msg.replace(/^Value error,\s*/i, '');
        }
      }
    });
  }
  return fieldErrors;
}
