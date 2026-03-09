const { apiRequest } = require('../utils/api');

const perform = async (z, bundle) => {
    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/businesses/${bundle.inputData.businessId}/leads/${bundle.inputData.leadId}`,
        method: 'GET',
    });

    return [
        {
            leadId: data.leadId || data.id || bundle.inputData.leadId,
            businessId: data.businessId || bundle.inputData.businessId,
            name: data.name,
            phone: data.phone,
            email: data.email,
            source: data.source,
            info: data.info,
            done: data.done,
            eligibleForConversion: data.eligibleForConversion,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
        },
    ];
};

module.exports = {
    key: 'get_lead_details',
    noun: 'Lead',
    display: {
        label: 'Get Lead Details',
        description: 'Gets details for a specific lead.',
    },
    operation: {
        inputFields: [
            {
                key: 'businessId',
                required: true,
                dynamic: 'list_businesses.id.name',
                label: 'Business',
            },
            {
                key: 'leadId',
                required: true,
                label: 'Lead ID',
            },
        ],
        perform,
        sample: {
            leadId: 'lead_123',
            businessId: 'biz_123',
            name: 'Jane Doe',
            phone: '+12085551234',
            email: 'jane@example.com',
            source: 'Website',
            info: 'Requested pricing',
            done: false,
            eligibleForConversion: true,
            createdAt: '2026-03-09T18:00:00Z',
            updatedAt: '2026-03-09T18:05:00Z',
        },
        outputFields: [
            { key: 'leadId', label: 'Lead ID' },
            { key: 'businessId', label: 'Business ID' },
            { key: 'name', label: 'Name' },
            { key: 'phone', label: 'Phone' },
            { key: 'email', label: 'Email' },
            { key: 'source', label: 'Source' },
            { key: 'info', label: 'Info' },
            { key: 'done', label: 'Done' },
            { key: 'eligibleForConversion', label: 'Eligible For Conversion' },
            { key: 'createdAt', label: 'Created At' },
            { key: 'updatedAt', label: 'Updated At' },
        ],
    },
};