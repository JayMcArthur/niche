const { apiRequest } = require('../utils/api');

const perform = async (z, bundle) => {
    const params = new URLSearchParams();

    if (bundle.inputData.phone) params.append('phone', bundle.inputData.phone);
    if (bundle.inputData.email) params.append('email', bundle.inputData.email);
    if (bundle.inputData.name) params.append('name', bundle.inputData.name);

    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/v1/businesses/${bundle.inputData.businessId}/leads?${params.toString()}`,
        method: 'GET',
    });

    return data.items || [];
};

module.exports = {
    key: 'find_lead',
    noun: 'Lead',
    display: {
        label: 'Find Lead',
        description: 'Find a lead by phone, email, or name.',
    },
    operation: {
        inputFields: [
            {
                key: 'businessId',
                required: true,
                dynamic: 'list_businesses.id.name',
                label: 'Business',
            },
            { key: 'phone', required: false },
            { key: 'email', required: false },
            { key: 'name', required: false },
        ],
        perform,
        sample: {
            leadId: 'lead_123',
            businessId: 'biz_123',
            name: 'Jane Doe',
            phone: '+12085551234',
            email: 'jane@example.com',
        },
    },
};