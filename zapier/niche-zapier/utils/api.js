const { throwForResponse } = require('./errors');

const apiRequest = async (z, bundle, options) => {
    const response = await z.request({
        ...options,
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...(options.headers || {}),
        },
    });

    throwForResponse(z, response);

    return response.data;
};

module.exports = { apiRequest };