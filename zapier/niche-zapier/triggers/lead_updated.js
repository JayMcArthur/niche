const { apiRequest } = require('../utils/api');

const subscribeHook = async (z, bundle) => {
    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/webhooks`,
        method: 'POST',
        body: {
            event: 'lead.updated',
            targetUrl: bundle.targetUrl,
            businessId: bundle.inputData.businessId,
        },
    });

    return {
        id: data.id || data.webhookId,
        event: data.event || 'lead.updated',
        businessId: data.businessId || bundle.inputData.businessId,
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
            id: payload.id || data.eventId || data.leadId || data.id,
            leadId: data.leadId || data.id,
            businessId: data.businessId || bundle.inputData.businessId,
            name: data.name,
            phone: data.phone,
            email: data.email,
            source: data.source,
            info: data.info,
            done: data.done,
            eligibleForConversion: data.eligibleForConversion,
            updatedAt: data.updatedAt || payload.createdAt || data.createdAt,
            createdAt: payload.createdAt || data.createdAt,
        },
    ];
};

const performList = async () => {
    return [
        {
            id: 'evt_456',
            leadId: 'lead_123',
            businessId: 'biz_123',
            name: 'Jane Doe',
            phone: '+12085551234',
            email: 'jane@example.com',
            source: 'Website',
            info: 'Requested pricing',
            done: false,
            eligibleForConversion: true,
            updatedAt: '2026-03-09T18:05:00Z',
            createdAt: '2026-03-09T18:05:00Z',
        },
    ];
};

module.exports = {
    key: 'lead_updated',
    noun: 'Lead',
    display: {
        label: 'Lead Updated',
        description: 'Triggers when a lead is updated.',
    },
    operation: {
        type: 'hook',
        inputFields: [
            {
                key: 'businessId',
                required: true,
                dynamic: 'list_businesses.id.name',
                label: 'Business',
            },
        ],
        performSubscribe: subscribeHook,
        performUnsubscribe: unsubscribeHook,
        perform,
        performList,
        sample: {
            id: 'evt_456',
            leadId: 'lead_123',
            businessId: 'biz_123',
            name: 'Jane Doe',
            phone: '+12085551234',
            email: 'jane@example.com',
            source: 'Website',
            info: 'Requested pricing',
            done: false,
            eligibleForConversion: true,
            updatedAt: '2026-03-09T18:05:00Z',
            createdAt: '2026-03-09T18:05:00Z',
        },
        outputFields: [
            { key: 'id', label: 'Event ID' },
            { key: 'leadId', label: 'Lead ID' },
            { key: 'businessId', label: 'Business ID' },
            { key: 'name', label: 'Name' },
            { key: 'phone', label: 'Phone' },
            { key: 'email', label: 'Email' },
            { key: 'source', label: 'Source' },
            { key: 'info', label: 'Info' },
            { key: 'done', label: 'Done' },
            { key: 'eligibleForConversion', label: 'Eligible For Conversion' },
            { key: 'updatedAt', label: 'Updated At' },
            { key: 'createdAt', label: 'Created At' },
        ],
    },
};