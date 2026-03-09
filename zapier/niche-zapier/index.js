const authentication = require('./authentication');

const newLeadTrigger = require('./triggers/new_lead');
const leadUpdatedTrigger = require('./triggers/lead_updated');
const appointmentBookedTrigger = require('./triggers/appointment_booked');
const callEndedTrigger = require('./triggers/call_ended');
const newBusinessTrigger = require('./triggers/new_business');

const createLeadCreate = require('./creates/create_lead');
const updateLeadCreate = require('./creates/update_lead');

const findLeadSearch = require('./searches/find_lead');
const getLeadDetailsSearch = require('./searches/get_lead_details');
const listBusinessesSearch = require('./searches/list_businesses');
const newMessageTrigger = require('./triggers/new_message');
const hydrators = require('./hydrators');

module.exports = {
    version: require('./package.json').version,
    platformVersion: require('zapier-platform-core').version,
    authentication,
    hydrators,
    triggers: {
        [newLeadTrigger.key]: newLeadTrigger,
        [leadUpdatedTrigger.key]: leadUpdatedTrigger,
        [appointmentBookedTrigger.key]: appointmentBookedTrigger,
        [callEndedTrigger.key]: callEndedTrigger,
        [newBusinessTrigger.key]: newBusinessTrigger,
        [newMessageTrigger.key]: newMessageTrigger,
    },
    creates: {
        [createLeadCreate.key]: createLeadCreate,
        [updateLeadCreate.key]: updateLeadCreate,
    },
    searches: {
        [findLeadSearch.key]: findLeadSearch,
        [getLeadDetailsSearch.key]: getLeadDetailsSearch,
        [listBusinessesSearch.key]: listBusinessesSearch,
    },
};