const { apiRequest } = require('../utils/api');

const subscribeHook = async (z, bundle) => {
    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/webhooks`,
        method: 'POST',
        body: {
            event: 'message.created',
            targetUrl: bundle.targetUrl,
            businessId: bundle.inputData.businessId,
        },
    });

    return {
        id: data.id || data.webhookId,
        event: data.event || 'message.created',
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
            id: payload.id || data.eventId || data.messageId || data.id,
            messageId: data.messageId || data.id,
            businessId: data.businessId || bundle.inputData.businessId,
            leadId: data.leadId,
            conversationId: data.conversationId || data.threadId,
            direction: data.direction,
            channel: data.channel,
            from: data.from,
            to: data.to,
            phone: data.phone || data.from || data.to,
            subject: data.subject,
            text: data.text || data.body || data.message,
            status: data.status,
            sentAt: data.sentAt || data.createdAt,
            createdAt: payload.createdAt || data.createdAt,
        },
    ];
};

const performList = async () => {
    return [
        {
            id: 'evt_321',
            messageId: 'msg_123',
            businessId: 'biz_123',
            leadId: 'lead_123',
            conversationId: 'conv_123',
            direction: 'inbound',
            channel: 'sms',
            from: '+12085551234',
            to: '+12085550000',
            phone: '+12085551234',
            subject: null,
            text: 'I wanted to ask about pricing.',
            status: 'received',
            sentAt: '2026-03-09T18:20:00Z',
            createdAt: '2026-03-09T18:20:01Z',
        },
    ];
};

module.exports = {
    key: 'new_message',
    noun: 'Message',
    display: {
        label: 'New Message',
        description: 'Triggers when a new message is created.',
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
            id: 'evt_321',
            messageId: 'msg_123',
            businessId: 'biz_123',
            leadId: 'lead_123',
            conversationId: 'conv_123',
            direction: 'inbound',
            channel: 'sms',
            from: '+12085551234',
            to: '+12085550000',
            phone: '+12085551234',
            subject: null,
            text: 'I wanted to ask about pricing.',
            status: 'received',
            sentAt: '2026-03-09T18:20:00Z',
            createdAt: '2026-03-09T18:20:01Z',
        },
        outputFields: [
            { key: 'id', label: 'Event ID' },
            { key: 'messageId', label: 'Message ID' },
            { key: 'businessId', label: 'Business ID' },
            { key: 'leadId', label: 'Lead ID' },
            { key: 'conversationId', label: 'Conversation ID' },
            { key: 'direction', label: 'Direction' },
            { key: 'channel', label: 'Channel' },
            { key: 'from', label: 'From' },
            { key: 'to', label: 'To' },
            { key: 'phone', label: 'Phone' },
            { key: 'subject', label: 'Subject' },
            { key: 'text', label: 'Text' },
            { key: 'status', label: 'Status' },
            { key: 'sentAt', label: 'Sent At' },
            { key: 'createdAt', label: 'Created At' },
        ],
    },
};