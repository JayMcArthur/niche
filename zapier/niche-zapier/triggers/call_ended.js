const { apiRequest } = require('../utils/api');

const subscribeHook = async (z, bundle) => {
    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/webhooks`,
        method: 'POST',
        body: {
            event: 'call.ended',
            targetUrl: bundle.targetUrl,
            businessId: bundle.inputData.businessId,
        },
    });

    return {
        id: data.id || data.webhookId,
        event: data.event || 'call.ended',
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
            id: payload.id || data.id || data.callId,
            callId: data.callId || data.id,
            businessId: data.businessId || bundle.inputData.businessId,
            leadId: data.leadId,
            direction: data.direction,
            status: data.status,
            duration: data.duration,
            phone: data.phone || data.from || data.to,
            summary: data.summary,
            transcript: data.transcript,
            recordingUrl: data.recordingUrl || data.recording_url,
            endedAt: data.endedAt || data.endTime || data.ended_at,
            createdAt: payload.createdAt || data.createdAt,
        },
    ];
};

const performList = async () => {
    return [
        {
            id: 'evt_123',
            callId: 'call_123',
            businessId: 'biz_123',
            leadId: 'lead_123',
            direction: 'inbound',
            status: 'completed',
            duration: 542,
            phone: '+12085551234',
            summary: 'Lead asked about pricing and next steps.',
            transcript: 'Hello, I wanted to ask about pricing...',
            recordingUrl: 'https://example.com/recording/call_123',
            endedAt: '2026-03-09T18:10:00Z',
            createdAt: '2026-03-09T18:10:05Z',
        },
    ];
};

module.exports = {
    key: 'call_ended',
    noun: 'Call',
    display: {
        label: 'Call Ended',
        description: 'Triggers when a call ends.',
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
            id: 'evt_123',
            callId: 'call_123',
            businessId: 'biz_123',
            leadId: 'lead_123',
            direction: 'inbound',
            status: 'completed',
            duration: 542,
            phone: '+12085551234',
            summary: 'Lead asked about pricing and next steps.',
            transcript: 'Hello, I wanted to ask about pricing...',
            recordingUrl: 'https://example.com/recording/call_123',
            endedAt: '2026-03-09T18:10:00Z',
            createdAt: '2026-03-09T18:10:05Z',
        },
        outputFields: [
            { key: 'id', label: 'Event ID' },
            { key: 'callId', label: 'Call ID' },
            { key: 'businessId', label: 'Business ID' },
            { key: 'leadId', label: 'Lead ID' },
            { key: 'direction', label: 'Direction' },
            { key: 'status', label: 'Status' },
            { key: 'duration', label: 'Duration' },
            { key: 'phone', label: 'Phone' },
            { key: 'summary', label: 'Summary' },
            { key: 'transcript', label: 'Transcript' },
            { key: 'recordingUrl', label: 'Recording URL' },
            { key: 'endedAt', label: 'Ended At' },
            { key: 'createdAt', label: 'Created At' },
        ],
    },
};