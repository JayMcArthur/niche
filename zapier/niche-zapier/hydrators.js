const { apiRequest } = require('./utils/api');

module.exports = {
    getLead: async (z, bundle) => {
        const { businessId, leadId } = bundle.inputData;

        return apiRequest(z, bundle, {
            url: `${process.env.API_BASE_URL}/businesses/${businessId}/leads/${leadId}`,
            method: 'GET',
        });
    },

    getCall: async (z, bundle) => {
        const { businessId, callId } = bundle.inputData;

        return apiRequest(z, bundle, {
            url: `${process.env.API_BASE_URL}/businesses/${businessId}/calls/${callId}`,
            method: 'GET',
        });
    },

    getMessage: async (z, bundle) => {
        const { businessId, messageId } = bundle.inputData;

        return apiRequest(z, bundle, {
            url: `${process.env.API_BASE_URL}/businesses/${businessId}/messages/${messageId}`,
            method: 'GET',
        });
    },
};