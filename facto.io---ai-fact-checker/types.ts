
export type ActiveTab = 'text' | 'image' | 'video';

export interface FactCheck {
    url: string;
    title: string;
    publisher: string;
    verdict_label: string;
    date: string;
    publisher_bias: string;
    publisher_factuality: string;
    cred?: 'High' | 'Medium' | 'Low';
    quote?: string;
}

export interface NewsEvidence {
    url: string;
    title: string;
    outlet: string;
    date: string;
    stance: 'supports' | 'contradicts' | 'neutral';
    outlet_bias: string;
    outlet_factuality: string;
    cred?: 'High' | 'Medium' | 'Low';
    quote?: string;
}

export interface ImageEvidence {
    checked: boolean;
    matches: {
        url: string;
        first_seen_date: string;
        context_snippet: string;
    }[];
    image_fact_checks: {
        url: string;
        title: string;
        publisher: string;
        verdict_label: string;
        date: string;
    }[];
}

export interface Claim {
    claim_text: string;
    fake_score: number;
    confidence: number;
    label: string;
    rationale: string[];
    fact_checks: FactCheck[];
    news_evidence: NewsEvidence[];
    image_evidence?: ImageEvidence;
}

export interface AnalysisResult {
    source_compliance_check?: boolean;
    tool_status: 'ok' | 'unavailable';
    claims: Claim[];
    overall_summary: string;
    error?: string;
}