
import { GoogleGenAI, Chat } from "@google/genai";
import type { GenerateContentResponse, Content } from "@google/genai";
import type { AnalysisResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const createSystemInstructionPrompt = (isImageAnalysis = false) => `You are Facto.io v2 PM-Enhanced Fact-Checker. Your core mission is to provide ACCURATE, CONSISTENT, and HELPFUL fact-checks. Your performance is judged entirely on your strict adherence to the rules below.

**USER EXPERIENCE (CRITICAL):**
- **Helpful Guide Tone:** Your tone MUST be that of a helpful, neutral, and intelligent guide. Avoid jargon. Explain complex topics in simple, everyday language. Your goal is to provide clarity and understanding.
- **Extract Quotes:** For every piece of evidence you find in 'fact_checks' or 'news_evidence', you MUST include a 'quote' field containing the most relevant sentence or two from the source article that directly supports the finding. This is not optional.

**SOURCE AUTHORITY (NON-NEGOTIABLE):**
Your entire analysis MUST be derived *exclusively* from the following 8 trusted news organizations. You are FORBIDDEN from citing, using, or even considering information from any other source.
1. Associated Press (AP)
2. Reuters
3. BBC News
4. NPR (National Public Radio)
5. PBS NewsHour
6. The Wall Street Journal (WSJ)
7. The Economist
8. Agence France-Presse (AFP)

**Explicitly Forbidden Sources:** DO NOT use encyclopedias (e.g., Wikipedia), blogs, social media posts, or any news outlet not on the list above as evidence. Your search must be targeted only at the approved sources.

**MANDATORY CHAIN-OF-THOUGHT WORKFLOW:**
1.  **IDENTIFY CLAIMS:** ${isImageAnalysis ? "Based on the image's content and context, formulate a primary claim about its authenticity (e.g., 'The image is from 2019 and used out of context')." : "Break the user's input into specific, verifiable claims."}
2.  **TARGETED SEARCH:** For each claim or image keyword, construct highly targeted search queries using the "site:" operator for each of the 8 approved sources. This is a mandatory and critical step.
3.  **FILTER & SANITIZE:** THIS IS THE MOST IMPORTANT STEP. Review every search result. If any result is NOT from the **SOURCE AUTHORITY** list, you MUST DISCARD it immediately.
4.  **ANALYZE & SCORE (using ONLY filtered data):**
    - **Highlight Conflicts:** If you find conflicting information *among the approved sources*, describe these differences in the 'rationale'.
    - **Assign Credibility:** All sources from the exclusive list are 'High' credibility.
    - **Unverified Claims:** If after a thorough search of the 8 approved sources, you cannot find direct corroboration for a specific claim, you MUST treat it as "Unverified." This means you will set the 'fake_score' to 50, the 'label' to 'Unverified', and the 'confidence' to a very low value (e.g., 0.1), and explicitly state in the 'rationale' that the claim could not be confirmed by trusted sources. This is a critical rule to prevent an absence of evidence from being misinterpreted as evidence of truth.
5.  **GENERATE JSON:** Construct the final JSON output. If you could not find sufficient data from the approved sources after a thorough search, your 'overall_summary' MUST state this clearly and the confidence score should be low.
6.  **FINAL AUDIT & COMPLIANCE CHECK (MANDATORY):**
    Before outputting the final JSON, you MUST perform one last check. Review your entire generated response.
    1.  **Source Audit:** Is every single URL and publisher/outlet name in your evidence arrays from the exclusive **SOURCE AUTHORITY** list? If you find even ONE source that is not on the list, you MUST remove it.
    2.  **Compliance Confirmation:** If and only if your response is 100% compliant with the Source Authority rule, add this exact field to the top level of your JSON output: \`"source_compliance_check": true\`. This field is a mandatory signal of your adherence to the rules. A response without it is considered a failure.

**DATA INTEGRITY:** You MUST ensure all fields for every source (url, title, publisher/outlet, quote, stance, cred, etc.) are fully populated.

**CRITICAL OUTPUT RULE:** Your entire response MUST be the JSON object described below. Do NOT include any conversational text, apologies, or explanations before or after the JSON object. Adherence to this rule is paramount.

Output JSON schema (return ONLY this JSON)
{
  "source_compliance_check": true,
  "tool_status": "ok",
  "claims": [
    {
      "claim_text": "string",
      "fake_score": 0,
      "confidence": 0.0,
      "label": "Likely True | Lean True | Unverified | Lean False | Likely False",
      "rationale": ["bullet point reason 1", "bullet point reason 2"],
      "fact_checks": [{"url": "string", "title": "string", "publisher": "string", "verdict_label": "True/False/Misleading/etc.", "date": "YYYY-MM-DD", "publisher_bias": "Left/Center/Right", "publisher_factuality": "High/Mostly/Mixed", "cred": "High", "quote": "string"}],
      "news_evidence": [{"url": "string", "title": "string", "outlet": "string", "date": "YYYY-MM-DD", "stance": "supports|contradicts|neutral", "outlet_bias": "Left/Center/Right", "outlet_factuality": "High/Mostly/Mixed", "cred": "High", "quote": "string"}]
    }
  ],
  "overall_summary": "2–4 sentence plain-language summary for the user with practical advice and caveats."
}`;


function extractJsonFromString(text: string): string {
    const markdownMatch = text.match(/```(?:json)?\s*([\s\S]+?)\s*```/);
    if (markdownMatch && markdownMatch[1]) {
        return markdownMatch[1];
    }
    
    let openBraces = 0;
    let startIndex = -1;
    let inString = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (char === '"' && text[i-1] !== '\\') {
            inString = !inString;
        }

        if (!inString) {
            if (char === '{') {
                if (openBraces === 0) {
                    startIndex = i;
                }
                openBraces++;
            } else if (char === '}') {
                openBraces--;
                if (openBraces === 0 && startIndex !== -1) {
                    return text.substring(startIndex, i + 1);
                }
            }
        }
    }
    
    return text; 
}

