const { apiRequest } = require('../utils/api');
const {
    businessField,
    nameField,
    phoneField,
    emailField,
    sourceField,
    infoField,
} = require('../utils/fields');

const perform = async (z, bundle) => {
    const body = {};

    if (bundle.inputData.name !== undefined && bundle.inputData.name !== '') {
        body.name = bundle.inputData.name;
    }

    if (bundle.inputData.phone !== undefined && bundle.inputData.phone !== '') {
        body.phone = bundle.inputData.phone;
    }

    if (bundle.inputData.email !== undefined && bundle.inputData.email !== '') {
        body.email = bundle.inputData.email;
    }

    if (bundle.inputData.source !== undefined && bundle.inputData.source !== '') {
        body.source = bundle.inputData.source;
    }

    if (bundle.inputData.info !== undefined && bundle.inputData.info !== '') {
        body.info = bundle.inputData.info;
    }

    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/businesses/${bundle.inputData.businessId}/leads`,
        method: 'POST',
        body,
    });

    return {
        leadId: data.leadId || data.id,
        businessId: data.businessId || bundle.inputData.businessId,
        name: data.name || bundle.inputData.name,
        phone: data.phone || bundle.inputData.phone,
        email: data.email || bundle.inputData.email,
        source: data.source || bundle.inputData.source,
        info: data.info || bundle.inputData.info,
        done: data.done,
        eligibleForConversion: data.eligibleForConversion,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
    };
};

module.exports = {
    key: 'create_lead',
    noun: 'Lead',
    display: {
        label: 'Create Lead',
        description: 'Creates a new lead in Niche.',
    },
    operation: {
        inputFields: [
            businessField,
            { ...nameField, required: true },
            { ...phoneField, required: true },
            emailField,
            sourceField,
            infoField,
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
            updatedAt: '2026-03-09T18:00:00Z',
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