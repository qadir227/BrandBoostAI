'use server';

/**
 * @fileOverview Implements iterative post improvement based on user feedback.
 *
 * Exports:
 * - `improvePost`: Function to improve a social media post based on user edits.
 * - `ImprovePostInput`: Type definition for the input to `improvePost`.
 * - `ImprovePostOutput`: Type definition for the output of `improvePost`.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImprovePostInputSchema = z.object({
  basePost: z.string().describe('The original generated social media post.'),
  userEdits: z.string().describe('Specific edits suggested by the user (tone, wording, CTA, layout).'),
});
export type ImprovePostInput = z.infer<typeof ImprovePostInputSchema>;

const ImprovePostOutputSchema = z.object({
  improvedPost: z.string().describe('The improved social media post based on user feedback.'),
});
export type ImprovePostOutput = z.infer<typeof ImprovePostOutputSchema>;

export async function improvePost(input: ImprovePostInput): Promise<ImprovePostOutput> {
  return improvePostFlow(input);
}

const improvePostPrompt = ai.definePrompt({
  name: 'improvePostPrompt',
  input: {schema: ImprovePostInputSchema},
  output: {schema: ImprovePostOutputSchema},
  prompt: `You are a social media expert. You will receive a social media post and specific edits suggested by the user.
Your task is to improve the post based on the user's feedback while maintaining brand consistency and optimizing for clarity, mobile readability, and platform norms.

Original Post: {{{basePost}}}
User Edits: {{{userEdits}}}

Improved Post:`,
});

const improvePostFlow = ai.defineFlow(
  {
    name: 'improvePostFlow',
    inputSchema: ImprovePostInputSchema,
    outputSchema: ImprovePostOutputSchema,
  },
  async input => {
    const {output} = await improvePostPrompt(input);
    return output!;
  }
);