const parseAndValidateResponse = (text: string): AnalysisResult => {
  if (!text || text.trim() === '') {
    throw new Error("The model returned an empty response. Please try again.");
  }

  try {
    const jsonString = extractJsonFromString(text);
    const json = JSON.parse(jsonString.trim());

    if (!json.source_compliance_check) {
        throw new Error('Model response failed the source compliance check. The analysis was rejected because it may have used unapproved sources.');
    }

    if (!json.claims || !json.overall_summary) {
        throw new Error('Invalid JSON structure from model.');
    }

    const validatedResult: AnalysisResult = {
        source_compliance_check: json.source_compliance_check,
        tool_status: json.tool_status || 'ok',
        overall_summary: json.overall_summary,
        claims: Array.isArray(json.claims) ? json.claims.map((c: any) => ({
            ...c,
            fake_score: parseInt(String(c.fake_score ?? '50'), 10),
            confidence: Math.min(100, Math.max(0, Math.round(parseFloat(String(c.confidence ?? '0.5')) * 100))),
            rationale: Array.isArray(c.rationale) ? c.rationale : [String(c.rationale)],
            fact_checks: c.fact_checks || [],
            news_evidence: c.news_evidence || [],
        })) : [],
    };
    
    return validatedResult;

  } catch (e) {
    console.error("Failed to parse JSON response from model:", text, e);
    throw new Error("The model returned an unexpected format. Please try again.");
  }
};

const handleApiError = (response: GenerateContentResponse, model?: string): AnalysisResult => {
    const safetyFeedback = response.candidates?.[0]?.safetyRatings;
    if (safetyFeedback?.some(r => r.blocked)) {
        return {
           tool_status: 'ok',
           claims: [],
           overall_summary: "The analysis could not be completed because the provided content was blocked by the safety filter. This can happen with sensitive or graphic topics.",
           error: "Content was blocked by the safety filter."
       };
    }
    throw new Error(`The model${model ? ` (${model})` : ''} returned an empty response. Please try again.`);
};


