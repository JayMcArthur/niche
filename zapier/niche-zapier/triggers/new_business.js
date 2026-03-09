const { apiRequest } = require('../utils/api');

const subscribeHook = async (z, bundle) => {
    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/webhooks`,
        method: 'POST',
        body: {
            event: 'business.created',
            targetUrl: bundle.targetUrl,
        },
    });

    return {
        id: data.id || data.webhookId,
        event: data.event || 'business.created',
    };
};

const unsubscribeHook = async (z, bundle) => {
    await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/webhooks/${bundle.subscribeData.id}`,
        method: 'DELETE',
    });

    return {};
};

const perform = async (z, bundle) => {
    const payload = bundle.cleanedRequest || bundle.inputData || {};
    const data = payload.data || payload;

    return [
        {
            id: payload.id || data.eventId || data.id || data.businessId,
            businessId: data.businessId || data.id,
            name: data.name || data.businessName,
            email: data.email,
            phone: data.phone,
            website: data.website,
            status: data.status,
            createdAt: payload.createdAt || data.createdAt,
        },
    ];
};

const performList = async (z, bundle) => {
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

    return items.slice(0, 3).map((b) => ({
        id: b.id || b.businessId,
        businessId: b.businessId || b.id,
        name: b.name || b.businessName,
        email: b.email,
        phone: b.phone,
        website: b.website,
        status: b.status,
        createdAt: b.createdAt,
    }));
};

module.exports = {
    key: 'new_business',
    noun: 'Business',
    display: {
        label: 'New Business',
        description: 'Triggers when a new business is created.',
    },
    operation: {
        type: 'hook',
        inputFields: [],
        performSubscribe: subscribeHook,
        performUnsubscribe: unsubscribeHook,
        perform,
        performList,
        sample: {
            id: 'evt_789',
            businessId: 'biz_123',
            name: 'Demo Business',
            email: 'owner@example.com',
            phone: '+12085550123',
            website: 'https://example.com',
            status: 'active',
            createdAt: '2026-03-09T18:00:00Z',
        },
        outputFields: [
            { key: 'id', label: 'Event ID' },
            { key: 'businessId', label: 'Business ID' },
            { key: 'name', label: 'Business Name' },
            { key: 'email', label: 'Email' },
            { key: 'phone', label: 'Phone' },
            { key: 'website', label: 'Website' },
            { key: 'status', label: 'Status' },
            { key: 'createdAt', label: 'Created At' },
        ],
    },
};