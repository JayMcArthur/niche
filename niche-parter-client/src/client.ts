import { NicheApiClient } from "niche-api-ts";
import { CreateLeadInput, CreateLeadResponse } from "./types";

export class NichePartnerClient {
    private client: NicheApiClient;

    constructor(apiKey: string) {
        this.client = new NicheApiClient({
            baseUrl: "https://app.nicheandleads.com/api/partner/v1",
            accessToken: apiKey,
        });
    }

    async listBusinesses() {
        return this.client.businesses.getBusinesses();
    }

    async createLead(
        businessId: string,
        input: CreateLeadInput
    ): Promise<CreateLeadResponse> {
        const payload = {
            ...input,
            source: input.source ?? "WORDPRESS",
        };

        const res = await this.client.leads.createLead({
            businessId,
            body: payload,
        });

        return res as CreateLeadResponse;
    }
}