/**
 * PlanWise makes topic-based conversation lessons. Teachers sometimes type a
 * grammar point as the topic ("present perfect", "conditionals") and expect a
 * grammar-rules lesson. This spots that and suggests a conversation topic that
 * naturally makes the student use the structure.
 */

export interface GrammarTopicHint {
  /** The grammar point we recognised, as the teacher would say it. */
  grammar: string;
  /** A conversation topic that naturally uses it. */
  suggestion: string;
}

export interface GrammarTopicRule {
  pattern: RegExp;
  /** The grammar point we recognised, as the teacher would say it. */
  grammar: string;
  /** A conversation topic that naturally uses it. */
  suggestion: string;
}

export const GRAMMAR_TOPIC_RULES: readonly GrammarTopicRule[] = [
  { pattern: /present\s+perfect/i, grammar: 'the present perfect', suggestion: "Life experiences: things I've done and things I'd still love to do" },
  { pattern: /(zero|first|1st|second|2nd|third|3rd|mixed)\s+conditional|\bconditionals?\b|\bif[- ]clauses?\b/i, grammar: 'conditionals', suggestion: 'What would you do if you won the lottery?' },
  { pattern: /past\s+(simple|continuous|progressive|perfect)|simple\s+past|past\s+tenses?|\birregular\s+verbs?\b/i, grammar: 'past tenses', suggestion: 'A trip you remember' },
  { pattern: /\bused\s+to\b/i, grammar: '"used to"', suggestion: 'How life has changed since I was a child' },
  { pattern: /future\s+(tense|simple|forms?|continuous|progressive|perfect)|going\s+to\s+vs|\bwill\s+vs\b|\bbe\s+going\s+to\b/i, grammar: 'future forms', suggestion: 'Plans and predictions: what will life be like in 2050?' },
  { pattern: /passive\s+voice|\bthe\s+passive\b|\bactive\s+vs\.?\s+passive\b|^passive$/i, grammar: 'the passive', suggestion: 'How everyday things are made' },
  { pattern: /comparatives?|superlatives?/i, grammar: 'comparatives and superlatives', suggestion: 'City life vs country life: which is better?' },
  { pattern: /\bmodal\s+verbs?\b|\bmodals\b|\bshould\s*(?:\/|vs\.?)\s*must\b|\bmust\s*(?:\/|vs\.?)\s*(?:have\s+to|should)\b/i, grammar: 'modal verbs', suggestion: 'Rules, advice and working from home' },
  { pattern: /reported\s+speech|indirect\s+speech/i, grammar: 'reported speech', suggestion: 'News, rumours and gossip: who said what?' },
  { pattern: /relative\s+clauses?|relative\s+pronouns?/i, grammar: 'relative clauses', suggestion: 'People who changed the world' },
  { pattern: /gerunds?|infinitives?/i, grammar: 'gerunds and infinitives', suggestion: 'Hobbies: what I love doing and want to try' },
  { pattern: /present\s+(simple|continuous|progressive|tenses?)|simple\s+present/i, grammar: 'present tenses', suggestion: 'My daily routine and what I am working on right now' },
  {
    // Match grammar articles ("articles", "definite articles", "a/an/the") without catching "news articles" or "articles about travel".
    pattern: /^(?:english\s+)?articles(?:\s*[:(\-–—]?\s*(?:a\s*[,/]\s*an\s*[,/]\s*the|in\s+english)\)?)?$|\b(?:definite|indefinite|zero)\s+articles?\b|\busing\s+articles\b|\ba\s*[,/]\s*an\s*(?:and\s+|[,/]\s*)?the\b/i,
    grammar: 'articles',
    suggestion: 'My neighbourhood and the places I visit every week',
  },
  { pattern: /\bprepositions?\b|\bin\s*\/\s*on\s*\/\s*at\b|\bfor\s+(?:vs\.?|and)\s+since\b/i, grammar: 'prepositions', suggestion: 'A typical week: where I go and how I spend my time' },
  { pattern: /\b(?:un)?countable(?:\s+nouns?)?\b|\bquantifiers?\b|\bmuch\s*(?:\/|vs\.?)\s*many\b|\bsome\s*(?:\/|vs\.?)\s*any\b/i, grammar: 'this grammar point', suggestion: 'Food around the world: what we eat and why' },
  { pattern: /\bquestion\s+tags?\b|\btag\s+questions?\b|\badverbs?\s+of\s+frequency\b|\bsubject[- ]verb\s+agreement\b|\bsubjunctive\b/i, grammar: 'this grammar point', suggestion: 'Everyday habits and routines' },
  { pattern: /\b(tenses|verb\s+tenses?|english\s+grammar|grammar(?:\s+(?:rules?|lessons?|points?|drills?|practice))?)\b/i, grammar: 'grammar', suggestion: 'A day in my life: past, present and future' },
];

/** Returns a hint when the topic looks like a grammar point rather than a conversation topic. */
export function grammarTopicHint(topic: string): GrammarTopicHint | null {
  const text = topic.trim();
  // Long, descriptive requests ("a lesson about travel that practises the
  // present perfect") already have a real topic; only flag short ones.
  if (!text || text.split(/\s+/).length > 12) return null;
  for (const rule of GRAMMAR_TOPIC_RULES) {
    if (rule.pattern.test(text)) return { grammar: rule.grammar, suggestion: rule.suggestion };
  }
  return null;
}
