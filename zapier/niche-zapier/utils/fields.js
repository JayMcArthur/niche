const businessField = {
    key: 'businessId',
    required: true,
    dynamic: 'list_businesses.id.name',
    label: 'Business',
};

const leadIdField = {
    key: 'leadId',
    required: true,
    label: 'Lead ID',
};

const nameField = {
    key: 'name',
    required: false,
    label: 'Name',
};

const phoneField = {
    key: 'phone',
    required: false,
    label: 'Phone',
};

const emailField = {
    key: 'email',
    required: false,
    label: 'Email',
};

const sourceField = {
    key: 'source',
    required: false,
    label: 'Source',
};

const infoField = {
    key: 'info',
    required: false,
    label: 'Info',
};

const doneField = {
    key: 'done',
    required: false,
    type: 'boolean',
    label: 'Done',
};

const eligibleForConversionField = {
    key: 'eligibleForConversion',
    required: false,
    type: 'boolean',
    label: 'Eligible For Conversion',
};

module.exports = {
    businessField,
    leadIdField,
    nameField,
    phoneField,
    emailField,
    sourceField,
    infoField,
    doneField,
    eligibleForConversionField,
};