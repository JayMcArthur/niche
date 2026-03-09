const getAccessToken = async (z, bundle) => {
    const response = await z.request({
        url: `${process.env.API_BASE_URL}/oauth/token`,
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: {
            grant_type: 'client_credentials',
            client_id: bundle.authData.client_id,
            client_secret: bundle.authData.client_secret,
            scope: bundle.authData.scope || '',
        },
    });

    const data = response.data || {};

    if (!data.access_token) {
        throw new z.errors.Error(
            data.message || 'Could not retrieve access token from Niche.',
            'AuthError',
            response.status
        );
    }

    return {
        access_token: data.access_token,
        token_type: data.token_type || 'Bearer',
        expires_in: data.expires_in,
    };
};

module.exports = {
    type: 'custom',

    fields: [
        {
            key: 'client_id',
            label: 'Client ID',
            type: 'string',
            required: true,
            helpText: 'Your Niche Partner API client ID.',
        },
        {
            key: 'client_secret',
            label: 'Client Secret',
            type: 'password',
            required: true,
            helpText: 'Your Niche Partner API client secret.',
        },
        {
            key: 'scope',
            label: 'Scope',
            type: 'string',
            required: false,
            helpText: 'Optional scope string if Niche requires one.',
        },
    ],

    connectionLabel: '{{client_id}}',

    test: async (z, bundle) => {
        const tokenData = await getAccessToken(z, bundle);

        const response = await z.request({
            url: `${process.env.API_BASE_URL}/businesses`,
            method: 'GET',
            headers: {
                Authorization: `${tokenData.token_type} ${tokenData.access_token}`,
                Accept: 'application/json',
            },
        });

        return response.data;
    },

    befores: [
        async (request, z, bundle) => {
            if (!bundle.authData.client_id || !bundle.authData.client_secret) {
                return request;
            }

            const tokenData = await getAccessToken(z, bundle);

            request.headers = request.headers || {};
            request.headers.Authorization = `${tokenData.token_type} ${tokenData.access_token}`;
            request.headers.Accept = 'application/json';

            return request;
        },
    ],
};