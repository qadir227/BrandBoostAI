'use server';

/**
 * @fileOverview Implements a self-feedback loop for generated social media posts.
 *
 * - selfFeedbackLoop - A function that takes a social media post and applies a self-feedback mechanism to improve its quality.
 * - SelfFeedbackLoopInput - The input type for the selfFeedbackLoop function.
 * - SelfFeedbackLoopOutput - The return type for the selfFeedbackLoop function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SelfFeedbackLoopInputSchema = z.object({
  postText: z.string().describe('The text content of the social media post.'),
  backgroundImageDataUri: z.string().describe(
    'The background image for the post, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' +
      'If no background image is provided, this can be an empty string.'
  ),
  brandVoice: z.string().describe('A description of the brand voice.'),
  brandVisuals: z.string().describe('A description of the brand visuals.'),
  platform: z.enum(['LinkedIn', 'Instagram']).describe('The social media platform for the post.'),
});
export type SelfFeedbackLoopInput = z.infer<typeof SelfFeedbackLoopInputSchema>;

const SelfFeedbackLoopOutputSchema = z.object({
  improvedPostText: z.string().describe('The improved text content of the social media post after self-feedback.'),
  feedbackSummary: z.string().describe('A summary of the feedback applied during the self-feedback loop.'),
});
export type SelfFeedbackLoopOutput = z.infer<typeof SelfFeedbackLoopOutputSchema>;

export async function selfFeedbackLoop(input: SelfFeedbackLoopInput): Promise<SelfFeedbackLoopOutput> {
  return selfFeedbackLoopFlow(input);
}

const qualityCheckTool = ai.defineTool({
  name: 'qualityCheck',
  description: 'Checks the social media post for brand consistency, message clarity, CTA effectiveness, and text readability.',
  inputSchema: z.object({
    postText: z.string().describe('The social media post text to check.'),
    brandVoice: z.string().describe('Description of the brand voice.'),
    brandVisuals: z.string().describe('Description of the brand visuals.'),
    platform: z.enum(['LinkedIn', 'Instagram']).describe('The social media platform for the post.'),
  }),
  outputSchema: z.string().describe('A detailed critique of the post, identifying areas for improvement.'),
}, async (input) => {
  // Placeholder implementation for the quality check tool.
  // In a real application, this would contain the logic to evaluate the post
  // based on the defined criteria.
  return `Quality check complete. The post was reviewed for brand consistency, message clarity, CTA effectiveness, and text readability on ${input.platform}.  Detailed review not implemented.`;
});

const improvePostPrompt = ai.definePrompt({
  name: 'improvePostPrompt',
  input: {schema: SelfFeedbackLoopInputSchema},
  output: {schema: SelfFeedbackLoopOutputSchema},
  tools: [qualityCheckTool],
  prompt: `You are an AI social media assistant that improves social media posts based on feedback and brand guidelines.

  Here's the original post that needs improvement:
  {{postText}}

  Here's a description of the brand voice:
  {{brandVoice}}

  Here's a description of the brand visuals:
  {{brandVisuals}}

  The post is for the following platform:
  {{platform}}

  First, use the qualityCheck tool to identify areas for improvement in the post.
  Then, based on the quality check, rewrite the post to address the identified issues while adhering to the brand voice and visuals.
  Return the improved post text and a summary of the feedback applied.

  If the background image data URI is not empty, consider how the text integrates with the image visually.
  Background Image Data URI: {{backgroundImageDataUri}}
  `,
});

const selfFeedbackLoopFlow = ai.defineFlow(
  {
    name: 'selfFeedbackLoopFlow',
    inputSchema: SelfFeedbackLoopInputSchema,
    outputSchema: SelfFeedbackLoopOutputSchema,
  },
  async input => {
    let currentPostText = input.postText;
    let feedbackSummary = '';

    // Run the self-feedback loop 2 times
    for (let i = 0; i < 2; i++) {
      const {output} = await improvePostPrompt({
        ...input,
        postText: currentPostText,
      });
      currentPostText = output!.improvedPostText;
      feedbackSummary += `Iteration ${i + 1}: ${output!.feedbackSummary}\n`;
    }

    return {
      improvedPostText: currentPostText,
      feedbackSummary: feedbackSummary.trim(),
    };
  }
);
