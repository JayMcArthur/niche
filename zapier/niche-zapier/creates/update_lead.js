const { apiRequest } = require('../utils/api');
const {
    businessField,
    leadIdField,
    nameField,
    phoneField,
    emailField,
    sourceField,
    infoField,
    doneField,
    eligibleForConversionField,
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

    if (bundle.inputData.done !== undefined) {
        body.done = bundle.inputData.done;
    }

    if (bundle.inputData.eligibleForConversion !== undefined) {
        body.eligibleForConversion = bundle.inputData.eligibleForConversion;
    }

    const data = await apiRequest(z, bundle, {
        url: `${process.env.API_BASE_URL}/businesses/${bundle.inputData.businessId}/leads/${bundle.inputData.leadId}`,
        method: 'PATCH',
        body,
    });

    return {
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
    };
};

module.exports = {
    key: 'update_lead',
    noun: 'Lead',
    display: {
        label: 'Update Lead',
        description: 'Updates an existing lead in Niche.',
    },
    operation: {
        inputFields: [
            businessField,
            leadIdField,
            nameField,
            phoneField,
            emailField,
            sourceField,
            infoField,
            doneField,
            eligibleForConversionField,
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