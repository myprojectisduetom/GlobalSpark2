import { generateText } from 'ai';
import { createProviderModel } from '@/lib/llm/providers';
import { SYSTEM_PROMPT, getExtractionPrompt } from '@/lib/llm/prompt-template';
import { parseLLMResponse } from '@/lib/extraction/parser';
import { normalizeShipmentData } from '@/lib/extraction/normalizer';
import { calculatePricing } from '@/lib/extraction/pricing';
import { analyzeShipment } from '@/lib/extraction/intelligence';
import { generateRouteOptions } from '@/lib/extraction/routes';
import { findSimilarQuotes } from '@/lib/extraction/similarity';

// Set max duration for API execution
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { message, channel, providerConfig } = await req.json();

    if (!message) {
      return Response.json({ error: 'Message body is required' }, { status: 400 });
    }

    // Merge server-side API keys as fallback if client-side config keys are empty
    const mergedConfig = { ...providerConfig };
    if (!mergedConfig.apiKey) {
      switch (mergedConfig.id) {
        case 'groq':
          mergedConfig.apiKey = process.env.GROQ_API_KEY || '';
          break;
        case 'openai':
          mergedConfig.apiKey = process.env.OPENAI_API_KEY || '';
          break;
        case 'anthropic':
          mergedConfig.apiKey = process.env.ANTHROPIC_API_KEY || '';
          break;
        case 'gemini':
          mergedConfig.apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || '';
          break;
        case 'nvidia':
          mergedConfig.apiKey = process.env.NVIDIA_API_KEY || '';
          break;
      }
    }

    const modelInstance = createProviderModel(mergedConfig) as any;
    const prompt = getExtractionPrompt(message, channel);
    
    const startTime = Date.now();
    const { text } = await generateText({
      model: modelInstance,
      system: SYSTEM_PROMPT,
      prompt: prompt,
      temperature: 0.1
    });
    const duration = Date.now() - startTime;
    
    const parsedResult = parseLLMResponse(text, duration, mergedConfig.name, mergedConfig.model);
    
    // Apply normalization rules
    if (parsedResult.shipment) {
      parsedResult.shipment = normalizeShipmentData(parsedResult.shipment);
      parsedResult.shipment.pricing = calculatePricing(parsedResult.shipment,'USD');
      parsedResult.shipmentIntelligence = analyzeShipment(parsedResult.shipment);
      parsedResult.routeRecommendations = generateRouteOptions(parsedResult.shipment);
      parsedResult.similarQuotes = findSimilarQuotes(parsedResult.shipment);
    }
    
    return Response.json(parsedResult);
  } catch (error: any) {
    console.error("Extraction API Error:", error);
    return Response.json({ 
      error: error.message || "Extraction failed. Check API key configuration or try another provider." 
    }, { status: 500 });
  }
}
