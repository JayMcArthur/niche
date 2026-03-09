const { apiRequest } = require('../utils/api');

const subscribeHook = async (z, bundle) => {
    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/webhooks`,
        method: 'POST',
        body: {
            event: 'appointment.created',
            targetUrl: bundle.targetUrl,
            businessId: bundle.inputData.businessId,
        },
    });

    return {
        id: data.id || data.webhookId,
        event: data.event || 'appointment.created',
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
            id: payload.id || data.id || data.appointmentId,
            appointmentId: data.appointmentId || data.id,
            businessId: data.businessId || bundle.inputData.businessId,
            leadId: data.leadId,
            name: data.name,
            phone: data.phone,
            email: data.email,
            startsAt: data.startsAt || data.startTime || data.start,
            endsAt: data.endsAt || data.endTime || data.end,
            status: data.status,
            notes: data.notes,
            createdAt: payload.createdAt || data.createdAt,
        },
    ];
};

const performList = async () => {
    return [
        {
            id: 'evt_123',
            appointmentId: 'appt_123',
            businessId: 'biz_123',
            leadId: 'lead_123',
            name: 'Jane Doe',
            phone: '+12085551234',
            email: 'jane@example.com',
            startsAt: '2026-03-10T15:00:00Z',
            endsAt: '2026-03-10T15:30:00Z',
            status: 'booked',
            notes: 'Initial consultation',
            createdAt: '2026-03-09T18:00:00Z',
        },
    ];
};

module.exports = {
    key: 'appointment_booked',
    noun: 'Appointment',
    display: {
        label: 'Appointment Booked',
        description: 'Triggers when a new appointment is booked.',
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
            appointmentId: 'appt_123',
            businessId: 'biz_123',
            leadId: 'lead_123',
            name: 'Jane Doe',
            phone: '+12085551234',
            email: 'jane@example.com',
            startsAt: '2026-03-10T15:00:00Z',
            endsAt: '2026-03-10T15:30:00Z',
            status: 'booked',
            notes: 'Initial consultation',
            createdAt: '2026-03-09T18:00:00Z',
        },
        outputFields: [
            { key: 'id', label: 'Event ID' },
            { key: 'appointmentId', label: 'Appointment ID' },
            { key: 'businessId', label: 'Business ID' },
            { key: 'leadId', label: 'Lead ID' },
            { key: 'name', label: 'Name' },
            { key: 'phone', label: 'Phone' },
            { key: 'email', label: 'Email' },
            { key: 'startsAt', label: 'Starts At' },
            { key: 'endsAt', label: 'Ends At' },
            { key: 'status', label: 'Status' },
            { key: 'notes', label: 'Notes' },
            { key: 'createdAt', label: 'Created At' },
        ],
    },
};