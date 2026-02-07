'use server';

/**
 * @fileOverview A flow to analyze brand voice, visual identity, and messaging patterns from website content and social media posts.
 *
 * - analyzeBrandVoice - A function that handles the brand voice analysis process.
 * - BrandVoiceAnalysisInput - The input type for the analyzeBrandVoice function.
 * - BrandVoiceAnalysisOutput - The return type for the analyzeBrandVoice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BrandVoiceAnalysisInputSchema = z.object({
  websiteContent: z
    .string()
    .describe('Content from the company website.'),
  socialMediaPosts: z
    .string()
    .describe('Existing LinkedIn/Instagram posts.'),
  brandGuidelines: z
    .string()
    .optional()
    .describe('Optional brand or design guidelines.'),
});
export type BrandVoiceAnalysisInput = z.infer<typeof BrandVoiceAnalysisInputSchema>;

const BrandVoiceAnalysisOutputSchema = z.object({
  brandVoice: z
    .string()
    .describe('Approximate brand voice (e.g. formal vs playful, emoji usage, CTA style).'),
  visualIdentity: z
    .string()
    .describe('Basic visual identity cues (colors, layout style, tone).'),
  messagingPatterns: z
    .string()
    .describe('Consistent language and messaging patterns.'),
});
export type BrandVoiceAnalysisOutput = z.infer<typeof BrandVoiceAnalysisOutputSchema>;

export async function analyzeBrandVoice(
  input: BrandVoiceAnalysisInput
): Promise<BrandVoiceAnalysisOutput> {
  return analyzeBrandVoiceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'brandVoiceAnalysisPrompt',
  input: {schema: BrandVoiceAnalysisInputSchema},
  output: {schema: BrandVoiceAnalysisOutputSchema},
  prompt: `You are an expert marketing consultant specializing in brand voice analysis.

  Analyze the provided company website content, social media posts, and brand guidelines (if available) to determine the brand's voice, visual identity, and messaging patterns.

  Website Content: {{{websiteContent}}}
  Social Media Posts: {{{socialMediaPosts}}}
  Brand Guidelines: {{{brandGuidelines}}}

  Output a summary of the brand voice, visual identity, and messaging patterns.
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