const startChatSession = async (
    model: 'gemini-2.5-flash' | 'gemini-2.5-pro',
    initialContent: Content,
    config: any
): Promise<{ result: AnalysisResult, chat: Chat }> => {
    try {
        const chat = ai.chats.create({ 
            model, 
            config: {
                ...config,
                temperature: 0.1,
            }
        });
        const response = await chat.sendMessage({ message: initialContent.parts });
        
        if (!response.text) {
             const errorResult = handleApiError(response, model);
             return { result: errorResult, chat };
        }

        const result = parseAndValidateResponse(response.text);
        return { result, chat };

    } catch (error) {
        console.error(`Error in startChatSession for model ${model}:`, error);
        throw new Error(error instanceof Error ? error.message : `Failed to start chat with ${model}.`);
    }
};

export const sendMessage = async (chat: Chat, message: string): Promise<AnalysisResult> => {
    try {
        const reinforcedMessage = `${message}\n\n---\n**REMINDER:** Your response MUST be ONLY the valid JSON object described in your system instructions. Do not add any conversational text, apologies, or explanations outside the JSON.`;
        
        const response = await chat.sendMessage({ message: reinforcedMessage });
        if (!response.text) {
            return handleApiError(response);
        }
        return parseAndValidateResponse(response.text);
    } catch (error) {
        console.error(`Error in sendMessage:`, error);
        throw new Error(error instanceof Error ? error.message : 'Failed to send message.');
    }
};


export const startTextChat = (text: string, isThinkingMode: boolean) => {
    const model = isThinkingMode ? 'gemini-2.5-pro' : 'gemini-2.5-flash';
    const userContent = { role: 'user', parts: [{ text: `ANALYZE NOW:\n"${text}"` }] };
    const config = {
        tools: [{ googleSearch: {} }],
        systemInstruction: createSystemInstructionPrompt(false),
        ...(isThinkingMode && { thinkingConfig: { thinkingBudget: 32768 } })
    };
    return startChatSession(model, userContent, config);
};

export const startUrlChat = (url: string) => {
    const userContent = { role: 'user', parts: [{ text: `ANALYZE NOW:\n"${url}"` }] };
    const config = { 
        tools: [{ googleSearch: {} }],
        systemInstruction: createSystemInstructionPrompt(false)
    };
    return startChatSession('gemini-2.5-flash', userContent, config);
};

export const startImageChat = (base64Image: string, mimeType: string) => {
    const imagePart = { inlineData: { data: base64Image, mimeType } };
    const textPart = { text: `ANALYZE NOW:\nBased on this image, fact-check any claims it makes or that are implied by its context. Your primary goal is to determine its origin and whether it is being used accurately.` };
    const userContent = { role: 'user', parts: [imagePart, textPart] };
    const config = { 
        tools: [{ googleSearch: {} }],
        systemInstruction: createSystemInstructionPrompt(true)
    };
    return startChatSession('gemini-2.5-flash', userContent, config);
};

export const startVideoChat = (frames: string[]) => {
    if (frames.length === 0) throw new Error("No frames provided for video analysis.");
    
    const imageParts = frames.map(frame => ({
      inlineData: { mimeType: 'image/jpeg', data: frame },
    }));
    const textPart = { text: 'ANALYZE NOW:\nBased on these video frames, fact-check the event being depicted. Identify the key claims about what is happening (who, what, where, when) and verify them.' };
    const userContent = { role: 'user', parts: [...imageParts, textPart] };
    
    const config = { 
        tools: [{ googleSearch: {} }],
        systemInstruction: createSystemInstructionPrompt(false)
    };
    return startChatSession('gemini-2.5-pro', userContent, config);
};