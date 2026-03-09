const throwForResponse = (z, response) => {
    if (response.status < 400) {
        return;
    }

    const data = response.data || {};
    const message =
        data.message ||
        data.error_description ||
        data.error ||
        `Niche API error (${response.status})`;

    if (response.status === 401) {
        throw new z.errors.RefreshAuthError(message);
    }

    if (response.status === 403) {
        throw new z.errors.Error(message, 'Forbidden', 403);
    }

    if (response.status === 404) {
        throw new z.errors.Error(message, 'NotFound', 404);
    }

    if (response.status === 422) {
        throw new z.errors.Error(message, 'ValidationError', 422);
    }

    if (response.status >= 500) {
        throw new z.errors.Error(message, 'ServerError', response.status);
    }

    throw new z.errors.Error(message, 'APIError', response.status);
};

module.exports = {
    throwForResponse,
};