const { apiRequest } = require('../utils/api');

const subscribeHook = async (z, bundle) => {
    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/v1/webhooks`,
        method: 'POST',
        body: {
            event: 'lead.created',
            targetUrl: bundle.targetUrl,
            businessId: bundle.inputData.businessId,
        },
    });

    return {
        id: data.id,
        event: data.event,
        businessId: data.businessId,
    };
};

const unsubscribeHook = async (z, bundle) => {
    await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/v1/webhooks/${bundle.subscribeData.id}`,
        method: 'DELETE',
    });

    return {};
};

const perform = async (z, bundle) => {
    const payload = bundle.cleanedRequest || bundle.inputData;
    return [payload];
};

const performList = async (z, bundle) => {
    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/v1/businesses/${bundle.inputData.businessId}/leads`,
        method: 'GET',
    });

    return (data.items || []).slice(0, 3).map((lead) => ({
        id: lead.leadId || lead.id,
        leadId: lead.leadId || lead.id,
        businessId: lead.businessId,
        name: lead.name,
        phone: lead.phone,
        source: lead.source,
        info: lead.info,
    }));
};

module.exports = {
    key: 'new_lead',
    noun: 'Lead',
    display: {
        label: 'New Lead',
        description: 'Triggers when a new lead is created.',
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
            leadId: 'lead_123',
            businessId: 'biz_123',
            name: 'Jane Doe',
            phone: '+12085551234',
            source: 'Website',
            info: 'Requested pricing',
        },
        outputFields: [
            { key: 'leadId', label: 'Lead ID' },
            { key: 'businessId', label: 'Business ID' },
            { key: 'name', label: 'Name' },
            { key: 'phone', label: 'Phone' },
            { key: 'source', label: 'Source' },
            { key: 'info', label: 'Info' },
        ],
    },
};