import { z } from 'zod';

export const contactSchema = z.object({
  name: z
    .string({ required_error: 'Name is required.' })
    .trim()
    .min(2, 'Please enter at least 2 characters for your name.')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string({ required_error: 'Email address is required.' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address.')
    .max(160, 'Email address must be 160 characters or fewer.'),
  subject: z
    .string({ required_error: 'Subject is required.' })
    .trim()
    .min(3, 'Please enter a subject of at least 3 characters.')
    .max(140, 'Subject must be 140 characters or fewer.'),
  message: z
    .string({ required_error: 'Message is required.' })
    .trim()
    .min(10, 'Please include at least 10 characters in your message.')
    .max(4000, 'Message must be 4000 characters or fewer.'),
});

export type ContactPayload = z.infer<typeof contactSchema>;
