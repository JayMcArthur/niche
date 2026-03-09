const { apiRequest } = require('../utils/api');

const perform = async (z, bundle) => {
    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/businesses`,
        method: 'GET',
    });

    const items = Array.isArray(data)
        ? data
        : Array.isArray(data.items)
            ? data.items
            : Array.isArray(data.data)
                ? data.data
                : [];

    return items.map((b) => ({
        id: b.id || b.businessId || b._id,
        name: b.name || b.businessName || b.title || `Business ${b.id || b.businessId || ''}`.trim(),
    }));
};

module.exports = {
    key: 'list_businesses',
    noun: 'Business',
    display: {
        label: 'List Businesses',
        description: 'Lists businesses available to the connected Niche partner account.',
        hidden: true,
    },
    operation: {
        perform,
        sample: {
            id: 'biz_123',
            name: 'Demo Business',
        },
        outputFields: [
            { key: 'id', label: 'Business ID' },
            { key: 'name', label: 'Business Name' },
        ],
    },
};