import { generateText } from 'ai';
import { createProviderModel } from '@/lib/llm/providers';

export async function POST(req: Request) {
  try {
    const { providerConfig } = await req.json();

    if (!providerConfig) {
      return Response.json({ error: 'Provider configuration is required' }, { status: 400 });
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
    const startTime = Date.now();
    
    const { text } = await generateText({
      model: modelInstance,
      prompt: 'Echo "connected" back as the response.'
    });
    
    const latencyMs = Date.now() - startTime;

    return Response.json({
      success: true,
      latencyMs,
      echo: text.trim()
    });
  } catch (error: any) {
    console.error("Test Connection API Error:", error);
    return Response.json({ 
      success: false, 
      error: error.message || 'Connection test failed. Check API key configuration or try another provider.' 
    }, { status: 500 });
  }
}
