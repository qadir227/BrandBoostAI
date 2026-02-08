'use server';

/**
 * @fileOverview Generates a single high-quality social media post variation (caption, image, text overlay) from a single intent, optimized for multiple platforms.
 *
 * - generatePostVariations - A function that handles the post generation process.
 * - GeneratePostVariationsInput - The input type for the generatePostVariations function.
 * - GeneratePostVariationsOutput - The return type for the generatePostVariations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePostVariationsInputSchema = z.object({
  postIntent: z.string().describe('The intent of the social media post (e.g., announce a new product, promote an upcoming hackathon).'),
  platform: z.enum(['LinkedIn', 'Instagram', 'Both']).describe('The social media platform(s) for the post.'),
  constraints: z.string().optional().describe('Optional constraints for the post (e.g., date, tone, CTA).'),
  ragElements: z.string().optional().describe('Optional RAG elements such as speaker names, prize announcements, or pictures to be included.'),
  brandVoice: z.string().optional().describe('The brand voice (e.g. formal vs playful, emoji usage, CTA style).'),
  visualIdentityCues: z.string().optional().describe('Basic visual identity cues (colors, layout style, tone).'),
});
export type GeneratePostVariationsInput = z.infer<typeof GeneratePostVariationsInputSchema>;

const PostVariationSchema = z.object({
  caption: z.string().describe('The caption/post text.'),
  backgroundImage: z.string().describe('A detailed description for a background image.'),
  textOverlay: z.string().describe('Text overlay aligned with brand style.'),
  platform: z.string().describe('The platform(s) the post is optimized for (e.g., "LinkedIn & Instagram").'),
});

const GeneratePostVariationsOutputSchema = PostVariationSchema;
export type GeneratePostVariationsOutput = z.infer<typeof GeneratePostVariationsOutputSchema>;

export async function generatePostVariations(input: GeneratePostVariationsInput): Promise<GeneratePostVariationsOutput> {
  return generatePostVariationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePostVariationsPrompt',
  input: {schema: GeneratePostVariationsInputSchema},
  output: {schema: GeneratePostVariationsOutputSchema},
  prompt: `You are a social media manager. Generate exactly ONE high-quality social media post (caption, background image description, text overlay) from the provided intent.

  If the platform is "Both", you MUST generate a single post that is perfectly optimized for BOTH LinkedIn and Instagram simultaneously. It should use platform-agnostic formatting (avoiding LinkedIn-only tags or Instagram-only sticker mentions) while maintaining high engagement.

  The brand voice is: {{{brandVoice}}}
  The visual identity is: {{{visualIdentityCues}}}

  Post Intent: {{{postIntent}}}
  Platform: {{{platform}}}
  Constraints: {{{constraints}}}
  RAG Elements: {{{ragElements}}}

  Ensure the post is optimized for clarity, mobile readability, and professional impact. The background image should be described vividly.

  Return a single post variation object, formatted as JSON.
  `,
});

const generatePostVariationsFlow = ai.defineFlow(
  {
    name: 'generatePostVariationsFlow',
    inputSchema: GeneratePostVariationsInputSchema,
    outputSchema: GeneratePostVariationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
