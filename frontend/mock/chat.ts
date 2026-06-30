import type { ChatMessage } from '@/types/domain';

/** Seed conversation for the AI Chat panel. */
export const initialMessages: ChatMessage[] = [
  {
    id: 'msg_01',
    role: 'assistant',
    content:
      "Good evening, Mayank. I've reviewed your day — you're on track for 2 of 3 deadlines. Want me to rebalance tonight's schedule?",
  },
  {
    id: 'msg_02',
    role: 'user',
    content: 'Yes, what should I prioritize first?',
  },
  {
    id: 'msg_03',
    role: 'assistant',
    content:
      'Start with the DBMS assignment — it has the nearest deadline and only ~1 hour of work left. I can block 7:00–8:00 PM for it and push interview prep to 8:15 PM.',
  },
];

/** Suggested prompts shown when the conversation is short. */
export const suggestedPrompts: string[] = [
  'Plan my evening',
  'What is my biggest deadline risk?',
  'Summarize today',
  'Reschedule interview prep',
];

/**
 * Canned assistant replies used to fake a streaming response in the demo.
 * The panel picks one based on the message index.
 */
export const mockResponses: string[] = [
  "Here's a plan: focus on the DBMS assignment now (60 min), take a 10-minute break, then start interview prep. That keeps your completion probability above 90%.",
  'Your highest risk is the DBMS assignment — 64% completion probability at the current pace. Adding one focused hour tonight raises it to 91%.',
  "Today you completed 6 of 8 planned tasks, logged 4.5 focus hours, and your momentum is trending up. Nice work — one deadline remains.",
  "Done. I've moved interview prep to 8:15 PM and protected a 60-minute focus block for the assignment. Your calendar is updated.",
];
