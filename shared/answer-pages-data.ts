/**
 * The text of the answer guides (/guides/...). Generated from reviewed
 * markdown drafts by scripts/answer-pages/md-to-guide.mjs; see
 * scripts/answer-pages/README.md. shared/answer-pages.ts adds the dates,
 * byline and call to action and fills in the {{...}} site facts.
 */
import type { AnswerPageData } from './answer-pages';

export const answerPageData: AnswerPageData[] =
// BEGIN ENTRIES (written by scripts/answer-pages/md-to-guide.mjs)
[
  {
    "path": "/guides/ai-tools-and-prompts-for-esl-tutors",
    "title": "AI Tools and Prompts for Online ESL Tutors: What to Check",
    "description": "A simple prep routine, five copy-paste prompts and what AI gets wrong, from CEFR drift to repeated words. Plus when a dedicated tool helps.",
    "navLabel": "AI Tools and Prompts for Online ESL Tutors: What to Check",
    "h1": "AI Tools and Prompts for Online ESL Tutors: Prompts and What to Check",
    "intro": [
      "For one-to-one ESL conversation lessons, a general chatbot with a good prompt is a fair place to start, but you have to check the level and remember the student's words yourself. PlanWise ESL is built to make a finished lesson around the words each student has already learned."
    ],
    "sections": [
      {
        "heading": "A simple prep routine",
        "paragraphs": [
          "The minutes below are a rough guide, not a promise. Your own time will vary."
        ],
        "steps": [
          "**Decide the topic first (1 minute).** Use the student's last lesson (see [running out of topics](/guides/running-out-of-conversation-topics-regular-student)). AI is poor at knowing what your student cares about.",
          "**Give the AI the facts (1 minute).** Level, age or job, topic, and the words you want to bring back.",
          "**Ask for one thing at a time (1 minute).** A reading, then questions. One long request tends to give a weak result everywhere.",
          "**Check before you teach (2 minutes).** Use the checklist below."
        ],
        "howTo": true
      },
      {
        "heading": "Five copy-paste prompts",
        "paragraphs": [
          "Replace the words in brackets."
        ],
        "steps": [
          "**Reading and questions:** \"Write a [150]-word reading text for a [B1] adult learner on [remote work]. Use simple sentences and everyday words. Then write 5 discussion questions that start easy and get more personal.\"",
          "**Simplify an article:** \"Rewrite this article for a [B1] learner in about [200] words. Then list 8 useful words from it with a one-line definition in simple English each. Article: [paste].\"",
          "**Warm-up that brings words back:** \"Write 4 short speaking questions for a [B2] adult that use these words naturally: [word 1, word 2, word 3, word 4]. Do not explain the words.\"",
          "**Four-week topic path:** \"A [B2] student works in [software] and wants to speak more confidently in meetings. Suggest 4 weekly conversation topics that build on each other, with one angle for each.\"",
          "**Idioms for a teenager:** \"Give 5 natural idioms a [B2] teenager who loves [football] might hear. For each, give one example sentence and one follow-up question.\""
        ]
      },
      {
        "heading": "What AI gets wrong: a quick check",
        "bullets": [
          "**Level drift.** Texts can drift above the level you asked for. Count unfamiliar words: if a B1 student would not know more than a few, it is fine. Compare with our [guide to CEFR levels](/guides/cefr-levels-explained). No tool measures CEFR exactly, so always trust your own ear.",
          "**Made-up facts.** Check any number, date or quote before you give it to a student.",
          "**Repeated words.** AI does not know what you taught last month, unless you paste it in.",
          "**Stiff questions.** Delete any question you would not ask a real person.",
          "**Length.** Cut anything you will not have time to use."
        ],
        "after": [
          "For a longer checklist, read [using ChatGPT for ESL lessons: what to check](/blog/can-you-use-chatgpt-to-plan-esl-lessons-what-to-check)."
        ]
      },
      {
        "heading": "Tools by what they do",
        "paragraphs": [
          "We have compared these on their own pages; the tests and dates are on each page, so check the date there before you decide."
        ],
        "table": {
          "headers": [
            "Type",
            "Examples",
            "What to ask"
          ],
          "rows": [
            [
              "General chatbot",
              "[ChatGPT](/compare/chatgpt)",
              "Do I mind checking level and words myself?"
            ],
            [
              "Single-task worksheet tools",
              "[Twee](/compare/twee), [MagicSchool/Diffit](/compare/magicschool-diffit)",
              "Do I want one activity at a time?"
            ],
            [
              "Ready-made libraries",
              "[ESL Brains](/compare/esl-brains)",
              "Do I want human-written lessons and not custom ones?"
            ],
            [
              "Complete lessons that remember each student",
              "PlanWise ESL",
              "Do I teach regulars every week?"
            ]
          ]
        },
        "after": [
          "See also the [full comparison](/compare) and a [side-by-side test of one B1 lesson in three tools](/compare/same-lesson-three-tools). We are the maker of PlanWise ESL, so read ours with that in mind."
        ]
      },
      {
        "heading": "Free tools that make conversation topics and speaking prompts",
        "paragraphs": [
          "The [PlanWise ESL free library](/esl-lessons) has over {{freeLessonCount}} ready-to-teach lessons, and [conversation questions by topic](/conversation-questions) are free as well. A free example lesson: [Born a genius or made one? (B1)](/esl-lessons/b1/born-a-genius-or-made-one)."
        ]
      },
      {
        "heading": "Which to pick",
        "bullets": [
          "**One or two regulars and time to check:** a chatbot plus the prompts above is enough.",
          "**Many regulars, or you keep reusing words by hand:** a tool that keeps each student's word list will save checking time.",
          "**Occasional one-off lessons:** the free library."
        ],
        "after": [
          "PlanWise ESL makes a complete, ready-to-teach lesson in {{generationTime}}. It remembers each student's words after you press \"We did this\" and reuses old words only where they fit naturally. Unlimited is {{price}} a month or {{yearlyPrice}} a year, with a {{trial}} for new accounts; the free library stays free, and after 10 December 2026 new custom lessons need a subscription ([pricing](/pricing)). Built for laptop and screen-sharing, and for tutors on platforms such as Cambly, Preply and italki ([for online tutors](/for/online-tutors))."
        ]
      },
      {
        "heading": "Worked example: warm-up prompt for one student",
        "paragraphs": [
          "An example (not a real student). Student: B2, works in software. Last week's words: *deadline*, *scope*, *push back*, *trade-off*.",
          "Prompt: \"Write 4 short speaking questions for a B2 adult that use these words naturally: deadline, scope, push back, trade-off. Do not explain the words.\"",
          "A good result looks like: \"When did you last have to push back on a deadline? What happened?\" and \"Is there ever a good trade-off between speed and quality?\" Delete any that sound stiff, and you are ready to use them."
        ]
      }
    ],
    "faq": [
      {
        "question": "Is ChatGPT good enough for ESL lessons?",
        "answer": "For a single reading and questions, often yes, with a check. The weak points are level drift and not knowing what your student already learned."
      },
      {
        "question": "Can AI do all my prep for me?",
        "answer": "It can draft materials, but you still choose the topic and the angle for your student."
      },
      {
        "question": "How do I stop AI texts being too hard?",
        "answer": "Give the level, a word count and a vocabulary limit, and ask for everyday words. Then check the output."
      },
      {
        "question": "Are there free resources for speaking prompts?",
        "answer": "The PlanWise ESL free library and the conversation questions by topic (both linked above) are free to use."
      }
    ]
  },
  {
    "path": "/guides/running-out-of-conversation-topics-regular-student",
    "title": "What to Do When You Run Out of Topics for a Regular Student",
    "description": "Out of things to talk about with a student you see every week? Pick topics from what they already told you and the words they know. Simple steps.",
    "navLabel": "What to Do When You Run Out of Topics for a Regular Student",
    "h1": "What to Do When You Run Out of Conversation Topics for a Regular Student",
    "intro": [
      "If you teach the same student every week, stop picking topics from a list. Pick the next topic from what the student has already told you and the words they have already learned, and keep a one-line record of each lesson so you do not repeat the same angle. A tool that remembers each student's words, such as PlanWise ESL, builds the next lesson on the last one instead of starting from nothing."
    ],
    "sections": [
      {
        "heading": "Why topic lists run out",
        "paragraphs": [
          "A list of 100 conversation topics looks like enough for two years. It can run out sooner than you expect with a regular, for three reasons. Half the topics do not suit this student (they have no interest in football or politics). Some topics are the same topic wearing a new title (\"my job\" and \"my career\" and \"my workday\"). And you forget what you did eight weeks ago, so you either repeat or avoid anything that feels familiar.",
          "The fix is not a longer list. It is a better source of topics: the student themselves."
        ]
      },
      {
        "heading": "Steps",
        "steps": [
          "**Mine the last lesson for the next topic.** At the end of each lesson, write down one thing the student said that you wanted to ask more about. It might be \"my manager changed the schedule again\" or \"we are moving flat in March\". That sentence is next week's topic. Students talk most freely about their own lives, and a topic that grows out of what they said feels like a continuation, not a new quiz.",
          "**Keep a one-line lesson log.** After every class, add one line to a note for that student: date, topic, and the angle you took. For example: \"12 Nov, working from home, advantages and disadvantages.\" Before the next class, read the last six lines. You will see at once what you have worn out, and which angle you have not tried.",
          "**Change the angle, not the subject.** You can stay on a topic a student loves for weeks if the question changes. Take \"travel\" and move through: a past trip (past tenses), a dream trip (conditionals), a trip gone wrong (storytelling), travel and money (opinion), travel and the environment (argument). Same subject, five different lessons.",
          "**Use the words they already know.** Look at the last two lessons' vocabulary and ask: which topic would make the student need these words again? A student who learned *deadline*, *workload* and *push back* does not need a lesson on \"work\". They need a lesson on \"a time you disagreed with someone at work\", where those words are useful. Using words again in a new situation helps them stick. Our [guide to vocabulary between lessons](/blog/how-to-stop-esl-students-forgetting-vocabulary-between-lessons) explains why.",
          "**When the student says \"anything is fine\".** Offer two choices, not an open question: \"Would you rather talk about your week or about something that surprised you recently?\" Two options are easy to answer. Keep one free-library lesson in reserve for the days when neither works."
        ],
        "howTo": true
      },
      {
        "heading": "Worked example: six weeks with one B2 student",
        "paragraphs": [
          "An example (not a real student), to show the method. A B2 student works in IT and has lessons once a week. A topic list would give: technology, work, stress, travel, health, money. Here is what happens when you use the log instead."
        ],
        "table": {
          "headers": [
            "Week",
            "Topic",
            "Where it came from",
            "Angle"
          ],
          "rows": [
            [
              "1",
              "Missed deadlines",
              "Student mentioned a late project",
              "Explaining a problem to a manager"
            ],
            [
              "2",
              "Saying no at work",
              "Words from week 1 (*push back*, *workload*)",
              "Role-play: refusing extra work politely"
            ],
            [
              "3",
              "Working from home",
              "Student mentioned a new office rule",
              "Advantages and disadvantages"
            ],
            [
              "4",
              "Feeling tired after work",
              "Came up while discussing week 3",
              "Habits and routines"
            ],
            [
              "5",
              "A holiday they need",
              "Natural next step from week 4",
              "Dream trip, conditionals"
            ],
            [
              "6",
              "Money and travel",
              "Student asked about prices abroad",
              "Opinion: is travel worth the cost?"
            ]
          ]
        },
        "after": [
          "Six lessons, each topic taken from something the student said, with no topic needed to be invented from a list. Each topic is quick to choose because the previous lesson supplies it."
        ]
      },
      {
        "heading": "Quick fallbacks for a day with no idea",
        "bullets": [
          "Open a free lesson from the [PlanWise ESL free library](/esl-lessons). For this B2 student, [Remote work vs working in an office](/esl-lessons/b1/remote-work-vs-working-in-an-office) (B1, easy to push up with harder follow-up questions) is a ready-to-teach lesson with vocabulary, reading and discussion.",
          "Pick a topic from [conversation questions by topic](/conversation-questions) and use three questions as a warm-up.",
          "See [conversation topics by level](/guides/esl-conversation-topics-by-level) for ideas that suit B1, B2 and C1 adults."
        ]
      },
      {
        "heading": "How PlanWise ESL helps (and its limits)",
        "paragraphs": [
          "PlanWise ESL makes a complete, ready-to-teach lesson for a named student in {{generationTime}}. When you press \"We did this\" after class, the lesson's words join that student's list. Later lessons avoid teaching those words as new and reuse them where they fit naturally. You can see a real [four-lesson example for one B2 student](/compare/student-memory-proof). It does not choose the topic for you: you still decide what the student needs, and it does not replace the one-line log of what was said in the conversation. It is built for laptop and screen-sharing.",
          "Pricing: Unlimited is {{price}} a month or {{yearlyPrice}} a year, with a {{trial}} for new accounts. The free library stays free. After 10 December 2026, making new custom lessons needs a subscription ([pricing](/pricing)). See also [PlanWise ESL for online tutors](/for/online-tutors). Some tutors teach the same students for months, which is the situation this page is about."
        ]
      }
    ],
    "faq": [
      {
        "question": "How long does a topic list last with one regular student?",
        "answer": "It depends on the student. A generic list can stop working sooner than expected, because many topics do not suit that student. Choosing topics from what the student says lasts much longer."
      },
      {
        "question": "Is it a problem to repeat a topic?",
        "answer": "No, if the angle and the vocabulary change. Repeating the same questions is the problem. Returning to a topic the student loves, with new questions, is good teaching."
      },
      {
        "question": "What if a student never tells me anything personal?",
        "answer": "Use opinions instead of life details: \"Is it better to rent or buy?\" works without any personal information. Offer two options and let them choose."
      },
      {
        "question": "Can I use outside materials on Cambly, Preply or italki?",
        "answer": "Check your platform's own current rules on outside materials before you use them."
      }
    ]
  },
  {
    "path": "/guides/speaking-warm-up-using-last-weeks-words",
    "title": "A Speaking Warm-Up That Brings Back Last Week's Words",
    "description": "A 5-minute speaking warm-up that brings back last week's vocabulary: three formats, a worked example and a copy-paste prompt for any chatbot.",
    "navLabel": "A Speaking Warm-Up That Brings Back Last Week's Words",
    "h1": "A Speaking Warm-Up That Brings Back Last Week's Words",
    "intro": [
      "Open the lesson with four or five short speaking questions that each need one of last week's words, and do not explain the words first. If the student can use the word, you know it stuck; if they cannot, you teach it again in a new sentence. This takes about five minutes (a rough guide) and gives the words a chance to move from \"recognised\" to \"used\"."
    ],
    "sections": [
      {
        "heading": "Why it works",
        "paragraphs": [
          "Students often understand a word in class and cannot use it a week later. Bringing it back, in speech, a few days after you taught it, makes the student try to remember it, and retrieving a word is thought to help it stick. The warm-up also tells you which words to teach again, instead of guessing. For the reasoning, see our guide to [stopping students forgetting vocabulary between lessons](/blog/how-to-stop-esl-students-forgetting-vocabulary-between-lessons)."
        ]
      },
      {
        "heading": "Steps",
        "steps": [
          "**Pick four or five words** from last lesson. Choose the ones the student found hard, not all of them. You need a record of what you taught; see [how to track topics and vocabulary for each student](/guides/track-topics-and-vocabulary-for-each-esl-student).",
          "**Write one question per word.** The question should make the word the natural answer, without saying it.",
          "**Ask, then wait.** Do not hint. If they use the word, move on. If they avoid it or use the wrong form, note it.",
          "**Follow up once.** Ask \"why?\" or \"tell me more\" so the student uses the word in a longer sentence.",
          "**Re-teach only the misses.** Give a new example, not the same one as last week."
        ],
        "howTo": true
      },
      {
        "heading": "Three formats",
        "bullets": [
          "**Question and answer:** \"When did you last have to meet a *deadline*?\" Fastest. Best for adults.",
          "**Finish my sentence:** \"The best thing about working from home is...\" Gives support to students who freeze.",
          "**Two truths and a lie:** The student says three sentences with three words; you guess which is false. Good for a lighter mood, and it still needs the words."
        ]
      },
      {
        "heading": "What to avoid",
        "bullets": [
          "Do not read the word list out loud first: it removes the effort of recalling the word, which is thought to help it stick.",
          "Do not use all of last week's words. Four or five is enough.",
          "Do not make it a test. Keep it conversational and move on when a word does not come."
        ]
      },
      {
        "heading": "Copy-paste prompt for a chatbot",
        "paragraphs": [
          "\"Write 4 short speaking questions for a [B2] adult learner. Each question should be easy to answer using one of these words, but must not contain the word: [word 1, word 2, word 3, word 4]. Keep each question under 15 words.\"",
          "Then read the output and delete any question that sounds stiff. See [more prompts and how to check AI output](/guides/ai-tools-and-prompts-for-esl-tutors)."
        ]
      },
      {
        "heading": "Worked example",
        "paragraphs": [
          "An example (not a real student). A B2 student works in software. Last week you taught: *deadline*, *scope*, *push back*, *trade-off*."
        ],
        "table": {
          "headers": [
            "Word",
            "Question",
            "Good answer sounds like",
            "If it fails"
          ],
          "rows": [
            [
              "deadline",
              "\"What is the next big date in your work?\"",
              "\"I have a deadline on Friday.\"",
              "Say: \"A date by which something must be finished: a deadline.\" Ask again with a new example."
            ],
            [
              "scope",
              "\"What happens when a project gets bigger than planned?\"",
              "\"The scope grows.\"",
              "Give a different example, such as a kitchen repair that grows."
            ],
            [
              "push back",
              "\"Your manager asks for extra work on Friday. What do you say?\"",
              "\"I would push back.\"",
              "Role-play it."
            ],
            [
              "trade-off",
              "\"Fast or perfect: which do you choose?\"",
              "\"It is a trade-off.\"",
              "Draw two arrows on the screen."
            ]
          ]
        },
        "after": [
          "About five minutes. You have also learned which of the four are weak: those are the ones to bring back in the discussion later."
        ]
      },
      {
        "heading": "Where PlanWise ESL fits",
        "paragraphs": [
          "PlanWise ESL keeps a list of each student's words. After class you press \"We did this\" and the lesson's words join that list, so the next lesson avoids teaching them as new and reuses some of them where they fit naturally, inside the reading, word work and discussion. It makes a complete, ready-to-teach lesson in {{generationTime}}. You can also write your own warm-up as above, which does not need any tool. A real [four-lesson example](/compare/student-memory-proof) shows earlier words coming back in later lessons.",
          "Try it first with a free lesson from the library: [Mastering English: finding your best learning method (B1)](/esl-lessons/b1/mastering-english-finding-your-best-learning-method). The [free library](/esl-lessons) stays free, and there is a {{trial}} ([pricing](/pricing)). Built for laptop and screen-sharing; for Cambly, Preply and italki tutors ([for online tutors](/for/online-tutors))."
        ]
      }
    ],
    "faq": [
      {
        "question": "How long should the warm-up be?",
        "answer": "About five minutes. If it grows, you are probably teaching, which is fine, but then shorten the next part."
      },
      {
        "question": "What if the student remembers none of the words?",
        "answer": "Take it as information, not failure. Teach two of them again with new examples and bring the others back next week."
      },
      {
        "question": "Should the warm-up use words from several weeks ago?",
        "answer": "Yes, sometimes. Mix one or two older words with the newest ones so older vocabulary does not disappear."
      },
      {
        "question": "Can the student prepare the questions?",
        "answer": "Yes. Ask them to write one question using each word for you to answer. It is a good way to check understanding."
      }
    ]
  },
  {
    "path": "/guides/structure-free-talk-lessons",
    "title": "How to Structure a Free-Talk Lesson So the Student Learns",
    "description": "One-word answers, \"anything is fine\", or a student who just wants to chat? A simple structure for free-talk lessons that still teaches something.",
    "navLabel": "How to Structure a Free-Talk Lesson So the Student Learns",
    "h1": "How to Structure a Free-Talk Lesson So the Student Actually Learns",
    "intro": [
      "A free-talk lesson works when it has the same shape as any good lesson: start talking, learn a few useful words, then talk again more deeply using them. Give the student two or three target words early, move from easy questions to deeper ones, and end with the discussion, because the deeper the conversation, the more precise the vocabulary the student needs."
    ],
    "sections": [
      {
        "heading": "Why free talk goes wrong",
        "paragraphs": [
          "Free talk feels easy to prepare and hard to teach. Three things usually happen. The student gives short answers and you fill the silence. The conversation stays on safe, shallow topics where simple words are enough. And at the end, neither of you can say what was learned. The fix is structure that the student barely notices."
        ]
      },
      {
        "heading": "A 45-minute shape that works",
        "paragraphs": [
          "The timings are a rough guide. Adjust them to your student."
        ],
        "table": {
          "headers": [
            "Minutes",
            "Stage",
            "What you do"
          ],
          "rows": [
            [
              "0-8",
              "Easy start",
              "Two or three personal questions about the week. The aim is to get them talking and hear which words they already use."
            ],
            [
              "8-18",
              "Three target words",
              "Choose three words that fit what they said. Say each one, give a short example, ask them to make their own sentence."
            ],
            [
              "18-23",
              "A short text or story",
              "A few lines, one image, or a story you tell. It gives words in context and something to react to."
            ],
            [
              "23-40",
              "Deeper discussion",
              "Questions that need opinions and reasons, using the target words. This is the main part of the lesson."
            ],
            [
              "40-45",
              "Quick check",
              "Ask them to use each word once more. Write down what you will bring back next time."
            ]
          ]
        },
        "after": [
          "For a 30-minute lesson, see our [30-minute lesson guide](/guides/30-minute-online-esl-conversation-lesson)."
        ]
      },
      {
        "heading": "Fixing one-word answers",
        "bullets": [
          "**Ask \"how\" and \"why\", not \"do you\".** \"Do you like your job?\" gets \"yes\". \"What is the hardest part of your job?\" gets a sentence.",
          "**Give a sentence start.** \"The thing I like most is...\" gives a nervous student something to say. Easier starts for beginners and harder ones for stronger students work well; see [tiered sentence frames](/blog/what-are-tiered-sentence-frames-for-nervous-esl-speakers).",
          "**Ask for a story, not an answer.** \"Tell me about the last time that happened.\"",
          "**Wait.** As a rough guide, count to five before you rescue the silence. Many students need the time.",
          "**Offer two choices.** \"Would you rather talk about work or travel?\" is easier than \"What shall we talk about?\"",
          "**Teach the missing words.** One-word answers are often a vocabulary problem, not a shyness problem. If they cannot say it, give them the words, then ask again."
        ]
      },
      {
        "heading": "When the student says \"I just want to chat\"",
        "paragraphs": [
          "Take it seriously: they want practice speaking, not grammar drills. Tell them you will chat, and that you will bring three useful words each time so the chat leads somewhere. Most students are happy with that agreement. Show them the list at the end (\"today we used these three\") so they can see progress."
        ]
      },
      {
        "heading": "Worked example: a B1 student who answers in one word",
        "paragraphs": [
          "An example (not a real student). The student works in an office and gives short answers. The topic is working from home."
        ],
        "steps": [
          "**Easy start:** \"What did you do yesterday?\" Short answer. Follow up: \"What was the best part?\"",
          "**Three words:** *commute*, *distraction*, *flexible*. Example for each. Student makes a sentence: \"My commute is long.\"",
          "**Short text:** four sentences about someone working at home. Student reads aloud and says which sentence is true for them.",
          "**Deeper discussion:** \"What would you miss if you worked from home every day?\" then \"Is working from home better for families? Why?\" The student now needs *flexible* and *distraction* to answer.",
          "**Check:** the student uses each word once more. You note \"distraction\" was hard."
        ],
        "after": [
          "The student still spent most of the lesson talking, but with a goal. A ready-made lesson on this topic is free: [Remote work vs working in an office (B1)](/esl-lessons/b1/remote-work-vs-working-in-an-office)."
        ]
      },
      {
        "heading": "How PlanWise ESL builds this shape",
        "paragraphs": [
          "PlanWise ESL lessons follow the same order: warm-up questions, five words taught in depth, a levelled reading that uses them, word work, comprehension, sentence frames, gap-fill, then a discussion, then a short quiz. The discussion questions are deep on purpose, so the student has to use the new words. A lesson takes {{generationTime}} to make. You can use it for a named student, and after class the words join that student's list so later lessons build on them. See [how it works](/how-it-works) and [how to build a conversation lesson](/guides/how-to-plan-an-esl-conversation-lesson).",
          "There is a {{trial}} and the free library stays free; see [pricing](/pricing). It is built for laptop and screen-sharing, for Cambly, Preply and italki tutors and private teachers ([for online tutors](/for/online-tutors))."
        ]
      }
    ],
    "faq": [
      {
        "question": "How many new words should a free-talk lesson teach?",
        "answer": "Three is a good number for an unplanned lesson. A full ready-made lesson teaches five. See [how many new words a lesson should teach](/blog/how-many-new-words-should-an-esl-conversation-lesson-teach)."
      },
      {
        "question": "What if the student refuses any structure?",
        "answer": "Keep it hidden: the structure is just the order of your questions. Do not announce a \"lesson stage\"."
      },
      {
        "question": "Should I correct mistakes during free talk?",
        "answer": "Note them and correct a few at the end, so the flow is not broken. See [correcting mistakes without killing the conversation](/blog/how-to-correct-adult-esl-mistakes-and-gauge-cefr-level)."
      },
      {
        "question": "Does this work for teenagers who say \"whatever you want\"?",
        "answer": "The same ideas apply: offer two choices and start from something they like. Keep the questions about their world."
      }
    ]
  },
  {
    "path": "/guides/track-topics-and-vocabulary-for-each-esl-student",
    "title": "How to Track What You Taught Each Online English Student",
    "description": "Keep four things per student: level, goals, topics covered and words learned. A simple Sheet or Notion setup, plus when to stop tracking by hand.",
    "navLabel": "How to Track What You Taught Each Online English Student",
    "h1": "How to Track What You Taught Each Online English Student (Google Sheets, Notion or a Tool)",
    "intro": [
      "For each regular student, keep four things: their level, their goals, the topics you have covered and the words they have learned. A Google Sheet with one tab per student is enough for a handful of students; once you have many regulars, updating it by hand starts to cost more time than it saves. PlanWise ESL keeps a word list for each student once you press \"We did this\", and builds the next lesson from it."
    ],
    "sections": [
      {
        "heading": "The four things to record",
        "steps": [
          "**Level and goal.** A rough CEFR level (B1, B2) and one line on why they learn: a job, a move abroad, travel, an exam. The level is your judgement; update it when it changes.",
          "**Topics covered.** One line per lesson: date and topic.",
          "**Words taught.** The five to ten words or phrases you actually taught, not everything that appeared.",
          "**Next idea.** One sentence from the last lesson that could become the next topic (see [what to do when you run out of topics](/guides/running-out-of-conversation-topics-regular-student))."
        ],
        "after": [
          "Do not record everything. A record you never read is wasted time. The test: could you read it in two minutes before class and know what to teach?"
        ]
      },
      {
        "heading": "Option 1: Google Sheets",
        "paragraphs": [
          "One spreadsheet, one tab per student. Suggested columns:"
        ],
        "table": {
          "headers": [
            "Date",
            "Topic",
            "Angle",
            "Words taught",
            "Words that were hard",
            "Next idea"
          ],
          "rows": [
            [
              "12 Nov",
              "Missed deadlines",
              "Telling a manager",
              "deadline, workload, push back",
              "push back",
              "Saying no at work"
            ]
          ]
        },
        "after": [
          "Why it works: it is free, searchable, and you can paste it into any lesson note. Why it breaks: with many students you open many tabs, and nobody remembers to update it after a tired evening class. Use Ctrl+F to check a word before you teach it."
        ]
      },
      {
        "heading": "Option 2: Notion (or any notes app)",
        "paragraphs": [
          "Make a \"Students\" database with one page per student. Put the four things at the top of each page, and add each lesson as a dated line below. Notion's advantage is that you can add a short checklist (\"review last week's words\") and link to the lesson you used. The downside is the same as the Sheet: you type everything yourself."
        ]
      },
      {
        "heading": "Option 3: A tool that records it for you",
        "paragraphs": [
          "Some tools remember the student for you. In PlanWise ESL, after class you press \"We did this\" and the lesson's words join that student's list. The next lesson avoids teaching those words as new and reuses some of them where they fit naturally. The student also gets a private page (no login) with their lessons, words and flashcards, and a downloadable vocabulary PDF; see the [student experience](/student-experience) page.",
          "What it does not do: it does not know what you talked about unless the words came from the lesson, so keep your one-line \"next idea\" note as well. It records only what you mark as taught. Other tools also offer student records; check what each one stores before you commit. You can see how PlanWise ESL handles this in a real [four-lesson example](/compare/student-memory-proof)."
        ]
      },
      {
        "heading": "Use the record in two minutes before class",
        "steps": [
          "Read the last three rows.",
          "Pick three words from the \"words taught\" column to bring back in the warm-up (see [a speaking warm-up that brings back last week's words](/guides/speaking-warm-up-using-last-weeks-words)).",
          "Read \"next idea\" and decide today's topic."
        ]
      },
      {
        "heading": "When to stop tracking by hand",
        "paragraphs": [
          "Stop when the record takes longer to update than the lesson takes to teach, or when you notice you are no longer reading it. That point differs for every tutor. A rough sign: if you keep opening the Sheet after class and closing it again, the system is too heavy."
        ]
      },
      {
        "heading": "Worked example: one B2 student, three lessons",
        "paragraphs": [
          "An example (not a real student). A B2 student works in IT. Your Sheet after three lessons:"
        ],
        "table": {
          "headers": [
            "Date",
            "Topic",
            "Words taught"
          ],
          "rows": [
            [
              "5 Nov",
              "Missed deadlines",
              "deadline, workload, push back, trade-off, scope"
            ],
            [
              "12 Nov",
              "Saying no at work",
              "negotiate, draw the line, overtime, boundaries, pressure"
            ],
            [
              "19 Nov",
              "Working from home",
              "flexible, distraction, commute, isolated, productive"
            ]
          ]
        },
        "after": [
          "Before lesson four you read three rows, pick *push back*, *boundaries* and *productive* for the warm-up, and use the \"next idea\" (\"student said the new office rule is unfair\") as the topic: a lesson on rules at work. Total preparation: about two minutes of reading."
        ]
      },
      {
        "heading": "Free lesson to try with a student",
        "paragraphs": [
          "A free ready-made lesson can be your first row in a new student's record: [Remote work vs working in an office (B1)](/esl-lessons/b1/remote-work-vs-working-in-an-office). Teach it, note the words, and you have a starting log. See more in the [free library](/esl-lessons) and [how to stop students forgetting vocabulary between lessons](/blog/how-to-stop-esl-students-forgetting-vocabulary-between-lessons).",
          "PlanWise ESL has a {{trial}} and the free library stays free; see [pricing](/pricing) for plans. It is built for laptop and screen-sharing."
        ]
      }
    ],
    "faq": [
      {
        "question": "How many students can I track in a Google Sheet?",
        "answer": "There is no fixed number. It works while updating it takes a minute or two per class. When you find yourself skipping updates, it has stopped working."
      },
      {
        "question": "Do I need to record every word that came up?",
        "answer": "No. Record the words you taught on purpose. Words that came up in conversation but were not practised are not yet \"learned\"."
      },
      {
        "question": "Is it okay to share the record with the student?",
        "answer": "Many students like seeing their list. Share only the words and topics, not your private notes about them."
      },
      {
        "question": "What should I do with a student who changes goals?",
        "answer": "Add a dated line to the goals row and keep the old goal. Topics from the old goal often still give good vocabulary."
      }
    ]
  },
  {
    "path": "/guides/ai-esl-lesson-generator-for-one-to-one-tutors",
    "title": "AI ESL Lesson Generator for One-to-One Tutors: What to Check",
    "description": "What a good AI ESL lesson generator for adult one-to-one tutors should give you, what you must still check by hand, and where every tool falls short.",
    "navLabel": "AI ESL Lesson Generator for One-to-One Tutors: What to Check",
    "h1": "AI ESL Lesson Generator for Adult One-to-One Tutors: What to Look For and What to Check",
    "intro": [
      "A good AI ESL lesson generator for adult one-to-one tutors gives you a complete, ready-to-teach conversation lesson at the right level for a named student, and ideally remembers what that student has already learned. Whatever you use, you still need to read the lesson before class: AI can drift above the level you asked for, and it cannot know your student."
    ],
    "sections": [
      {
        "heading": "A note on the words people search",
        "paragraphs": [
          "The phrase \"lesson plan generator\" is a common search term, and that is fine. A finished lesson you can open and teach is often more useful than a plan to turn into a lesson later. This page uses \"ready-to-teach lesson\" for that reason."
        ]
      },
      {
        "heading": "What to look for",
        "table": {
          "headers": [
            "Look for",
            "Why it matters",
            "How to test it"
          ],
          "rows": [
            [
              "A whole lesson, not one worksheet",
              "Stitching five outputs together takes the time you meant to save",
              "Ask for one lesson and see if it has warm-up, new words, reading, practice and discussion"
            ],
            [
              "Level control (A1 to C2)",
              "A reading text that is too hard turns the lesson into a dictionary exercise",
              "Read the text as your student and count the words you would have to explain"
            ],
            [
              "Adult, conversation-first content",
              "Check the questions suit adults",
              "Check the discussion questions: would a 40-year-old professional answer them?"
            ],
            [
              "Memory of the student (nice to have)",
              "Without it, you may re-teach words",
              "Make two lessons for the same student and see if the second avoids the first one's words"
            ],
            [
              "Something for the student after class",
              "Learning happens between lessons",
              "Look for a word list, flashcards or a PDF they can keep"
            ],
            [
              "Fits laptop and screen-sharing",
              "Check it fits your teaching screen",
              "Open it on your own teaching screen"
            ]
          ]
        }
      },
      {
        "heading": "What you must still check by hand",
        "steps": [
          "**The level.** The level an AI gives is a judgement, not an exact measure. Read the text and the instructions as your student would.",
          "**Facts and examples.** AI can state wrong facts or use odd examples. Check anything you are going to say as true.",
          "**Cultural fit.** A discussion question that works in one country can be awkward in another.",
          "**Sensitive topics.** Your student's real life (health, family, work worries) may need a different approach from what the tool wrote.",
          "**Words you have already taught.** If your tool has no memory, compare with your own notes."
        ],
        "after": [
          "Reading a finished lesson takes a few minutes. Treat that as the price of using AI, not a failure."
        ]
      },
      {
        "heading": "Honest limits of any tool",
        "bullets": [
          "It does not know your student's personality, only what you tell it.",
          "It cannot hear them speak, so the real level check is yours.",
          "A lesson is a starting point. The best part of a conversation lesson happens when you follow the student's answers away from the page.",
          "Free chatbots can make lessons too, but you carry the structure, the level checks and the word memory yourself. See [can you use ChatGPT for this, and what to check](/blog/can-you-use-chatgpt-to-plan-esl-lessons-what-to-check) and the [ChatGPT comparison](/compare/chatgpt)."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "You teach a B2 student who works in logistics. You ask a generator for a lesson on supplier delays. You read it in three minutes and find the reading uses two words you would have to explain, and one example about a company you know has closed. You swap those, and replace a general discussion question with \"Tell me about a delay that cost your team money.\" Next week you ask for another lesson for the same student and check that the five new words are different from last week's. The tool did the writing; you did the judging."
        ]
      },
      {
        "heading": "Free lesson to judge the quality yourself",
        "paragraphs": [
          "Open [Working Together Across Time Zones (B2)](/esl-lessons/b2/working-together-across-time-zones) and read it as your student would. It is free to open and teach. Browse the [free library](/esl-lessons) and see [how a PlanWise lesson is built](/how-it-works)."
        ]
      },
      {
        "heading": "Where PlanWise ESL fits",
        "paragraphs": [
          "PlanWise ESL is one such tool, built for one-to-one tutors on platforms such as Cambly, Preply and italki, and for private tutors. You type the student's first name, level and a topic, and a ready-to-teach lesson is ready in {{generationTime}}. After class you press \"We did this\" and the words join that student's list; later lessons avoid them as new and reuse some where they fit naturally. See [tutor pages](/for/online-tutors) and fair comparisons at [/compare](/compare). On cost: the free library stays free to open and teach, and after 10 December 2026 creating your own custom lessons needs Unlimited, which is {{price}} a month or {{yearlyPrice}} a year with a {{trial}} for new accounts ([pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "Can AI write a whole lesson I can teach without editing?",
        "answer": "Sometimes, but read it first. Treat the first read as a quick check, not a rewrite."
      },
      {
        "question": "Is AI good at adult conversation topics?",
        "answer": "It can be, if you give it the student's job and interests. Generic prompts give generic discussion."
      },
      {
        "question": "Does it matter which model is used?",
        "answer": "Less than the structure around it and how well it matches the level. Judge the output, not the label."
      },
      {
        "question": "Will students notice it is AI?",
        "answer": "Students care whether the lesson helps them talk. Be honest if asked, and make sure the questions are about them."
      }
    ]
  },
  {
    "path": "/guides/track-esl-student-progress-and-vocabulary-tools",
    "title": "Tool to Track an ESL Student's Progress and Vocabulary",
    "description": "Spreadsheet, notes app or a dedicated tool? Compare three ways to track an ESL student's progress and vocabulary, with honest limits for each.",
    "navLabel": "Tool to Track an ESL Student's Progress and Vocabulary",
    "h1": "App or Tool to Track an ESL Student's Progress and Vocabulary: Your Options",
    "intro": [
      "For a few students, a spreadsheet or a notes app is enough to track progress and vocabulary if you record a small amount in the same format after every lesson; a dedicated tool makes sense when you have many regular students and the upkeep costs more than it saves. No tool can judge speaking for you, so keep a few lines of your own about how the student sounds."
    ],
    "sections": [
      {
        "heading": "What \"progress\" and \"vocabulary\" mean here",
        "paragraphs": [
          "Track two kinds of information:"
        ],
        "bullets": [
          "**Vocabulary:** words and phrases you taught, and which ones the student later used on their own.",
          "**Progress:** things the student can now do (explain, disagree, tell a story), and how long and accurate their answers are. See [how to show a student progress over three months](/guides/show-conversation-student-progress-three-months) for a simple routine."
        ]
      },
      {
        "heading": "Option 1: A spreadsheet",
        "paragraphs": [
          "One tab per student with columns for date, topic, words taught, words used alone, next idea."
        ],
        "bullets": [
          "**Good:** free, searchable, easy to share a word list.",
          "**Limits:** you update it by hand, and with many students it gets heavy. Copying words into a second place (flashcards, a PDF) is more work."
        ]
      },
      {
        "heading": "Option 2: A notes app or document per student",
        "paragraphs": [
          "A page per student with the goal at the top and one dated line per lesson."
        ],
        "bullets": [
          "**Good:** quick to write after class, easy to add a short checklist.",
          "**Limits:** hard to search across students; word lists get buried in text."
        ]
      },
      {
        "heading": "Option 3: A dedicated tool",
        "paragraphs": [
          "Some tools store a student record for you. Look at four things before choosing one:"
        ],
        "steps": [
          "What exactly does it record (words, topics, scores, notes)?",
          "Does it record only what you confirm was taught, or guess?",
          "What does the student get to see?",
          "Can you export the data if you stop using it?"
        ],
        "after": [
          "PlanWise ESL stores a word list for each student once you press \"We did this\", and the student gets a private page with their lessons, words and flashcards, plus a downloadable vocabulary PDF ([student page](/student-experience)). PlanWise does not hear or score your student's speaking; keep that part yourself."
        ]
      },
      {
        "heading": "Comparing the options",
        "table": {
          "headers": [
            "Feature",
            "Spreadsheet",
            "Notes app",
            "Dedicated tool"
          ],
          "rows": [
            [
              "Setup",
              "10 minutes",
              "5 minutes",
              "Account and learning the tool"
            ],
            [
              "Upkeep per class",
              "{{generationTime}} by hand",
              "{{generationTime}} by hand",
              "Depends on the tool"
            ],
            [
              "Shows student a word list",
              "You share it",
              "You share it",
              "Varies by tool"
            ],
            [
              "Tracks speaking progress",
              "Only your notes",
              "Only your notes",
              "Only your notes"
            ],
            [
              "Suits",
              "A handful of students",
              "A handful of students",
              "Many regular students"
            ]
          ]
        }
      },
      {
        "heading": "Keep this part by hand, whatever you choose",
        "paragraphs": [
          "A two-line note after each class: one thing the student did better, one thing to work on. No software replaces your ear."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A tutor with six regulars starts with a spreadsheet. By the fourth week she is skipping updates on busy days. She decides to keep the \"better / work on\" lines in a notes page and move the vocabulary side to a tool that fills the word list after she presses a button. Her record shrinks from five columns to two lines per student, and she reads it in two minutes before class."
        ]
      },
      {
        "heading": "Free lesson to start a record",
        "paragraphs": [
          "Teach [Remote Work vs Working in an Office (B1)](/esl-lessons/b1/remote-work-vs-working-in-an-office) and log its words as your student's first row, whichever system you pick. See also [tracking topics and vocabulary for each student](/guides/track-topics-and-vocabulary-for-each-esl-student) and the [free library](/esl-lessons).",
          "If you try PlanWise ESL, know the rule: the free library stays free, but after 10 December 2026 making your own custom lessons needs Unlimited, at {{price}} a month or {{yearlyPrice}} a year with a {{trial}} for new accounts ([pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "Is a spreadsheet really enough?",
        "answer": "For a few students, yes. It stops working when you skip updates."
      },
      {
        "question": "Should students see their own word list?",
        "answer": "Many like to. Share words and topics, not your private notes."
      },
      {
        "question": "Can an app tell me the student's CEFR level?",
        "answer": "Treat any level a tool gives as a rough judgement, not an exact measurement."
      },
      {
        "question": "What data should I avoid storing?",
        "answer": "Keep notes to learning information. Avoid sensitive personal details, and follow your platform's rules and any privacy rules that apply to you."
      }
    ]
  },
  {
    "path": "/guides/business-english-role-play-scenarios-b2-c1",
    "title": "Business English Role-Play Scenarios for B2 and C1 Lessons",
    "description": "Eight business English role-play scenarios for B2 and C1 one-to-one lessons, how to run each in 15 minutes, and free lessons to build the language.",
    "navLabel": "Business English Role-Play Scenarios for B2 and C1 Lessons",
    "h1": "Business English Role-Play Scenarios for One-to-One Lessons (B2 and C1)",
    "intro": [
      "A good business role-play for a one-to-one lesson has a clear situation, a goal for each side and only a few minutes of preparation. You play the other person, and the student practises the exact phrases they will need at work."
    ],
    "sections": [
      {
        "heading": "How to run any role-play in 15 minutes",
        "steps": [
          "**Set the scene (2 minutes).** Who are you, where are you, what does each side want?",
          "**Pre-teach (3 minutes).** Give three to five phrases the student might use. Do not give a script.",
          "**Play it (5 minutes).** You stay in role. Do not correct while they speak; write errors down.",
          "**Feedback (3 minutes).** Replay two or three moments. Give a better phrase for each one.",
          "**Second go (2 minutes).** Run the hard part again with the improved phrases."
        ],
        "after": [
          "Playing one-to-one is an advantage: you can adjust the difficulty live by becoming more or less demanding."
        ],
        "howTo": true
      },
      {
        "heading": "Eight scenarios",
        "table": {
          "headers": [
            "#",
            "Level",
            "Scenario",
            "Your role",
            "Student's goal",
            "Free lesson to build the language"
          ],
          "rows": [
            [
              "1",
              "B2",
              "Asking for a raise or promotion",
              "Manager",
              "Make a case with reasons and examples",
              "[Asking for More](/esl-lessons/b2/asking-for-more-how-to-negotiate-a-salary-or-promotion)"
            ],
            [
              "2",
              "B2",
              "Introducing yourself at a conference",
              "A curious delegate",
              "Explain your work briefly and ask a follow-up",
              "[Networking at International Conferences](/esl-lessons/b2/networking-and-introducing-your-work-at-international-conferences)"
            ],
            [
              "3",
              "B2",
              "A call across time zones",
              "Colleague in another country",
              "Agree a time and a handover",
              "[Working Together Across Time Zones](/esl-lessons/b2/working-together-across-time-zones)"
            ],
            [
              "4",
              "B2",
              "A customer thinking of leaving",
              "Unhappy customer",
              "Listen, ask questions, offer a next step",
              "[Keeping Customers Happy](/esl-lessons/b2/keeping-customers-happy-saas-onboarding-retention-and-churn)"
            ],
            [
              "5",
              "B2",
              "Presenting monthly results",
              "A manager asking questions",
              "Explain figures and answer a challenge",
              "[Talking Money: Presenting Monthly Results](/esl-lessons/b2/talking-money-presenting-monthly-results)"
            ],
            [
              "6",
              "B2",
              "Giving feedback on someone's work",
              "Colleague who feels defensive",
              "Be direct and polite",
              "[Code Review Feedback](/esl-lessons/b2/code-review-feedback-say-it-well-take-it-well)"
            ],
            [
              "7",
              "C1",
              "Leading a client meeting",
              "A senior client with doubts",
              "Keep control, handle objections",
              "[Leading High-Stakes Client Meetings](/esl-lessons/c1/leading-high-stakes-client-meetings-in-english)"
            ],
            [
              "8",
              "C1",
              "Negotiating a contract clause",
              "Supplier's lawyer",
              "Push back, propose compromise",
              "[The Fine Print: Negotiating Contracts and SLAs](/esl-lessons/c1/the-fine-print-negotiating-contracts-and-slas)"
            ]
          ]
        },
        "after": [
          "These lessons are free to open and teach, and a good way to give the student the vocabulary and context before the role-play. They give vocabulary, a reading and discussion questions on the theme; the role-play itself is your own addition on top, so check each lesson on the page before you use it."
        ]
      },
      {
        "heading": "Making it harder or easier",
        "bullets": [
          "**Easier (B2):** give the student a one-line goal and three phrases; keep your role friendly.",
          "**Harder (C1):** add a complication halfway through (\"the budget has just been cut\") and ask for diplomatic language: *I take your point, however...*, *I would be inclined to...*",
          "**Make it real:** ask the student for the real situation they dread this month and use that."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A C1 student who manages vendors wants to push back on a service level. Scenario 8. You pre-teach: *we would need a commitment on...*, *that falls outside the scope*, *as a compromise...*. You play a firm supplier. In the first go the student agrees too quickly. In feedback you replay that moment and give *We would need to look at that more closely before agreeing*. In the second go they hold their position for a full minute. You note the three phrases in their record for next week's warm-up."
        ]
      },
      {
        "heading": "How a tool can help",
        "paragraphs": [
          "If your student's job is not covered by the eight lessons above, PlanWise ESL can make a ready-to-teach lesson on their own work situation in {{generationTime}}. Once you press \"We did this\", later lessons can reuse that student's earlier words where they fit naturally, which gives your next role-play some language to build on. See [how it works](/how-it-works) and the [free library by work topic](/esl-lessons/c1/topics/work). The library stays free; making your own custom lessons needs Unlimited after 10 December 2026, at {{price}} a month or {{yearlyPrice}} a year with a {{trial}} for new accounts ([pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "Should I correct mistakes during the role-play?",
        "answer": "Usually no. Note them and replay two or three afterwards. Stopping a student mid-sentence in a high-stakes scene breaks the confidence you are building."
      },
      {
        "question": "What if the student is shy about role-play?",
        "answer": "Start with a very short, low-stakes scene and play it yourself first so they hear a model."
      },
      {
        "question": "How many phrases should I pre-teach?",
        "answer": "Three to five. More than that and the role-play becomes a memory test."
      },
      {
        "question": "Do I need business experience to run these?",
        "answer": "No. Your job is to be a realistic listener, not an expert. Ask the student to explain things you do not know."
      }
    ]
  },
  {
    "path": "/guides/five-conversation-questions-for-adult-b1-students",
    "title": "Five Conversation Questions for Adult B1 Students",
    "description": "Five conversation questions for adult B1 students who work or study, plus what to do with each answer so the talk turns into learning.",
    "navLabel": "Five Conversation Questions for Adult B1 Students",
    "h1": "Five Conversation Questions for Adult B1 Students Who Work or Study (and What to Do With the Answers)",
    "intro": [
      "Good B1 questions ask for a personal choice, a reason and an example, so the student has to build a longer answer. The five questions below lean towards work and study, and two come from a free PlanWise ESL B1 lesson; what matters is what you do after the answer: note the words used, ask \"why?\", correct one error and bring one new word in."
    ],
    "sections": [
      {
        "heading": "The five questions",
        "paragraphs": [
          "Questions 1 and 3 are two of the discussion questions from the free lesson [Remote Work vs Working in an Office (B1)](/esl-lessons/b1/remote-work-vs-working-in-an-office), quoted as they appear on the live page on 4 December 2026. Questions 2, 4 and 5 are written for this page in the same shape. The lesson has more discussion questions on the same topic, so open it for the rest."
        ],
        "steps": [
          "\"Would you rather have a short commute or a bigger home far from work? Why?\"",
          "\"Would you rather work alone or in a team on a hard task? Why? Tell me about a time you did each.\"",
          "\"Do you prefer flexible hours or a fixed routine? What works best for you?\"",
          "\"What is one thing you learned recently, and how did you learn it?\"",
          "\"Which part of your week gives you the most energy? Give me an example.\""
        ],
        "after": [
          "They suit adults who work or study. For a student who does neither, change \"work\" to \"study\" or \"your day\", and keep the shape: a choice, a reason, an example."
        ]
      },
      {
        "heading": "What makes a B1 question work",
        "bullets": [
          "**A choice** (\"would you rather\", \"do you prefer\") gives the student something to say at once.",
          "**A reason** (\"why?\", \"what works best?\") pushes them past one word.",
          "**An example** (\"tell me about a time\") makes them use past tenses and detail."
        ]
      },
      {
        "heading": "What to do with each answer",
        "steps": [
          "**Listen for words.** Write down two or three words or phrases the student used well, and one they searched for.",
          "**Ask one follow-up.** \"Why?\", \"What happened next?\", \"What would be different if...?\" One follow-up usually doubles the answer.",
          "**Correct one thing.** Pick the one error that most affects understanding and give the correct form after they finish.",
          "**Give one new word.** Offer a better word for something they described clumsily, and ask them to use it in a new sentence.",
          "**Record it.** Add the new word and the error to your student notes so you can bring both back next week ([how to track words and topics](/guides/track-topics-and-vocabulary-for-each-esl-student))."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "You ask question 3: \"Do you prefer flexible hours or a fixed routine?\" The student says, \"Flexible, because I am more free.\" You ask \"Free to do what?\" She says, \"To do exercise in the morning.\" You give *flexible* and *flexibility* in a sentence and the correction \"more free\" to \"more freedom\". You ask her to make a sentence with *flexibility*, then you note it. The question took three minutes, produced two new words and one correction, and set up next week's warm-up."
        ]
      },
      {
        "heading": "Where to find more",
        "paragraphs": [
          "The same site has [conversation questions by topic](/conversation-questions), including [work](/conversation-questions/work) and [money](/conversation-questions/money), and [topic ideas by level](/guides/esl-conversation-topics-by-level). The [free library](/esl-lessons) has full lessons."
        ]
      },
      {
        "heading": "How a tool can help",
        "paragraphs": [
          "If you would rather not write questions yourself, PlanWise ESL builds a whole lesson, discussion questions included, around a named student's level and interests. When you press \"We did this\", that student's words are kept, so later questions can bring them back where they fit naturally. See [how it works](/how-it-works). Browsing the free library costs nothing; creating your own custom lessons needs Unlimited after 10 December 2026 ({{price}} a month or {{yearlyPrice}} a year, with a {{trial}} for new accounts, see [pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "Are these questions good for every adult?",
        "answer": "They work for most adults who study or work. Adapt any that feel too personal, and let the student pass on one."
      },
      {
        "question": "How many questions should I ask in a lesson?",
        "answer": "Fewer, followed up well. Three or four questions with follow-ups usually beat ten quick ones."
      },
      {
        "question": "What if the student answers in one word?",
        "answer": "Ask \"Why?\" or \"Can you give me an example?\" See [how to structure free-talk lessons](/guides/structure-free-talk-lessons)."
      },
      {
        "question": "Can I use these with a B2 student?",
        "answer": "Yes, but add a harder follow-up such as \"What would someone who disagrees say?\""
      }
    ]
  },
  {
    "path": "/guides/last-five-minutes-of-a-conversation-lesson",
    "title": "The Last 5 Minutes of a Lesson: Help Students Remember Words",
    "description": "A five-minute ending for conversation lessons: retell, use the new words, pick two to keep, and set one task, so students leave remembering more.",
    "navLabel": "The Last 5 Minutes of a Lesson: Help Students Remember Words",
    "h1": "What to Do in the Last 5 Minutes of a Conversation Lesson So the Student Remembers the New Words",
    "intro": [
      "Use the last five minutes to make the student produce the new words, not just hear them: ask them to retell the lesson in their own words, give them two words to keep, and set one very small task for before the next class. Ending on production rather than a recap by you means the student has to retrieve the words, which tutors generally find helps them stick."
    ],
    "sections": [
      {
        "heading": "A five-minute ending",
        "table": {
          "headers": [
            "Minute",
            "What you do",
            "What the student does"
          ],
          "rows": [
            [
              "0-1",
              "Ask \"What did we talk about today?\"",
              "Retells the topic in their own words"
            ],
            [
              "1-2",
              "Show the five words on screen with the meaning hidden",
              "Says what each means, or uses it in a sentence"
            ],
            [
              "2-3",
              "Ask them to choose two words they want to keep",
              "Chooses and says why"
            ],
            [
              "3-4",
              "Ask one last question that needs one of those words",
              "Answers using the word"
            ],
            [
              "4-5",
              "Give one task and say what happens next lesson",
              "Notes the task"
            ]
          ]
        }
      },
      {
        "heading": "Why production usually works better than recap",
        "paragraphs": [
          "If you summarise the lesson, you are the one doing the thinking. If the student has to say it, they practise the words and you can hear which ones are not yet secure. This is a matter of tutor experience, not a claim from a study."
        ]
      },
      {
        "heading": "Seven ideas to rotate",
        "steps": [
          "**Three-word story:** the student tells a short story using three of the new words.",
          "**One-minute summary:** the student gives a spoken summary of the reading or discussion.",
          "**Cover and recall:** hide the words and ask the student to recall as many as they can.",
          "**Your word, your example:** each word, one sentence about their own life.",
          "**Teach me:** the student explains one word to you as if you were a beginner.",
          "**Next-lesson hook:** ask what they would like to talk about next, using one of today's words.",
          "**Share the list:** send the words after class so they can look at them again."
        ],
        "after": [
          "Use two or three of these in rotation so the ending stays fresh."
        ]
      },
      {
        "heading": "Set a task that takes under five minutes",
        "paragraphs": [
          "Examples: \"Write one sentence for each of two words\", \"Use one new word in a message to a friend\", \"Look at the word list once tomorrow.\" Keep it small. A task students do is better than a task they plan to do."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A B1 lesson on commuting ends at 4:45. The tutor asks, \"What did we talk about?\" The student says, \"About going to work and traffic.\" The tutor shows the five words (*commute, rush hour, flexible, reliable, delay*) with meanings hidden. The student defines three and uses two. She picks *commute* and *delay* to keep. The tutor asks, \"What was the worst delay you have had?\" She answers with *delay* and *commute*. Task: write two sentences with those words. Next lesson will start with them."
        ]
      },
      {
        "heading": "Free lesson to try this on",
        "paragraphs": [
          "[Remote Work vs Working in an Office (B1)](/esl-lessons/b1/remote-work-vs-working-in-an-office) has five words and discussion questions you can use for the final minutes. See also [speaking warm-ups that bring back last week's words](/guides/speaking-warm-up-using-last-weeks-words), the other end of the same loop, and [30-minute lesson structure](/guides/30-minute-online-esl-conversation-lesson)."
        ]
      },
      {
        "heading": "How a tool can help",
        "paragraphs": [
          "Idea 7 (share the list) is easier when the list already exists. In PlanWise ESL each student has a private page, with no login, holding their lessons, words, spaced flashcards and a downloadable vocabulary PDF ([student page](/student-experience)). Press \"We did this\" after class and the words join their list; later lessons avoid them as new and reuse some where they fit naturally. More ideas in [what to give students after a lesson](/blog/what-to-give-adult-esl-students-after-an-online-lesson). The library stays free, and from 10 December 2026 your own custom lessons need Unlimited: {{price}} a month or {{yearlyPrice}} a year, with a {{trial}} for new accounts ([pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "What if the lesson overruns?",
        "answer": "Protect at least two minutes for \"choose two words and use one\". It is the part that matters most."
      },
      {
        "question": "Should I correct mistakes in the last five minutes?",
        "answer": "Mostly no. Keep it positive and note errors for next time."
      },
      {
        "question": "How many words should the student keep?",
        "answer": "Two is a realistic number. They can come back to the rest later."
      },
      {
        "question": "Does this work for shy students?",
        "answer": "Yes. Ask them to write the sentence first, then say it."
      }
    ]
  },
  {
    "path": "/guides/prepare-trial-lesson-in-10-minutes",
    "title": "How to Prepare a Trial Lesson in 10 Minutes",
    "description": "A 10-minute checklist for preparing a first trial lesson with an adult English student: what to find out, what to teach, and how to end the class.",
    "navLabel": "How to Prepare a Trial Lesson in 10 Minutes",
    "h1": "How to Prepare a Trial Lesson in 10 Minutes (a Checklist for an Adult Student)",
    "intro": [
      "You can prepare a good trial lesson in about ten minutes if you decide three things in advance: what you need to learn about the student, one topic that connects to their life, and how you will end the class with something they can see they gained. Keep the plan short, because a trial is also a test of whether you and the student click."
    ],
    "sections": [
      {
        "heading": "Related reading",
        "paragraphs": [
          "For how to turn a trial into regular bookings, read [how to run a Preply trial lesson that converts](/blog/how-to-run-preply-trial-lesson-that-converts) and the [Preply tutors](/for/preply-tutors) page."
        ]
      },
      {
        "heading": "Note on the word \"trial\"",
        "paragraphs": [
          "\"Trial lesson\" here means a student's first class with you. It is not the same as PlanWise ESL's {{trial}} for teachers."
        ]
      },
      {
        "heading": "The 10-minute checklist",
        "paragraphs": [
          "**Minutes 0 to 2: read what you know.** Read the student's profile or message. Write down: goal, level they claim, any topic they mention, and the time zone and length of the class.",
          "**Minutes 2 to 4: choose one topic.** Pick a topic close to what they wrote (their job, a move abroad, travel). If they wrote little, choose a broad one such as a typical day or a recent change in their life. The level you assume is a guess, so be ready to move up or down.",
          "**Minutes 4 to 6: write three questions at two levels.** One easy question, one medium, one harder. Start in the middle and adjust.",
          "**Minutes 6 to 8: prepare a small teachable moment.** Choose three to five words or phrases linked to the topic that you can teach in ten minutes. This is where the student feels that learning happened.",
          "**Minutes 8 to 10: plan the ending.** Decide the last three minutes: recap the words, give one thing to practise, and say what you would do next time. A student who leaves with a clear next step may be more likely to book again."
        ]
      },
      {
        "heading": "What to find out during the class",
        "bullets": [
          "Why they are learning English and when they need it by.",
          "What kind of lessons they have had before.",
          "How much they want you to correct.",
          "What they want to talk about next."
        ],
        "after": [
          "Write these in your notes straight afterwards ([what to record in two minutes](/guides/tutor-notes-after-preply-cambly-italki-lessons))."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A new student writes: \"B1, I work in sales, I want to speak with clients.\" You choose \"talking to clients\" as the topic. Your three questions: \"What do you do on a normal day?\" (easy), \"Tell me about a difficult client conversation.\" (medium), \"How do you build trust with a new client?\" (harder). You choose *follow up*, *reliable*, *deadline*, *negotiate* and *rapport* as the five words. You plan the end: recap the five words, ask the student to write one sentence with each before next time, and suggest next class starts with a role-play."
        ]
      },
      {
        "heading": "If you want a ready-made lesson",
        "paragraphs": [
          "A free lesson works well for a first class when you have little information: [Remote Work vs Working in an Office (B1)](/esl-lessons/b1/remote-work-vs-working-in-an-office). It has a warm-up, five words, a reading and discussion questions, and is free to open and teach. Browse more in the [free library](/esl-lessons) or by [level and topic](/guides/esl-conversation-topics-by-level)."
        ]
      },
      {
        "heading": "How a tool can help",
        "paragraphs": [
          "When a trial is booked at short notice, PlanWise ESL can do the topic and the questions for you: type the student's first name, level and topic and a ready-to-teach lesson is ready in {{generationTime}}. Read it before class and check the level yourself. A free library lesson costs nothing; making a custom lesson needs Unlimited after 10 December 2026, which is {{price}} a month or {{yearlyPrice}} a year with a {{trial}} for new accounts ([pricing](/pricing)). That free trial is for your account, not your student's trial class."
        ]
      }
    ],
    "faq": [
      {
        "question": "How long should I prepare for an unpaid or discounted trial?",
        "answer": "Keep it to the ten minutes above. Your real hourly rate matters, and a trial does not need a bespoke course."
      },
      {
        "question": "What if the student has no topic?",
        "answer": "Start with their day, their job or something recent, and let the lesson follow their answers."
      },
      {
        "question": "Should I correct a lot in a trial?",
        "answer": "Ask how much correction they like, then correct only the one or two errors that block understanding."
      },
      {
        "question": "How do I know the student's level?",
        "answer": "You will have a rough sense after the first five minutes of talking. It is a judgement, not an exact measure."
      }
    ]
  },
  {
    "path": "/guides/reuse-one-esl-lesson-with-several-students",
    "title": "Can You Reuse One Lesson With Several Students?",
    "description": "Yes, if you adapt it. Four quick swaps (words, reading, questions, examples) keep one lesson useful for several adult students without feeling copied.",
    "navLabel": "Can You Reuse One Lesson With Several Students?",
    "h1": "Can You Reuse One Lesson With Several Students? How to Adapt It in 5 Minutes",
    "intro": [
      "Yes, you can reuse one good lesson with several students, as long as you change the parts that make it theirs: the new words, the examples, and the discussion questions. Five minutes of adapting per student is usually enough, and it works best when the students are at a similar level."
    ],
    "sections": [
      {
        "heading": "What to keep and what to change",
        "paragraphs": [
          "A conversation lesson has a frame (warm-up, new words, reading, practice, discussion) and content (the topic, the words, the examples). Keep the frame. Change these four things."
        ],
        "table": {
          "headers": [
            "Part",
            "Keep or change?",
            "What to do"
          ],
          "rows": [
            [
              "Topic and reading",
              "Keep, if it suits the level",
              "Check the text is not too hard for the second student"
            ],
            [
              "New words",
              "Change per student",
              "Swap any word the student already knows; add one from their job or interests"
            ],
            [
              "Examples and sentence frames",
              "Change",
              "Rewrite two or three examples around the student's life"
            ],
            [
              "Discussion questions",
              "Change",
              "Replace at least two with questions about their own situation"
            ]
          ]
        }
      },
      {
        "heading": "Step by step",
        "steps": [
          "**Check the level fit.** Read the reading text as the second student. If a sentence would need explaining, simplify it or cut it. The level you give a student is your judgement, so trust what you see in class.",
          "**Check their known words.** Look at what you have already taught this student. Remove any of the five words they know and replace them with a word they will actually meet.",
          "**Rewrite two examples.** Put their job, city or hobby into the example sentences. Students pay more attention when the sentence is about them.",
          "**Swap two discussion questions.** Keep one question from the original and add two that ask about their own experience. Discussion is the heart of the lesson, so this is where reuse feels least copied.",
          "**Add one recall from last week.** Bring back two or three earlier words in the warm-up so the lesson builds on that student's history, not just the topic.",
          "**Note what you changed.** One line in the student's record: \"Used the commuting lesson; swapped 'rush hour' for 'hybrid'; added question about her new office.\" Next time you will not repeat it."
        ],
        "howTo": true
      },
      {
        "heading": "When not to reuse",
        "bullets": [
          "Two students who talk to each other or share a group chat, if they would notice the repeat.",
          "A lesson that depends on something personal the first student said.",
          "A student who has said they want something new every time. Ask them."
        ]
      },
      {
        "heading": "Worked example (an illustration, not real students)",
        "paragraphs": [
          "You teach a B2 lesson on working across time zones to a project manager on Monday. On Thursday a B2 engineer wants a similar topic. Reading text: kept. Words: the engineer already knows *deadline* and *schedule*, so you swap them for *hand over* and *on call*. Examples: you rewrite two around code releases. Discussion: you keep \"How do you decide when a meeting is worth the time difference?\" and add \"What is the most awkward time you have joined a call?\" and \"How does your team share progress when nobody is online?\" Adapting takes about five minutes, and each student gets a lesson that fits them."
        ]
      },
      {
        "heading": "Free lesson to adapt",
        "paragraphs": [
          "[Working Together Across Time Zones (B2)](/esl-lessons/b2/working-together-across-time-zones) is free to open and teach. It is a handy base for several office-based students. Browse more in the [free library](/esl-lessons) or by [work topic](/esl-lessons/b2/topics/work)."
        ]
      },
      {
        "heading": "How a tool can help",
        "paragraphs": [
          "With a record of each student's words, step 2 becomes a quick look instead of a memory test. In PlanWise ESL a student's word list grows each time you press \"We did this\", and new lessons avoid those words as new and reuse some where they fit naturally. There is also an \"Assign to Student\" option for saving a lesson to a student; see [how it works](/how-it-works) and the [online tutors page](/for/online-tutors). Library lessons stay free to reuse; making your own custom lessons needs Unlimited after 10 December 2026 ({{price}} a month or {{yearlyPrice}} a year, {{trial}} for new accounts, see [pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "Is it unfair to give two students the same lesson?",
        "answer": "No. Teachers reuse materials all the time. The unfair part would be giving a student a lesson that ignores what they already know, so adapt the words and questions."
      },
      {
        "question": "How different do two versions need to be?",
        "answer": "Different enough that the examples and questions are about the student. The frame can be identical."
      },
      {
        "question": "Can I reuse a lesson with a student a year later?",
        "answer": "Yes, and it can be useful. Ask which words they still remember, and treat the lesson as a revision."
      },
      {
        "question": "What about students at different levels?",
        "answer": "Change the reading first, then the sentence frames. If the gap is more than a level, find a different lesson instead of rewriting everything."
      }
    ]
  },
  {
    "path": "/guides/show-conversation-student-progress-three-months",
    "title": "How to Show a Conversation Student They Are Making Progress",
    "description": "Conversation progress is hard to see. Five simple checks you can run every few weeks, plus what to change when a student feels stuck.",
    "navLabel": "How to Show a Conversation Student They Are Making Progress",
    "h1": "How to Show a Conversation Student They Are Making Progress (and What to Do at a Plateau)",
    "intro": [
      "Conversation progress is hard to see because the student never gets a score, so you have to make it visible: keep a day-one speaking sample, a running list of words they now use on their own, and a short \"can do\" list, then show them the comparison every four weeks. If they stall, change the kind of challenge (longer answers, sharper words, harder topics) rather than repeating the same lessons at the same level."
    ],
    "sections": [
      {
        "heading": "Why students feel stuck",
        "paragraphs": [
          "An adult who has talked with you for two months does not remember how hard the first lesson was. Progress in speaking is real but gradual, and the student only feels today's difficulty. Your job is to keep the evidence."
        ]
      },
      {
        "heading": "Five checks that make progress visible",
        "steps": [
          "**A day-one answer.** In lesson one, ask one open question (for example \"Tell me about your week\") and note, in your own words, how long they spoke and where they paused. If you want to record audio, ask permission first and follow your platform's rules on recording.",
          "**A \"can do\" list.** Write five concrete things, such as \"can explain my job to a stranger\" or \"can disagree politely in a meeting\". Tick them off with a date. The level you give them (B1, B2) is your judgement, so keep the can-do list as the main evidence.",
          "**Words used, not words taught.** Each lesson, note two or three earlier words the student used without being prompted. This is stronger proof than a list of words you taught.",
          "**Answer length.** Count roughly how many sentences they give to a discussion question now compared with week one. Longer, linked answers are a visible sign.",
          "**The repeat question.** At week four, eight and twelve, ask the day-one question again. Compare the answers side by side. Students may notice the difference themselves."
        ]
      },
      {
        "heading": "Show it in two minutes",
        "paragraphs": [
          "Every four weeks, spend the last two minutes of a lesson on the review:"
        ],
        "bullets": [
          "Read the can-do ticks.",
          "Show the three to five words they have started to use alone.",
          "Ask the day-one question again.",
          "Ask: \"What was hard this month, and what do you want next month?\""
        ],
        "after": [
          "This may also give the student a reason to keep booking, because they can see the direction."
        ]
      },
      {
        "heading": "What to do at a plateau",
        "paragraphs": [
          "A plateau usually feels like \"I understand but I cannot say it better.\" Tutors often describe this around the move from B1 to B2, though every student is different. Try one change at a time for three or four lessons:"
        ],
        "bullets": [
          "**Push precision.** Instead of \"good\", ask for \"reliable\" or \"convenient\". Pick words they would genuinely use this week.",
          "**Ask for longer answers.** Give a rule: every answer needs a reason and an example.",
          "**Raise the topic difficulty.** Move from describing to comparing two sides, then to qualifying an opinion.",
          "**Reduce your talking.** Plateaus often hide in lessons where the tutor does most of the speaking.",
          "**Fix one repeated error.** Choose one pattern (for example articles or past tense) and correct only that for two weeks."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A B1 student has studied with you for ten weeks and says, \"I think I am not improving.\" You open your notes. Week one: the day-one answer was four short sentences with long pauses. Week ten: the same question gets a two-minute answer with a reason and an example. The can-do list shows three ticks out of five. The words-used list has \"deadline\", \"flexible\" and \"productive\" used without prompting. You show her both answers. She agrees she has improved, and says what she still wants: sounding less formal. That becomes next month's focus."
        ]
      },
      {
        "heading": "Free lesson to try at a plateau",
        "paragraphs": [
          "A free B2 lesson that asks for opinions with reasons: [Asking for More: How to Negotiate a Salary or Promotion](/esl-lessons/b2/asking-for-more-how-to-negotiate-a-salary-or-promotion). Use it to test whether the student can give a reasoned, longer answer. More in the [free library](/esl-lessons) and [CEFR levels explained](/guides/cefr-levels-explained)."
        ]
      },
      {
        "heading": "How a tool can help",
        "paragraphs": [
          "Once you press \"We did this\", PlanWise ESL adds the lesson's words to that student's list, so the \"words taught\" part of your record is already written when you open it, and later lessons reuse old words where they fit naturally. PlanWise does not hear or score your student's speaking; the day-one answer and the can-do list stay yours. See [student memory in a real four-lesson example](/compare/student-memory-proof) and the [student page](/student-experience). To be clear about cost: the free library stays free, and after 10 December 2026 creating your own custom lessons needs Unlimited ({{price}} a month or {{yearlyPrice}} a year, with a {{trial}} for new accounts, see [pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "How often should I review progress with a student?",
        "answer": "Every four weeks is a workable rhythm, plus a quick look whenever the student says they feel stuck."
      },
      {
        "question": "Can I give a student a CEFR level as proof of progress?",
        "answer": "Treat any level as your rough judgement, not an exact measure. Concrete things they can now do are more convincing than a letter and number."
      },
      {
        "question": "What if the student has no clear goal?",
        "answer": "Ask for one small goal for the next month, such as \"talk about my weekend without stopping\". Small goals are easy to tick off."
      },
      {
        "question": "Is a plateau my fault?",
        "answer": "Not necessarily. It is a sign that the current lessons are too comfortable. Change the challenge, then check again after a few lessons."
      }
    ]
  },
  {
    "path": "/guides/tutor-notes-after-preply-cambly-italki-lessons",
    "title": "Tutor Notes for Preply, Cambly and italki Lessons",
    "description": "What to write down after each Preply, Cambly or italki lesson in two minutes: five lines that make the next class easier. Follow your platform's rules.",
    "navLabel": "Tutor Notes for Preply, Cambly and italki Lessons",
    "h1": "Tutor Notes for Preply, Cambly and italki Lessons: What to Record in 2 Minutes",
    "intro": [
      "After each class, write five short lines: what you taught, which words the student used well, one mistake to fix, what they said they would like next, and a one-line plan for the next lesson. It takes about two minutes straight after class and saves much longer next time, as long as you follow your platform's rules about notes, student data and materials."
    ],
    "sections": [
      {
        "heading": "Check your platform's rules first",
        "paragraphs": [
          "Preply, Cambly and italki each have their own terms for tutors, including what you may keep, share and use outside the platform. This page does not tell you what any platform allows. Read the current rules on your platform before you decide where notes live and what goes in them. As a general habit, keep notes to learning information (topics, words, errors) and leave out sensitive personal details."
        ]
      },
      {
        "heading": "The five lines",
        "steps": [
          "**Taught:** topic and the five or so words or phrases you taught.",
          "**Used well:** one or two words or structures the student produced on their own.",
          "**Fix next:** one error pattern, not a list.",
          "**Student wants:** anything they said about goals, worries or interests.",
          "**Next lesson:** a one-line idea (\"start with last week's words, then talk about the new office\")."
        ],
        "after": [
          "Write them as short phrases. You are writing for yourself in two days' time."
        ]
      },
      {
        "heading": "Where to keep the notes",
        "bullets": [
          "A spreadsheet tab per student.",
          "A notes page per student.",
          "A tool that holds a student record."
        ],
        "after": [
          "All three work. Pick the one you will actually open before class. See [tracking vocabulary and progress: your options](/guides/track-esl-student-progress-and-vocabulary-tools) for a comparison."
        ]
      },
      {
        "heading": "Cambly, Preply and italki: different rhythms",
        "paragraphs": [
          "Whichever platform you use, some students come once and some become regulars. For a one-off student, you may only need two lines (topic and one thing to improve). For a regular, use all five. Do not invest in detailed notes for a student you may never see again."
        ]
      },
      {
        "heading": "A 2-minute routine",
        "steps": [
          "**Immediately after class (30 seconds):** write the \"taught\" line while it is fresh.",
          "**Next 60 seconds:** add used well, fix next, student wants.",
          "**Last 30 seconds:** one-line plan for the next lesson.",
          "If you teach back to back, leave notes until a break, but do not leave them until the end of the day."
        ],
        "howTo": true
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "After a B1 conversation class about commuting, the tutor writes:"
        ],
        "bullets": [
          "Taught: commuting; *commute, rush hour, flexible, reliable, delay*",
          "Used well: \"reliable\" in own sentence",
          "Fix next: past simple of irregular verbs (went, took)",
          "Student wants: to talk about a job interview next month",
          "Next lesson: warm-up with *commute* and *delay*, then interview small talk"
        ],
        "after": [
          "Next week the tutor reads these five lines in under two minutes and knows exactly where to start."
        ]
      },
      {
        "heading": "Free lesson to practise the habit",
        "paragraphs": [
          "Teach [Remote Work vs Working in an Office (B1)](/esl-lessons/b1/remote-work-vs-working-in-an-office), then write the five lines straight after. More ideas: [stop wasting time preparing Cambly, italki and Preply lessons](/blog/stop-wasting-time-preparing-cambly-italki-preply-lessons) and [what to give adult students after a lesson](/blog/what-to-give-adult-esl-students-after-an-online-lesson)."
        ]
      },
      {
        "heading": "How a tool can help",
        "paragraphs": [
          "PlanWise ESL can cover line 1: press \"We did this\" and the lesson's words go on that student's list, and later lessons avoid them as new and reuse some where they fit naturally. Lines 2 to 4 (\"used well\", \"fix next\", \"student wants\") are yours, because PlanWise does not hear or score your student's speaking. It is built for tutors on platforms such as Cambly, Preply and italki ([Preply tutors](/for/preply-tutors), [italki tutors](/for/italki-tutors)); check your platform's rules on outside tools. Library lessons are free, and from 10 December 2026 custom lessons need Unlimited, which is {{price}} a month or {{yearlyPrice}} a year with a {{trial}} for new accounts ([pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "Can I keep notes on students from a platform?",
        "answer": "Check the current rules and privacy terms of the platform you teach on, and of your country. This page cannot say."
      },
      {
        "question": "How long should notes be?",
        "answer": "Five short lines. If you cannot read them in two minutes, they are too long."
      },
      {
        "question": "Should I share notes with the student?",
        "answer": "Share the words and topics. Keep your own comments on their mistakes in your own words, kind and short."
      },
      {
        "question": "What about a student I only teach once?",
        "answer": "Two lines are enough: topic, and one thing to improve if they come back."
      }
    ]
  },
  {
    "path": "/guides/vocabulary-tracker-for-online-english-tutors",
    "title": "Vocabulary Tracker for Online English Tutors",
    "description": "How to keep a per-student word list and review it so words come back at the right time. Plain-English spaced review, with a free tracker layout.",
    "navLabel": "Vocabulary Tracker for Online English Tutors",
    "h1": "Vocabulary Tracker for Online English Tutors: A Simple Per-Student Word List and Review Routine",
    "intro": [
      "A vocabulary tracker for an online English tutor is a short list per student of the words you taught, the date, and whether the student has used each word on their own. Review those words at growing gaps (the next lesson, a few days later, then a week or more) instead of all at once; that growing-gap routine is what \"spaced review\" means."
    ],
    "sections": [
      {
        "heading": "What to put in the tracker",
        "table": {
          "headers": [
            "Word",
            "Date taught",
            "Example sentence (student's own)",
            "Used alone?",
            "Next review"
          ],
          "rows": [
            [
              "deadline",
              "5 Nov",
              "\"My deadline is Friday.\"",
              "Yes, 12 Nov",
              "3 Dec"
            ],
            [
              "push back",
              "5 Nov",
              "",
              "Not yet",
              "Next lesson"
            ]
          ]
        },
        "after": [
          "Keep five columns. The two that matter most are **the student's own sentence** (not yours) and **used alone?** A word is not \"learned\" because you taught it; it is learned when the student produces it unprompted."
        ]
      },
      {
        "heading": "Spaced review in plain words",
        "paragraphs": [
          "Spaced review means you see a word again after a gap, and you make the gap longer each time that the student remembers it. Instead of repeating a word five times in one lesson, you meet it today, then in a few days, then next week, then later. If the student forgets it, you shorten the gap again.",
          "You do not need a formula. A simple version:"
        ],
        "bullets": [
          "**Same lesson:** use the word in the discussion at the end.",
          "**Next lesson:** bring it back in the warm-up.",
          "**A week or two later:** use it in a sentence or short role-play.",
          "**A month later:** a quick check at the start of a lesson."
        ],
        "after": [
          "(PlanWise ESL's student flashcards use gaps of 1, 3, 7, 14 and 30 days; any similar pattern will do for a by-hand tracker.)"
        ]
      },
      {
        "heading": "A two-minute review routine",
        "steps": [
          "Before class, look at words with \"Not yet\" or a review date of today.",
          "Pick three and use them in the warm-up question (for example, \"Did you have a deadline this week?\").",
          "During the lesson, listen for them in the student's own sentences.",
          "After class, update the \"used alone?\" column and set the next review date."
        ],
        "howTo": true
      },
      {
        "heading": "Limits of a hand-kept tracker",
        "bullets": [
          "It depends on you updating it after every class.",
          "It cannot remind the student between lessons unless you send the words yourself.",
          "It will not tell you if a word was easy or hard unless you note it."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A B1 student learns five words on Monday: *deadline*, *workload*, *flexible*, *productive*, *distraction*. Next lesson you start with \"Tell me about your workload this week\", and she uses *workload* correctly but not *distraction*. You mark *workload* \"used alone\" and set a review for a week later; *distraction* stays at \"next lesson\". Eight days later you ask a question that needs *distraction* and she gets it right. After a month, the list shows which words are really hers."
        ]
      },
      {
        "heading": "Where a tool helps",
        "paragraphs": [
          "PlanWise ESL can keep the first three columns for you. Press \"We did this\" after class and the lesson's words join that student's list; new lessons avoid those words as new and reuse some where they fit naturally. Between classes the student has private flashcards and a downloadable vocabulary PDF, and words they mark \"Not yet\" in their flashcards are fed into their next lesson ([student page](/student-experience); [how this works in four lessons](/compare/student-memory-proof)). PlanWise does not hear or score your student's speaking; keep that part yourself, including the \"used alone?\" column. The free library stays free, and after 10 December 2026 creating your own custom lessons needs Unlimited ({{price}} a month or {{yearlyPrice}} a year, with a {{trial}} for new accounts, see [pricing](/pricing))."
        ]
      },
      {
        "heading": "Free lesson to start a tracker",
        "paragraphs": [
          "[Remote Work vs Working in an Office (B1)](/esl-lessons/b1/remote-work-vs-working-in-an-office) teaches five words you can use as your first rows. For the wider question of why students forget between lessons, see [how to stop students forgetting vocabulary](/blog/how-to-stop-esl-students-forgetting-vocabulary-between-lessons); this page is only the tracker layout and review routine."
        ]
      }
    ],
    "faq": [
      {
        "question": "How many words should I track per lesson?",
        "answer": "The five or so you taught on purpose. See [how many new words a conversation lesson should teach](/blog/how-many-new-words-should-an-esl-conversation-lesson-teach)."
      },
      {
        "question": "Do I need an app for spaced review?",
        "answer": "No. A date column and a habit of checking it before class is enough."
      },
      {
        "question": "What if the student forgets a word completely?",
        "answer": "Teach it again with a new example and shorten the gap."
      },
      {
        "question": "Should students keep their own list?",
        "answer": "It can help. Ask the student to write their own sentence for each word."
      }
    ]
  },
  {
    "path": "/guides/zero-prep-activities-for-online-tutors",
    "title": "Zero-Prep Activities for Online Tutors (5 to 10 Minutes)",
    "description": "Five zero-prep activities for one-to-one online tutors, each 5 to 10 minutes, needing no materials, most using words and topics from your student's life.",
    "navLabel": "Zero-Prep Activities for Online Tutors",
    "h1": "Zero-Prep Activities for Online Tutors: 5 to 10 Minute Fillers That Use Your Student's Words",
    "intro": [
      "When you have no time to prepare, use an activity that runs on the student's own language: their last lesson's words, their day, or a photo from your screen. Pick one of the five below, set a timer, and finish by writing three useful phrases in the chat so the filler leaves something behind."
    ],
    "sections": [
      {
        "heading": "How this page is different",
        "paragraphs": [
          "[Structure free-talk lessons](/guides/structure-free-talk-lessons) covers a whole unplanned lesson. [Prepare a trial lesson in 10 minutes](/guides/prepare-trial-lesson-in-10-minutes) covers a first class. This page is for the small gaps: the first ten minutes, a class that finishes early, or a student who arrives with nothing to say."
        ]
      },
      {
        "heading": "Five activities that need no materials",
        "paragraphs": [
          "**1. The word-bank interview (5 to 8 minutes).** Open your notes from the last class and pick three words the student met. Ask three questions, each needing one word: \"When did you last feel *overwhelmed*?\" The student answers in full sentences. If they avoid a word, move on and try it again at the end.",
          "**2. Two truths and a stretch (5 to 10 minutes).** The student tells you three statements about their week: two true, one invented. You guess which is invented and ask follow-up questions. It produces past tenses, details and natural questions from you, and needs nothing but a topic from their life.",
          "**3. One image, ten questions (8 to 10 minutes).** Share any photo from your own screen: a street, a kitchen, a market. Start with what they see, then ask what happened just before the photo, what the people are thinking, and what they would do there. This moves from description (easier) to speculation (harder) without a script.",
          "**4. The 60-second talk (5 to 8 minutes).** Give a topic from the last lesson or the student's work. They talk for 60 seconds while you note errors and good phrases. Then ask one follow-up question and let them try the same talk again with the best phrases added. The second attempt can be smoother, and the student can hear the difference.",
          "**5. Explain it to me (8 to 10 minutes).** Ask the student to teach you something from their job, hobby or city: how to make a dish, how a process works, how to get around. You play the beginner and ask for clarification. The student has to find the words, and you hear which ones they lack."
        ]
      },
      {
        "heading": "How to end any filler",
        "paragraphs": [
          "Spend the last two minutes on what was useful. Write three phrases or words from the conversation in the chat, one of which you supplied. Ask the student to say each in a new sentence. Copy the three into your notes so next time you can start from them ([what to record in two minutes](/guides/tutor-notes-after-preply-cambly-italki-lessons))."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A B1 student joins a class and you have five minutes before it starts. Your notes from last week say the words were *deadline*, *workload* and *delegate*. You run activity 1. \"Tell me about a time you had a tight *deadline*.\" \"What happens when your *workload* is too heavy?\" \"Is it easy for you to *delegate*?\" The student answers the first two well and hesitates on the third, which tells you that *delegate* needs another go. In the last two minutes you write \"I'd rather delegate than work late\" in the chat and ask for two new sentences with it."
        ]
      },
      {
        "heading": "Make a filler safer",
        "bullets": [
          "Keep one activity per class so it feels like a choice, not a scramble.",
          "Write the student's best sentence on screen as they say it. It shows you listened and gives them something to copy.",
          "If the student seems tired, choose activity 2 or 3, which ask for less accuracy.",
          "Do not correct every error. Pick one that blocks meaning."
        ]
      },
      {
        "heading": "From the classroom",
        "paragraphs": [
          "Keep a short list of your five fillers somewhere you can reach in one click, and keep the student's last three words next to it. A tutor with the list and the words can start within thirty seconds. A filler can work best when the student has already met the words at least once, because you are asking them to use something rather than guess."
        ]
      },
      {
        "heading": "Already have a lesson? Use a library lesson",
        "paragraphs": [
          "A free lesson makes a good back-up when you want more than a filler: [Small Talk That Goes Somewhere (B2)](/esl-lessons/b2/small-talk-that-goes-somewhere-moving-beyond-how-are-you). Browse more in the [free library](/esl-lessons)."
        ]
      },
      {
        "heading": "Where a tool can help",
        "paragraphs": [
          "PlanWise ESL keeps each student's word list once you press \"We did this\" after class, so the words for activity 1 are already in front of you. The free library stays free; creating new custom lessons needs Unlimited ({{price}} a month or {{yearlyPrice}} a year, with a {{trial}} for new accounts; see [pricing](/pricing)). Old words appear in new lessons only where they fit naturally."
        ]
      }
    ],
    "faq": [
      {
        "question": "Which activity suits a B1 student?",
        "answer": "Activities 1, 3 and 4 work well at B1. Use 5 for B2 and above."
      },
      {
        "question": "What if the student wants grammar?",
        "answer": "Take a mistake from the filler and spend two minutes on it. Fix one thing, not five."
      },
      {
        "question": "How long should a filler be?",
        "answer": "Five to ten minutes. Longer than that and it becomes the lesson, so choose a topic you can sustain."
      },
      {
        "question": "Can I use these with a beginner?",
        "answer": "Yes, with shorter answers: choose activity 3 and ask only what they can see."
      }
    ]
  },
  {
    "path": "/guides/simplify-news-article-to-b1-for-conversation-lesson",
    "title": "How to Simplify a News Article to B1 for a Conversation Lesson",
    "description": "How a one-to-one tutor can turn a news article into a B1 reading for a conversation lesson: what to cut, what to keep and how to check the level.",
    "navLabel": "How to Simplify a News Article to B1 for a Conversation Lesson",
    "h1": "How to Simplify a News Article to B1 for a Conversation Lesson",
    "intro": [
      "To simplify a news article to B1, cut it to about 150 to 250 words, keep the who, what, where and why, replace rare words with common ones, and keep three to five useful words for the student to learn. Then check the result yourself, because any tool or chatbot can drift above or below the level you asked for."
    ],
    "sections": [
      {
        "heading": "Why bother",
        "paragraphs": [
          "A real article is a good start for adult conversation because the student has opinions about it. The problem is that most news is written for native readers, with long sentences, idioms and background knowledge. A B1 student can often follow the story but not the sentences."
        ]
      },
      {
        "heading": "Steps",
        "paragraphs": [
          "**1. Choose a story that already suits conversation.** Pick something with a clear human angle and a question the student can answer from experience: a new rule, a change at work, a local event. Avoid stories that need a lot of political background.",
          "**2. Cut to the core.** Keep the headline idea and one or two supporting facts. Remove quotes from officials, statistics lists and side stories. Aim for 150 to 250 words as a rough guide for B1.",
          "**3. Shorten the sentences.** Split long sentences in two. Aim for one main idea per sentence. Move the subject and verb to the front, and change passive forms to active where it is natural (\"The council has approved the plan\" rather than \"The plan has been approved\").",
          "**4. Swap rare words, keep useful ones.** Replace low-frequency words the student does not need with simpler ones. Keep three to five words that are useful beyond this story, and note them. These are what you will teach before reading.",
          "**5. Check with a quick read-through.** Read it aloud once. If you stumble, the student will. Use a word-frequency or readability tool if you like, but treat the result as a rough guide only: B1 is a judgement, not an exact measure ([CEFR levels explained](/guides/cefr-levels-explained)).",
          "**6. Add three questions at two levels.** One about the facts (so the student shows they understood), one about their own life, and one that asks for an opinion."
        ]
      },
      {
        "heading": "Where to find already-levelled news",
        "paragraphs": [
          "If you would rather not simplify yourself, some sites publish news at set levels. [Breaking News English](https://breakingnewsenglish.com/) lists lessons with levels 0 to 6 and a free printable mini-lesson for each story (checked 5 Dec 2026). Use its texts as published: its [copyright page](https://breakingnewsenglish.com/copyright.html) does not allow cutting and pasting its materials to make different versions, nor posting them elsewhere online, so do not simplify Breaking News English texts yourself. Simplify only texts you are allowed to adapt. See also the [fair comparison with Breaking News English](/compare/breaking-news-english)."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real story or student)",
        "paragraphs": [
          "Original: \"Local authorities announced yesterday that a controversial scheme to ban cars from the city centre on Sundays, which had been the subject of lengthy consultation, would go ahead from next spring despite objections from some traders.\"",
          "B1 version: \"The city will ban cars from the centre on Sundays from next spring. Some traders are unhappy. They say they will lose customers. The city says the centre will be cleaner and quieter.\"",
          "Words to teach first (all in the B1 text): *ban*, *traders*, *lose customers*. Questions: \"What will happen from next spring?\" (facts), \"Is there a street in your city with no cars?\" (life), \"Would you support this idea? Why?\" (opinion)."
        ]
      },
      {
        "heading": "Check for drift",
        "paragraphs": [
          "If you use a chatbot to simplify, give it the target word count and ask for the list of words it kept. Then read the result with the student in mind. Texts can drift above the level you asked for, especially in sentence length and idioms."
        ]
      },
      {
        "heading": "From the classroom",
        "paragraphs": [
          "Do the reading in the lesson, not before it. Share your screen, read the first sentence together, then let the student read the rest alone for 90 seconds and tell you the story in their own words. Their retelling shows you the true level faster than a comprehension quiz, and you can note which words they avoided."
        ]
      },
      {
        "heading": "If you want a ready-made lesson",
        "paragraphs": [
          "A free library lesson at B1 on a current-affairs style theme: [Robots at Work: Friends or Rivals? (B1)](/esl-lessons/b1/robots-at-work-friends-or-rivals). Browse more by [level and topic](/guides/esl-conversation-topics-by-level)."
        ]
      },
      {
        "heading": "Where a tool can help",
        "paragraphs": [
          "PlanWise ESL writes the reading at the level you choose, using five words for the student's lesson, and keeps that student's words once you press \"We did this\". It is not a news tool: it creates a topic-based lesson, not a simplified copy of an article. The free library stays free; new custom lessons need Unlimited ({{price}} a month or {{yearlyPrice}} a year; {{trial}} for new accounts; [pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "How long should a B1 reading be?",
        "answer": "About 150 to 250 words is a rough guide for a conversation lesson."
      },
      {
        "question": "Can I copy an article and simplify it?",
        "answer": "Check the source's terms. Many news sites restrict republishing, so use it with one student on screen and do not post the simplified version."
      },
      {
        "question": "Do I need to teach all the hard words?",
        "answer": "No. Choose three to five, replace the rest."
      },
      {
        "question": "What if the student wants the real article?",
        "answer": "Read the simplified version first, then show a paragraph of the original as a stretch."
      }
    ]
  },
  {
    "path": "/guides/teach-job-interview-english-online-b1-c1",
    "title": "How to Teach Job-Interview English Online (B1 to C1)",
    "description": "A one-to-one tutor's guide to teaching job-interview English online at B1 to C1: what to practise, a four-step routine and a worked example.",
    "navLabel": "How to Teach Job-Interview English Online",
    "h1": "How to Teach Job-Interview English Online (B1 to C1)",
    "intro": [
      "Teach job-interview English as a short series, not one class: gather the student's real role and questions, practise five common question types, and rehearse out loud with feedback each time. At B1 aim for clear, simple answers; at B2 and C1 add structure, examples and tact."
    ],
    "sections": [
      {
        "heading": "Before you start",
        "paragraphs": [
          "Ask for the job description or the type of role, the interview format (video, panel, phone), and the date. Ask what the student fears most. Write the answers in your notes so each lesson builds on them."
        ]
      },
      {
        "heading": "Five common question types to practise",
        "steps": [
          "**\"Tell me about yourself.\"** A 60-second answer: present role, past experience, why this job.",
          "**Experience questions.** \"Tell me about a project you led.\" Needs past tenses and sequence words.",
          "**Strengths and weaknesses.** Needs honest, positive framing, not a rehearsed cliché.",
          "**Behavioural questions.** \"Tell me about a time you disagreed with a colleague.\" The STAR method (situation, task, action, result) gives B2 and C1 students a shape.",
          "**Their questions at the end.** Some students have none ready. Teach three."
        ]
      },
      {
        "heading": "A four-step routine for each lesson",
        "paragraphs": [
          "**Step 1: Frame (3 minutes).** Say which question type you will cover and what a good answer sounds like.",
          "**Step 2: Model (5 minutes).** Show a short example answer and ask what makes it work. Highlight three phrases the student can borrow.",
          "**Step 3: Rehearse (15 minutes).** The student answers aloud. Interrupt as a real interviewer would, with one follow-up question. Record the answer if the student agrees.",
          "**Step 4: Refine (7 minutes).** Replay or note down three things: a phrase to keep, an error to fix and an idea to add. Ask for a second attempt."
        ]
      },
      {
        "heading": "Level differences",
        "table": {
          "headers": [
            "Level",
            "Aim",
            "Typical help"
          ],
          "rows": [
            [
              "B1",
              "Clear, simple, correct",
              "Sentence starters (\"In my last job I was responsible for...\"), short answers of 30 to 45 seconds"
            ],
            [
              "B2",
              "Structured, with an example",
              "STAR shape, linking words, one detail per answer"
            ],
            [
              "C1",
              "Confident, tactful, natural",
              "Hedging (\"I'd say my main area to develop is...\"), handling tough or unexpected questions"
            ]
          ]
        },
        "after": [
          "These are a judgement, not an exact measure; see [CEFR levels explained](/guides/cefr-levels-explained)."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A B2 student is applying for a project manager role. Question: \"Tell me about a time a project went wrong.\" Student: \"We had a big problem in my last project.\" You ask for structure. Second version: \"Last year, our team was building a new payment system (situation). I was responsible for the timeline (task). When a supplier was late, I rearranged the tasks and told the client straight away (action). We delivered one week late, and the client kept working with us (result).\" You note the phrases *I was responsible for*, *straight away* and *rearranged*, and ask for the same answer about a different project."
        ]
      },
      {
        "heading": "If you want a ready-made lesson",
        "paragraphs": [
          "A free lesson to screen-share at B1: [Getting Ready for an English Job Interview](/esl-lessons/b1/getting-ready-for-an-english-job-interview). The library has more interview topics at other levels; browse the [work topic](/esl-lessons/topics/work) or the [free library](/esl-lessons).",
          "For role-play practice with colleagues rather than interviewers, see [business English role-play scenarios at B2 and C1](/guides/business-english-role-play-scenarios-b2-c1)."
        ]
      },
      {
        "heading": "From the classroom",
        "paragraphs": [
          "Play the interviewer with your camera on and the student's answer unscripted. Do not interrupt at the first error: let them finish, then give two points only, one about language and one about content. Two points are easier to act on than six. End by asking them to say the best answer once more without notes, so they leave with a version they have said aloud."
        ]
      },
      {
        "heading": "Where a tool can help",
        "paragraphs": [
          "PlanWise ESL can make a custom interview lesson for a named student, using their role and level, and keep the words they learn once you press \"We did this\", so later lessons can bring them back where they fit naturally. The free library stays free. Creating new custom lessons needs Unlimited ({{price}} a month or {{yearlyPrice}} a year, with a {{trial}} for new accounts) ([pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "How many lessons should I give for interview practice?",
        "answer": "Three to five is a common shape: self-introduction, experience, behavioural, their questions, then a full mock interview. Adjust to the date of the interview."
      },
      {
        "question": "Should I teach a script?",
        "answer": "Teach structures and phrases, not word-for-word scripts. A memorised answer breaks when the question changes."
      },
      {
        "question": "What if the student is nervous?",
        "answer": "Start with questions they can answer easily and record a short answer so they can hear improvement."
      },
      {
        "question": "Do I need to know the industry?",
        "answer": "No. Ask the student to explain their field to you; their explanation is the practice."
      }
    ]
  },
  {
    "path": "/guides/teach-meetings-english-one-to-one",
    "title": "How to Teach Meetings English One-to-One",
    "description": "How to teach meetings English to one student online: the phrases that matter, a role-play routine you run alone, and a worked example at B1 to C1.",
    "navLabel": "How to Teach Meetings English One-to-One",
    "h1": "How to Teach Meetings English One-to-One",
    "intro": [
      "You can teach meetings English one-to-one by splitting a meeting into four moves: opening, giving an update, interrupting or disagreeing politely, and closing with actions. Teach a few phrases for each, then play the other people in the meeting yourself so the student speaks in real time."
    ],
    "sections": [
      {
        "heading": "How this page is different",
        "paragraphs": [
          "[Business English role-play scenarios at B2 and C1](/guides/business-english-role-play-scenarios-b2-c1) gives scenario ideas. This page is about the language of meetings and how to teach it to one student, at B1 as well as above."
        ]
      },
      {
        "heading": "The four moves and what to teach",
        "paragraphs": [
          "**1. Opening and agenda.** \"Let's get started.\" \"The aim of today is to...\" \"First on the agenda is...\" At B1, two or three set phrases are enough.",
          "**2. Giving an update.** \"Since last week, we've finished...\" \"We're still waiting for...\" \"The main issue is...\" This is where the student uses present perfect and simple status words (*on track*, *delayed*, *blocked*).",
          "**3. Interrupting, agreeing and disagreeing.** \"Sorry to interrupt, but...\" \"Can I just add something?\" \"I see your point, but...\" \"I'm not sure that will work because...\" This is where many students freeze, because disagreeing politely is hard in a second language.",
          "**4. Closing and actions.** \"To sum up...\" \"So the next steps are...\" \"Who will take that?\" \"Let's meet again on Thursday.\""
        ]
      },
      {
        "heading": "A routine that works one-to-one",
        "steps": [
          "**Warm-up (5 minutes).** Ask about the meetings the student attends or avoids and why. Listen for the kind of meeting: video call, stand-up, client meeting.",
          "**Teach one move (10 minutes).** Show the phrases, ask the student to sort them by formal and informal, and practise saying them with your intonation.",
          "**Mini role-play (15 minutes).** You play two colleagues. Give the student a card with their role and one problem to raise. Interrupt once, disagree once, and ask a question they have to answer on the spot.",
          "**Feedback (10 minutes).** Replay the three phrases the student used well and fix one error. Run the same role-play again with a small twist."
        ],
        "howTo": true
      },
      {
        "heading": "Level differences",
        "table": {
          "headers": [
            "Level",
            "What to aim for"
          ],
          "rows": [
            [
              "B1",
              "Short, polite phrases for opening, updating and closing"
            ],
            [
              "B2",
              "Interrupting and disagreeing politely, asking for clarification"
            ],
            [
              "C1",
              "Steering the meeting, softening criticism, summarising other people's points"
            ]
          ]
        },
        "after": [
          "These levels are a judgement, not an exact measure."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A B1 student in IT joins daily team meetings by video. You teach the update move. Phrases: *Yesterday I worked on..., Today I'm going to..., I'm blocked because...* You play the team leader: \"Anything blocking you?\" The student: \"I'm blocked because I am waiting for the files.\" You note that the idea is clear and correct the preposition (*waiting for*) once. Then you add a twist: the team leader asks, \"When do you think it will be ready?\" The student must answer with *by Friday* or *I'm not sure yet, but I'll tell you tomorrow*."
        ]
      },
      {
        "heading": "If you want a ready-made lesson",
        "paragraphs": [
          "A free lesson built around this topic: [Daily Stand-Up Meetings in Tech Teams (B1)](/esl-lessons/b1/daily-stand-up-meetings-in-tech-teams). Browse more in the [free library](/esl-lessons) or the [work topic](/esl-lessons/topics/work)."
        ]
      },
      {
        "heading": "Common problems",
        "bullets": [
          "**The student talks too long.** Give them a 30-second limit for updates.",
          "**The student only agrees.** Give a role card that requires disagreement.",
          "**The student reads phrases from a list.** Remove the list after the first run and ask them to say it from memory."
        ]
      },
      {
        "heading": "From the classroom",
        "paragraphs": [
          "Keep the screen simple during role-play: one slide with the agenda and one phrase bank that you can hide. Meetings are fast, so turn your camera on and speak at a natural pace, even if it feels brisk, then slow down only for feedback. The second run is usually easier because the student knows what is coming; use that to raise the difficulty with a new question."
        ]
      },
      {
        "heading": "Where a tool can help",
        "paragraphs": [
          "PlanWise ESL can make a meetings lesson for a named student, at their level, with five useful words, and keeps that student's words once you press \"We did this\". Words are brought back in later lessons where they fit naturally. The free library stays free; new custom lessons need Unlimited ({{price}} a month or {{yearlyPrice}} a year, {{trial}} for new accounts; [pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "Can I teach meetings English at B1?",
        "answer": "Yes. Focus on opening, updating and closing with a small set of phrases."
      },
      {
        "question": "Do I need business experience?",
        "answer": "No. Ask the student to describe their meetings; you supply the language."
      },
      {
        "question": "How long does it take?",
        "answer": "One or two lessons for a basic set; longer for polite disagreement."
      },
      {
        "question": "What about video call problems?",
        "answer": "Teach phrases for \"Can you hear me?\", \"Could you repeat that?\" and \"You're on mute\". They are used often."
      }
    ]
  },
  {
    "path": "/guides/teach-negotiation-language-b2-c1",
    "title": "How to Teach Negotiation Language at B2 to C1",
    "description": "How to teach negotiation English to B2 and C1 students one-to-one: the key moves, softening language, a role-play routine and a worked example.",
    "navLabel": "How to Teach Negotiation Language at B2 to C1",
    "h1": "How to Teach Negotiation Language at B2 to C1",
    "intro": [
      "Teach negotiation language as moves, not vocabulary lists: state a position, ask questions, make a conditional offer, soften a refusal, and close. Give the student a goal, a limit and a role-play where you push back, because negotiating in English is mostly about tone and flexibility."
    ],
    "sections": [
      {
        "heading": "How this page is different",
        "paragraphs": [
          "[Business English role-play scenarios at B2 and C1](/guides/business-english-role-play-scenarios-b2-c1) lists scenarios. This page is the language and method for one of them, negotiation, and shows what to correct."
        ]
      },
      {
        "heading": "The moves and the language that goes with them",
        "table": {
          "headers": [
            "Move",
            "Example language"
          ],
          "rows": [
            [
              "Stating a position",
              "\"Our priority is...\" \"What we'd like to propose is...\""
            ],
            [
              "Asking questions",
              "\"What would it take for you to...?\" \"How flexible is the timeline?\""
            ],
            [
              "Conditional offers",
              "\"If you can commit to X, we could do Y.\" \"We'd be willing to... provided that...\""
            ],
            [
              "Softening a no",
              "\"I'm afraid that's difficult for us.\" \"That's a little higher than we had in mind.\""
            ],
            [
              "Pausing and checking",
              "\"Let me make sure I've understood.\" \"Can I come back to you on that?\""
            ],
            [
              "Closing",
              "\"So, to confirm, we've agreed that...\" \"Shall I put that in writing?\""
            ]
          ]
        },
        "after": [
          "The conditional (*if... could*, *provided that*) is one of the most useful structures. Spend time on it."
        ]
      },
      {
        "heading": "A routine for one student",
        "steps": [
          "**Set the scene (5 minutes).** Ask about the last time the student negotiated in any language, and what made it hard.",
          "**Teach two moves (10 minutes).** Pick two from the table. Have the student rewrite blunt sentences (\"No, too expensive\") into softer ones.",
          "**Role-play (15 minutes).** Give the student a card: goal, limit, one thing they can offer. You take the other side with your own goal and limit.",
          "**Debrief (10 minutes).** Replay moments where the student was too direct or too vague, and model a better version. Run a second role-play with new numbers."
        ],
        "howTo": true
      },
      {
        "heading": "What to listen for",
        "bullets": [
          "**Too blunt.** \"I want a discount.\" Teach \"We'd appreciate it if you could...\"",
          "**Too agreeable.** Saying yes too early. Teach \"Let me think about that.\"",
          "**Missing the condition.** \"I give you more volume.\" Teach \"If we increase the volume, could you...\"",
          "**Over-formal.** Some students sound stiff. Teach one friendly phrase per move."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A C1 student manages a small export business and wants a better payment term from a supplier. You play the supplier. The student's card: goal 60 days, limit 45, can offer a bigger order next quarter. The student opens: \"We'd like to discuss payment terms.\" You say: \"Our standard is 30 days.\" The student: \"I understand, but if we increase our order next quarter, would you consider 60?\" You: \"That's a bit long for us.\" Student: \"What would be possible?\" You: \"45.\" The student: \"Let me check that with my director and come back to you tomorrow.\" In the debrief you praise *if we increase... would you consider* and *let me check that*, and note that the student's opening \"We'd like to discuss payment terms\" is tactful, while a blunter \"I want 60 days\" could be made softer with *we were hoping for*."
        ]
      },
      {
        "heading": "If you want a ready-made lesson",
        "paragraphs": [
          "A free lesson on negotiating at B2: [Asking for More: How to Negotiate a Salary or Promotion](/esl-lessons/b2/asking-for-more-how-to-negotiate-a-salary-or-promotion). The [free library](/esl-lessons) also has C1 business lessons."
        ]
      },
      {
        "heading": "From the classroom",
        "paragraphs": [
          "Prepare the cards in advance, but do not show the student your limit. When you hold back, the student has to ask questions rather than guess. Say each figure twice, since numbers are easily misheard on video calls. If the student wins too easily, tighten your limit next round, because a negotiation with no resistance does not stretch the language."
        ]
      },
      {
        "heading": "Where a tool can help",
        "paragraphs": [
          "PlanWise ESL can create a negotiation lesson for a named student, at B2 or C1, with five words and a discussion, and keeps that student's words once you press \"We did this\" so later lessons can reuse them where they fit naturally. The free library stays free; new custom lessons need Unlimited ({{price}} a month or {{yearlyPrice}} a year; {{trial}} for new accounts; [pricing](/pricing)). Roles and limits for the role-play are still yours to write."
        ]
      }
    ],
    "faq": [
      {
        "question": "Should I teach negotiation at B1?",
        "answer": "Teach simple requests and polite refusals at B1. Conditionals come into their own at B2."
      },
      {
        "question": "What if the student negotiates in my culture's way rather than theirs?",
        "answer": "Ask how it works in their culture and discuss what changes in English. Do not assume one style is right."
      },
      {
        "question": "How long should the role-play be?",
        "answer": "Ten to fifteen minutes. Longer and you cannot give useful feedback."
      },
      {
        "question": "Can I do this without business experience?",
        "answer": "Yes. Use everyday negotiations such as a salary, a rent or a deadline."
      }
    ]
  },
  {
    "path": "/guides/teach-idioms-and-phrasal-verbs-in-conversation-lessons",
    "title": "Teach Idioms and Phrasal Verbs in Conversation Lessons",
    "description": "Teach idioms and phrasal verbs in conversation lessons without long meaning lists: pick few, teach them in a story, and make the student use them.",
    "navLabel": "How to Teach Idioms and Phrasal Verbs in Conversation Lessons Without Lists of Meanings",
    "h1": "How to Teach Idioms and Phrasal Verbs in Conversation Lessons Without Lists of Meanings",
    "intro": [
      "Teach fewer idioms and phrasal verbs, and teach each inside a short real situation instead of a list of meanings. Pick two to four that the student is likely to hear or want, show them in context, then ask the student to use each in a sentence about their own life before the lesson ends."
    ],
    "sections": [
      {
        "heading": "Why lists struggle",
        "paragraphs": [
          "A list gives a meaning but not a moment: when you would say it, who with, and how it sounds. Idioms and phrasal verbs are also hard to guess from their parts, so a student can read a meaning and still not use the phrase. Conversation gives the moment."
        ]
      },
      {
        "heading": "How to choose what to teach",
        "steps": [
          "**Choose by usefulness.** Pick phrases the student will meet in their work, shows or social life, and that you hear often (*catch up*, *figure out*, *on the same page*).",
          "**Choose by level.** At B1, common phrasal verbs (*look for*, *find out*, *turn down*) matter more than idioms. At B2 and C1, add idioms that fit a situation (*back to square one*, *the ball is in your court*).",
          "**Choose from the conversation.** If the student says \"I tried to solve the problem but I was stuck\", offer *work it out* or *come up with*. Use a phrase the student almost said.",
          "**Limit it.** Two to four per lesson. More becomes a list again."
        ],
        "howTo": true
      },
      {
        "heading": "A four-step routine",
        "paragraphs": [
          "**Step 1: Situation first (3 minutes).** Describe a short scene (\"Your team has spent a week on a plan and the client changes everything\"). Ask what the student would say. Listen before giving the phrase.",
          "**Step 2: Offer the phrase (3 minutes).** Say it in a full sentence: \"So you're back to square one.\" Ask what it means from the scene. Confirm it in your own words.",
          "**Step 3: Say it and notice it (4 minutes).** Practise the sentence stress. Show how a phrasal verb splits or does not (*figure it out*, not *figure out it*).",
          "**Step 4: Use it (5 minutes).** The student gives two sentences about their own life. Write the best one in the chat. In the next lesson, ask a question that needs the phrase again."
        ]
      },
      {
        "heading": "Phrasal verbs: three practical points",
        "bullets": [
          "**Teach the pattern with the phrase.** Show whether it takes an object and where it goes (*turn it down*).",
          "**Group by verb or particle sparingly.** *Take off*, *take over*, *take up* can be grouped, but only if the student knows the verb.",
          "**Offer a one-word alternative.** *Figure out* means *understand* or *solve*; this is a help, not a list."
        ]
      },
      {
        "heading": "Idioms: three practical points",
        "bullets": [
          "**Prefer idioms people really say.** Many dictionary idioms are rare or old.",
          "**Check register.** Some are informal or regional.",
          "**Do not force them.** A student who uses one natural phrase correctly has done more than one who recites ten."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A B2 student in marketing says, \"We changed the campaign three times and it didn't work, so now we start again from the beginning.\" You note that she needs *back to square one*. You describe a scene (a client rejects the final design), ask what she would say, then offer: \"We're back to square one.\" She guesses the meaning. You practise it with natural stress, then ask for two sentences. Hers: \"If the client says no, we're back to square one.\" You write it in the chat and tell her you will ask again next lesson with a new question."
        ]
      },
      {
        "heading": "British and American differences",
        "paragraphs": [
          "Some idioms differ by country: the British *a storm in a teacup* is *a tempest in a teapot* in American English. See [British vs American English: what to teach](/guides/british-vs-american-english-what-to-teach-adult-students)."
        ]
      },
      {
        "heading": "If you want a ready-made lesson",
        "paragraphs": [
          "A free B2 lesson for conversation around everyday work talk, where phrases like these come up naturally: [Work-Life Balance: Can You Really Have It All? (B2)](/esl-lessons/b2/work-life-balance-can-you-really-have-it-all). Lessons can include idioms and phrasal verbs as an optional section; browse the [free library](/esl-lessons)."
        ]
      },
      {
        "heading": "From the classroom",
        "paragraphs": [
          "When a phrase comes up in conversation, write it in the chat in a sentence the student just said. Then ask a question that needs the phrase straight away. Stopping the conversation to explain a whole list kills the flow, so deal with one phrase and come back to the talk."
        ]
      },
      {
        "heading": "Where a tool can help",
        "paragraphs": [
          "PlanWise ESL lessons can include idioms and phrasal verbs as an optional section, and the lesson's words stay on the student's list once you press \"We did this\", so you can bring them back where they fit naturally. The free library stays free; creating new custom lessons needs Unlimited ({{price}} a month or {{yearlyPrice}} a year; {{trial}} for new accounts; [pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "How many idioms per lesson?",
        "answer": "Two to four is a sensible guide. Fewer, used well, beats more."
      },
      {
        "question": "Should I teach idioms at B1?",
        "answer": "A few very common ones; put more weight on phrasal verbs."
      },
      {
        "question": "What if the student wants a long list?",
        "answer": "Give them the list, but run the routine on three of them in the lesson."
      },
      {
        "question": "How do I know if a phrase is natural?",
        "answer": "Check a current learner dictionary and listen for it in recent talk or shows."
      }
    ]
  },
  {
    "path": "/guides/british-vs-american-english-what-to-teach-adult-students",
    "title": "British vs American English: What to Teach Adult Students",
    "description": "British vs American English for adult conversation students: which differences matter, what to let slide and how to answer \"which should I learn?\"",
    "navLabel": "British vs American English",
    "h1": "British vs American English: What to Teach Adult Conversation Students",
    "intro": [
      "For adult conversation students, choose one variety for the student to produce, usually the one they hear most or need for work, and teach the other for recognition only. Be consistent in spelling and key vocabulary, but do not spend lesson time on small differences that never cause misunderstanding."
    ],
    "sections": [
      {
        "heading": "What students ask",
        "paragraphs": [
          "\"Should I speak British or American English?\" A fair answer is that both are correct and understood worldwide. The more useful question is: which will you hear most, and which do you need for your job, exams or move? Neither is better. The aim is consistency and clarity."
        ]
      },
      {
        "heading": "What is worth teaching",
        "table": {
          "headers": [
            "Area",
            "British",
            "American",
            "Teach as"
          ],
          "rows": [
            [
              "Vocabulary",
              "*flat, lift, holiday, biscuit*",
              "*apartment, elevator, vacation, cookie*",
              "Recognition of both, production of one"
            ],
            [
              "Spelling",
              "*colour, centre, organise*",
              "*color, center, organize*",
              "One set, kept consistent"
            ],
            [
              "Prepositions and dates",
              "*at the weekend, 25/12*",
              "*on the weekend, 12/25*",
              "Mention when it appears"
            ],
            [
              "Pronunciation",
              "Linking, different vowels",
              "Pronounced *r*, flapped *t*",
              "Intelligible, not copied"
            ]
          ]
        },
        "after": [
          "Some everyday words mean different things in each country, such as *pants* (trousers in the US, underwear in Britain) and *biscuit*, so mention these when they come up."
        ]
      },
      {
        "heading": "What not to over-teach",
        "bullets": [
          "**Accent copying.** Aim for clear speech. A student does not need to sound British or American.",
          "**Long lists.** A list of 50 word pairs does not help a conversation. Add two or three when they arise.",
          "**Correcting valid forms.** If a student says *apartment* and you say *flat*, do not mark it wrong. Say that both are used."
        ]
      },
      {
        "heading": "A practical routine",
        "steps": [
          "**Ask early.** In the first lesson ask which English the student needs and why (see [finding a new student's level in the first lesson](/guides/find-a-new-students-level-in-the-first-lesson)).",
          "**Pick a production variety.** Agree one for spelling and vocabulary.",
          "**Note differences as they appear.** Keep a short list in your notes ([what to record in two minutes](/guides/tutor-notes-after-preply-cambly-italki-lessons)).",
          "**Test recognition.** Occasionally ask: \"How would an American say this?\""
        ],
        "howTo": true
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A B1 student writes \"organise\" in the chat, and you have said *flat*. You ask which English she needs. She says she is moving to the US for work. You agree to use American vocabulary and spelling for production, and ask her to keep it consistent: *organize*, not *organise*. When she says \"holiday\", you add \"vacation\" to her notes. She will still understand *flat* and *lift* when she hears them. Over a few lessons you collect six pairs, not fifty.",
          "Other varieties, such as Australian or Indian English, have their own patterns, so ask what your student will meet."
        ]
      },
      {
        "heading": "If you want a ready-made lesson",
        "paragraphs": [
          "A library lesson that suits international English: [Working Together Across Time Zones (B2)](/esl-lessons/b2/working-together-across-time-zones). It is a useful base for talking about which English a student meets at work. Browse more in the [free library](/esl-lessons)."
        ]
      },
      {
        "heading": "From the classroom",
        "paragraphs": [
          "Say your own spelling aloud when you write: \"I'm using British spelling here.\" It shows the choice is deliberate and invites the student to say which they prefer. If a student uses a mix, do not worry in conversation lessons; just agree on one for anything written."
        ]
      },
      {
        "heading": "Where a tool can help",
        "paragraphs": [
          "PlanWise ESL keeps each student's word list once you press \"We did this\", so you can see which words you have taught; the choice of variety and any notes on it stay your job. Check a lesson's spelling and vocabulary against your student's chosen variety before class. The free library stays free; new custom lessons need Unlimited ({{price}} a month or {{yearlyPrice}} a year; {{trial}} for new accounts; [pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "Which is easier to learn?",
        "answer": "Neither is easier in general. The easier one is the one the student hears most."
      },
      {
        "question": "Should I mark American spellings wrong?",
        "answer": "Not if the student is consistent. Both are correct."
      },
      {
        "question": "Can a student mix them?",
        "answer": "In speech it rarely matters. In writing, ask for consistency."
      },
      {
        "question": "What if my own English is mixed?",
        "answer": "Say so, and tell the student which forms you will use as the model."
      }
    ]
  },
  {
    "path": "/guides/find-a-new-students-level-in-the-first-lesson",
    "title": "How to Find a New Student's Level in the First Lesson",
    "description": "How a one-to-one tutor can find a new student's level in the first lesson: a 20-minute routine, what to listen for and why CEFR is only a judgement.",
    "navLabel": "How to Find a New Student's Level in the First Lesson",
    "h1": "How to Find a New Student's Level in the First Lesson",
    "intro": [
      "Find a new student's level by talking, not testing: in about twenty minutes, move from easy questions to harder ones and listen for how much they say, how accurately, and how they cope when you push. Treat the result as a working guess you can change, because CEFR levels are a judgement and no first-lesson method measures one exactly."
    ],
    "sections": [
      {
        "heading": "How this page is different",
        "paragraphs": [
          "[CEFR levels explained](/guides/cefr-levels-explained) describes what each level looks like. [Prepare a trial lesson in 10 minutes](/guides/prepare-trial-lesson-in-10-minutes) covers preparation. This page is the in-class routine for deciding where to start. Once you know the level, [British vs American English: what to teach adult students](/guides/british-vs-american-english-what-to-teach-adult-students) helps you choose which variety to model."
        ]
      },
      {
        "heading": "The 20-minute routine",
        "paragraphs": [
          "**Minutes 0 to 5: easy questions.** Ask about their day, work and family. Notice how quickly they answer, whether they use full sentences, and whether they ask you to repeat. Let silence run for a few seconds before helping.",
          "**Minutes 5 to 10: past and future.** Ask \"What did you do last weekend?\" and \"What are you going to do next year?\" Listen for past and future forms, linking words and whether they keep going without prompts.",
          "**Minutes 10 to 15: a harder question.** Ask for an opinion or a story: \"Tell me about a decision that changed your life\" or \"Do you think working from home is better?\" Notice whether the student gives reasons and examples, or short answers only.",
          "**Minutes 15 to 20: stretch and listen.** Ask a follow-up that is a little too hard (hypotheticals: \"What would you do if...?\"). Do they try? Do they stop? Can they say \"I don't understand\" and ask for help? The way they cope with difficulty tells you as much as what they know."
        ]
      },
      {
        "heading": "What to listen for",
        "table": {
          "headers": [
            "Sign",
            "May suggest"
          ],
          "rows": [
            [
              "Short answers, simple present, many pauses",
              "Around A2 or below"
            ],
            [
              "Complete sentences, past and future, some errors, can tell a story",
              "Around B1"
            ],
            [
              "Reasons and examples, longer answers, errors rarely block meaning",
              "Around B2"
            ],
            [
              "Fluent, flexible, discusses abstract ideas, uses idioms",
              "C1 or above"
            ]
          ]
        },
        "after": [
          "This is a guide, not a measure. Students are often stronger in speaking than writing, or the other way, and nervousness can make a first lesson look weaker."
        ]
      },
      {
        "heading": "Check the other skills briefly",
        "paragraphs": [
          "Two minutes of reading aloud a short paragraph or a quick listening task can show a gap between skills. Ask the student what they find hardest, and what they would like to be able to do. Their own account often matches what you hear."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A new student says \"I work in hospital. I like my job but it is stress.\" You move to the past: \"What did you do yesterday?\" \"Yesterday I go to work and after I cook.\" Then the harder question: \"What would you change about your job?\" The student says \"I don't know... more time.\" You judge that this is about A2 to B1: she communicates, but has few connecting words and lacks past forms. You plan to start at A2 or low B1, and write in your notes: \"Past simple, reasons with *because*. Review at lesson 3.\""
        ]
      },
      {
        "heading": "Be ready to change your mind",
        "bullets": [
          "Start the second lesson one step lower than your guess if unsure. A comfortable first success helps the student, and you can raise it quickly.",
          "Record what you heard, not just a level ([what to record in two minutes](/guides/tutor-notes-after-preply-cambly-italki-lessons)).",
          "Revisit your guess after three lessons."
        ],
        "after": [
          "For correcting adult mistakes and gauging level, the site also has a blog post: [how to correct adult ESL mistakes and gauge CEFR level](/blog/how-to-correct-adult-esl-mistakes-and-gauge-cefr-level)."
        ]
      },
      {
        "heading": "If you want a ready-made lesson",
        "paragraphs": [
          "A free lesson that works when you are unsure of a student's level: [Making Small Talk With New People (A2)](/esl-lessons/a2/making-small-talk-with-new-people). Use it as a warm-up and move to the B1 or B2 level if the student finds it too easy. Browse by [level and topic](/guides/esl-conversation-topics-by-level) or in the [free library](/esl-lessons)."
        ]
      },
      {
        "heading": "From the classroom",
        "paragraphs": [
          "Do not announce a level to the student in the first lesson. Say \"We will start here and adjust.\" A number can feel like a verdict, and a nervous student may hear it as a ceiling. Keep your notes private and share what to work on instead."
        ]
      },
      {
        "heading": "Where a tool can help",
        "paragraphs": [
          "When you create a custom lesson in PlanWise ESL you choose a level; the level comes from the AI's judgement of the text, so check it against what you heard, and pick a different level next time if it was too easy or hard. The student's words are kept once you press \"We did this\". The free library stays free; new custom lessons need Unlimited ({{price}} a month or {{yearlyPrice}} a year; {{trial}} for new accounts; [pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "Should I give a placement test?",
        "answer": "A short chat usually tells you enough to start. A formal test is a choice for schools that must record a level."
      },
      {
        "question": "How accurate is my guess?",
        "answer": "It is a judgement. Expect to adjust by one level."
      },
      {
        "question": "What if the student says they are B2 but sounds A2?",
        "answer": "Start from what you hear, say \"we will start here and adjust\", and revisit after a few lessons."
      },
      {
        "question": "What about an exam level?",
        "answer": "Say that CEFR labels are broad and an exam result is a separate measure."
      }
    ]
  },
  {
    "path": "/guides/free-conversation-lesson-resources-for-one-to-one-tutors",
    "title": "Free Conversation Lesson Resources for One-to-One Tutors",
    "description": "A fair list of free conversation lesson resources for one-to-one English tutors: what each offers, what is free, and where PlanWise's free library fits.",
    "navLabel": "Free Conversation Lesson Resources for One-to-One Tutors",
    "h1": "Free Conversation Lesson Resources for One-to-One Tutors (a Fair List)",
    "intro": [
      "Several good free resources exist for one-to-one conversation lessons, and they suit different needs: news-based lessons, free samples from paid libraries, teacher resources from a national organisation, and a library built around adult conversation. Use two or three and match them to your student's level and goal. Below is what each offers, what is free and what to check."
    ],
    "sections": [
      {
        "heading": "How this page is different",
        "paragraphs": [
          "[Free ESL conversation lessons for adults](/guides/free-esl-conversation-lessons-for-adults) describes PlanWise's own free lessons. This page lists other sites alongside it, in no ranking order. Details were checked on the dates given and can change."
        ]
      },
      {
        "heading": "The list (alphabetical)", "paragraphs": ["Each site below is listed alphabetically, with PlanWise last, not ranked."]
      },
      {
        "heading": "Breaking News English",
        "bullets": [
          "**What it is:** a free site by Sean Banville with news-based lessons. The homepage lists lessons at seven levels (0 to 6) and a free printable mini-lesson for each story, plus activities such as speed reading and discussion questions.",
          "**What is free:** the lessons and mini-lessons. The only paid item the homepage mentions is the author's e-book.",
          "**Check:** the [copyright page](https://breakingnewsenglish.com/copyright.html). It allows printing for your own students and sharing a link to the page, and it does not allow selling or earning money from the materials, posting them elsewhere online, or making different versions of the texts.",
          "**Good for:** current-events discussion, with a reading at a set level.",
          "**Source:** [breakingnewsenglish.com](https://breakingnewsenglish.com/), checked 5 Dec 2026. See also the [PlanWise comparison](/compare/breaking-news-english)."
        ]
      },
      {
        "heading": "British Council TeachingEnglish",
        "bullets": [
          "**What it is:** the British Council's site for English teachers, with full lesson plans, shorter activities and resource books, organised by CEFR level, with an age filter that includes adults.",
          "**What is free:** the site states that its teaching resources are free to download.",
          "**Check:** there is no separate adult section, and many plans are for younger learners or mixed age groups, so use the Adults filter.",
          "**Good for:** structured, teacher-written lesson plans with clear stages.",
          "**Source:** [TeachingEnglish teaching resources page](https://www.teachingenglish.org.uk/teaching-resources), read in a browser on 5 Dec 2026. The page says there are more than 400 lesson plans for primary, secondary or adult learners, organised by CEFR level, and that all its teaching resources are free to download."
        ],
        "after": [
          "(The British Council's LearnEnglish Teens site is written for students, so it is not listed here.)"
        ]
      },
      {
        "heading": "ESL Brains (free lessons)",
        "bullets": [
          "**What it is:** a library of video-based lessons from A1 to C2, in business, general, global issues, technology and other categories, as printable PDFs or online e-lessons.",
          "**What is free:** the site links free sample lessons. Its [subscription plans page](https://eslbrains.com/?p=7057) says you can browse 38 free lessons using the Free filter (checked 5 Dec 2026); check the current number. Saved lessons need a Premium or Unlimited subscription.",
          "**Good for:** a first look at a polished lesson format, with video.",
          "**Source:** [eslbrains.com](https://eslbrains.com/), checked 5 Dec 2026. See also the [PlanWise comparison](/compare/esl-brains)."
        ]
      },
      {
        "heading": "PlanWise ESL free library",
        "bullets": [
          "**What it is:** a library of conversation lessons from A1 to C2 that PlanWise ESL makes and publishes; the site says \"over {{freeLessonCount}}\". Each lesson has a warm-up, five words, a reading, activities and discussion questions.",
          "**What is free:** the library stays free. Making your own new custom lesson for a named student needs Unlimited.",
          "**Check:** the lesson page states you may screen-share, print and teach with your paying one-to-one students and share the link with other teachers, but not resell or republish it.",
          "**Good for:** adult conversation, with vocabulary and discussion built in.",
          "**Source:** [free library](/esl-lessons) and [level and topic guide](/guides/esl-conversation-topics-by-level)."
        ]
      },
      {
        "heading": "How to choose",
        "table": {
          "headers": [
            "If you want...",
            "Look at"
          ],
          "rows": [
            [
              "A current news story at a fixed level",
              "Breaking News English"
            ],
            [
              "Detailed teacher-written plans for different ages",
              "British Council TeachingEnglish"
            ],
            [
              "A polished video lesson sample",
              "ESL Brains free lessons"
            ],
            [
              "A ready-made adult conversation lesson with words and discussion",
              "PlanWise free library"
            ]
          ]
        },
        "after": [
          "None of these replaces knowing your student. Whichever you use, adapt the topic and questions to them."
        ]
      },
      {
        "heading": "Worked example (an illustration, not a real student)",
        "paragraphs": [
          "A tutor has a B1 student who works in logistics and likes the news. Monday: a Breaking News English story on shipping at a suitable level, with the free mini-lesson. Thursday: a free library lesson on a work topic, with the questions adapted to the student. The tutor writes the five words from each in their notes and opens the next class with them."
        ]
      },
      {
        "heading": "If you want a ready-made lesson",
        "paragraphs": [
          "A free library lesson to try: [Remote Work vs Working in an Office (B1)](/esl-lessons/b1/remote-work-vs-working-in-an-office). Browse more in the [free library](/esl-lessons)."
        ]
      },
      {
        "heading": "From the classroom",
        "paragraphs": [
          "Keep a short list of your own resources in one place, with a note beside each: level, topic, how long it takes and what you changed. After a few weeks you will see which ones your students respond to, and you can stop searching every time. Check each site's terms before sharing materials with others."
        ]
      },
      {
        "heading": "Where a tool can help",
        "paragraphs": [
          "Free resources give you materials; they do not remember your student. PlanWise ESL keeps each student's word list once you press \"We did this\", and reuses old words in new lessons only where they fit naturally. The free library stays free; creating new custom lessons needs Unlimited ({{price}} a month or {{yearlyPrice}} a year; {{trial}} for new accounts; [pricing](/pricing))."
        ]
      }
    ],
    "faq": [
      {
        "question": "Are these free for commercial tutoring?",
        "answer": "Rules differ. Breaking News English does not allow selling, reposting or making different versions of its texts; PlanWise's lesson line allows teaching your paying one-to-one students. Check each site's terms."
      },
      {
        "question": "Do I need an account?",
        "answer": "It varies by site and can change, so open each link yourself before you send it to a student."
      },
      {
        "question": "Can I mix resources?",
        "answer": "Yes. Keep the student's words in one record so the mix stays coherent."
      },
      {
        "question": "Where can I read about other libraries?",
        "answer": "PlanWise has comparison pages for [Linguahouse](/compare/linguahouse) and [Fluentize](/compare/fluentize)."
      }
    ]
  }
]
// END ENTRIES
;
