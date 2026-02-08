'use server';

/**
 * @fileOverview A flow to automatically extract brand identity from external URLs and social media profiles.
 *
 * - analyzeBrandVoice - A function that handles the brand voice analysis process via automated fetching simulation.
 * - BrandVoiceAnalysisInput - The input type for the analyzeBrandVoice function.
 * - BrandVoiceAnalysisOutput - The return type for the analyzeBrandVoice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BrandVoiceAnalysisInputSchema = z.object({
  websiteUrl: z.string().url().optional().describe('The company website URL to crawl.'),
  linkedInUrl: z.string().url().optional().describe('LinkedIn company profile URL.'),
  instagramHandle: z.string().optional().describe('Instagram handle.'),
});
export type BrandVoiceAnalysisInput = z.infer<typeof BrandVoiceAnalysisInputSchema>;

const BrandVoiceAnalysisOutputSchema = z.object({
  companyName: z.string().describe('The inferred name of the company.'),
  companyDescription: z.string().describe('What the brand does and its mission.'),
  brandVoice: z.string().describe('The tone, style, and persona of the brand.'),
  visualIdentity: z.string().describe('Colors, fonts, and layout styles inferred from sources.'),
  logoAnalysis: z.string().describe('Description of the logo and its branding impact.'),
  targetAudience: z.string().describe('The primary audience this brand seems to target.'),
});
export type BrandVoiceAnalysisOutput = z.infer<typeof BrandVoiceAnalysisOutputSchema>;

export async function analyzeBrandVoice(
  input: BrandVoiceAnalysisInput
): Promise<BrandVoiceAnalysisOutput> {
  return analyzeBrandVoiceFlow(input);
}

const fetchBrandDataTool = ai.defineTool(
  {
    name: 'fetchBrandData',
    description: 'Simulates visiting a website or social profile to extract core text and branding cues.',
    inputSchema: z.object({
      source: z.string().describe('The URL or handle to fetch data from.'),
      type: z.enum(['website', 'linkedin', 'instagram']),
    }),
    outputSchema: z.string(),
  },
  async (input) => {
    // In a production environment, this would use a headless browser (Puppeteer/Playwright)
    // or social media APIs to get real-time content.
    return `[SIMULATED DATA FROM ${input.type.toUpperCase()}: ${input.source}] 
    Found mention of premium quality, sustainable practices, and a modern aesthetic. 
    The logo features minimalist geometry. Content is focused on B2B innovation and community growth.`;
  }
);

const prompt = ai.definePrompt({
  name: 'brandVoiceAnalysisPrompt',
  input: {schema: BrandVoiceAnalysisInputSchema},
  output: {schema: BrandVoiceAnalysisOutputSchema},
  tools: [fetchBrandDataTool],
  prompt: `You are an expert Brand Identity Agent. Your task is to visit the provided digital properties and extract the complete "Brand DNA".

  SOURCES TO INVESTIGATE:
  {{#if websiteUrl}}Website: {{{websiteUrl}}}{{/if}}
  {{#if linkedInUrl}}LinkedIn: {{{linkedInUrl}}}{{/if}}
  {{#if instagramHandle}}Instagram: @{{{instagramHandle}}}{{/if}}

  INSTRUCTIONS:
  1. Use the fetchBrandData tool for each provided source to gather raw content.
  2. Analyze the language, imagery descriptions, and structural cues.
  3. Determine what the company actually DOES (its niche and industry).
  4. Infer the brand voice (e.g., authoritative, witty, empathetic).
  5. Detail the visual identity based on the mock descriptions or common patterns found on such high-end properties.
  6. Summarize the findings into the requested schema.

  If no sources are provided, ask for at least one URL.
  `,
});

const analyzeBrandVoiceFlow = ai.defineFlow(
  {
    name: 'analyzeBrandVoiceFlow',
    inputSchema: BrandVoiceAnalysisInputSchema,
    outputSchema: BrandVoiceAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
