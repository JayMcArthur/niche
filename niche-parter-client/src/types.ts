export interface CreateLeadInput {
    // done: boolean;
    eligibleForConversion?: boolean;
    // hasTemporaryNumber?: boolean;
    // id: string;
    imageUrls?: string[];
    info?: string;
    // isOffered: boolean;
    // isOfferedReason: string;
    maskedEmail?: string;
    name: string;
    // outboundCallInitiated: boolean;
    phone: string;
    // sentToBusiness: boolean;
    source?: string;
    // threadId: string;
    // typeOfWorkCategory: string;


}

export interface CreateLeadResponse {
    id: string;
    businessId: string;
    done?: boolean;
    eligibleForConversion?: boolean;
    hasTemporaryNumber?: boolean;
    name: string;
    phone: string;
    info?: string;
    source: string;
    timeCreated: string;
}