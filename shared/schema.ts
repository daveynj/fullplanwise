import { pgTable, text, serial, integer, boolean, timestamp, index, customType, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { decodeLessonContent, encodeLessonContent, type LessonContent } from "./lesson-content";

// User table schema
// Consumed registration attestations must be unique across autoscale instances.
// Created lazily only after gateway mode is enabled and a signature is valid.
export const registrationGatewayNonces = pgTable("registration_gateway_nonces", {
  nonceHash: text("nonce_hash").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull(),
  fullName: text("full_name"),
  isAdmin: boolean("is_admin").notNull().default(false),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionTier: text("subscription_tier").default("free"),
  // Pending subscription cancellation state (synced from Stripe on cancel)
  subscriptionCancelAtPeriodEnd: boolean("subscription_cancel_at_period_end").notNull().default(false),
  subscriptionCurrentPeriodEnd: timestamp("subscription_current_period_end"),
  resetPasswordToken: text("reset_password_token"),
  resetPasswordExpires: timestamp("reset_password_expires"),
  // Free trial system
  freeCreditsRemaining: integer("free_credits_remaining").default(2),
  trialExpiresAt: timestamp("trial_expires_at"),
  // Activity tracking
  lastLoginAt: timestamp("last_login_at"),
  // Admin-only: per-user OpenRouter text model override for lesson generation.
  // null = use the server default. Only honored for isAdmin accounts.
  preferredAiModel: text("preferred_ai_model"),
});

// Lesson generation attempts, used for the per-user hourly rate limit.
// Persisted in Postgres so counters survive restarts and are shared across
// instances. Rows older than the rate window are pruned periodically.
export const lessonGenerationAttempts = pgTable("lesson_generation_attempts", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  attemptedAt: timestamp("attempted_at").notNull().defaultNow(),
}, (table) => [
  index("lesson_gen_attempts_teacher_time_idx").on(table.teacherId, table.attemptedAt),
]);

// Async lesson generation jobs, mirrored from the in-memory job store.
// Persisted so a server restart cannot silently strand a spent credit: on
// boot, jobs still marked 'pending' were interrupted and their credits are
// refunded. Also lets the poll endpoint recover completed lessons after a
// restart. Created via CREATE TABLE IF NOT EXISTS at server startup (see
// server/lesson-jobs.ts) rather than drizzle push, per project convention.
export const lessonGenerationJobs = pgTable("lesson_generation_jobs", {
  id: text("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  status: text("status").notNull(), // 'pending' | 'recovering' | 'complete' | 'error'
  creditSpent: boolean("credit_spent").notNull().default(false),
  // Idempotency guard: flipped in the same transaction as the credit refund
  // so a job can never be refunded twice, even across crashes.
  refundApplied: boolean("refund_applied").notNull().default(false),
  lessonId: integer("lesson_id"),
  error: text("error"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// When each scheduled background job last completed on any server, so only
// one autoscale server runs each cycle. Created via CREATE TABLE IF NOT EXISTS
// (see server/subscription-sync.ts) rather than drizzle push.
export const scheduledJobRuns = pgTable("scheduled_job_runs", {
  name: text("name").primaryKey(),
  lastCompletedAt: timestamp("last_completed_at", { withTimezone: true }).notNull(),
});

// Shared confirmation state and durable alert queue; created lazily by
// server/billing-alert-store.ts when production notifications are configured.
export const billingAlertState = pgTable("billing_alert_state", {
  name: text("name").primaryKey(),
  state: jsonb("state").notNull(),
});

// Student table schema
export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  name: text("name").notNull(),
  cefrLevel: text("cefr_level").notNull(),
  email: text("email"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  // The student's own page (/s/<pageToken>): a long random code the teacher
  // can switch off or replace. Added at start-up by server/student-page-schema.ts.
  pageToken: text("page_token"),
  pageEnabled: boolean("page_enabled").notNull().default(false),
  // Students of Unlimited teachers can make their own lessons on their page;
  // the teacher can switch this off for each student.
  canMakeLessons: boolean("can_make_lessons").notNull().default(true),
  // The planned lesson the student would like to do next, if they chose one.
  nextLessonId: integer("next_lesson_id"),
});

// lessons.content is a text column holding single-encoded lesson JSON (see
// shared/lesson-content.ts). This type decodes legacy double-encoded rows on
// read and always writes the canonical format, so code only sees objects.
const lessonContentColumn = customType<{ data: LessonContent; driverData: string }>({
  dataType: () => "text",
  toDriver: (value) => encodeLessonContent(value),
  fromDriver: (value) => decodeLessonContent(value),
});

// Lesson table schema
export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  studentId: integer("student_id"),
  title: text("title").notNull(),
  topic: text("topic").notNull(),
  cefrLevel: text("cefr_level").notNull(),
  content: lessonContentColumn("content").notNull(),
  notes: text("notes"),
  grammarSpotlight: text("grammar_spotlight"), // Grammar visualization data as JSON
  category: text("category").default("general"),
  // Public discovery uses curated labels (shared/public-lesson-tags.ts).
  // Backfill writes only after admin review, and never overwrites existing tags.
  tags: text("tags").array().default([]),
  isPublic: boolean("is_public").default(false).notNull(),
  isShared: boolean("is_shared").default(false).notNull(),
  publicCategory: text("public_category"), // Category for public library organization
  publicSlug: text("public_slug").unique("lessons_public_slug_unique"),
  publicLevel: text("public_level"), // Frozen at publication so later CEFR edits don't break shares
  // Unknown for legacy lessons; never backfill from creation/import dates.
  contentModifiedAt: timestamp("content_modified_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Student-Lesson association table
export const studentLessons = pgTable("student_lessons", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  lessonId: integer("lesson_id").notNull(),
  teacherId: integer("teacher_id").notNull(),
  assignedAt: timestamp("assigned_at").notNull().defaultNow(),
  // "assigned" = planned; "completed" = done ("We did this"). A lesson's words
  // join the student's list when it is done (see shared/student-page.ts).
  status: text("status").default("assigned"),
  notes: text("notes"),
  completedAt: timestamp("completed_at"),
  // The student made this lesson themselves on their page.
  madeByStudent: boolean("made_by_student").notNull().default(false),
});

// Student vocabulary tracking table
export const studentVocabulary = pgTable("student_vocabulary", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  lessonId: integer("lesson_id"), // Now nullable - allows vocabulary to exist without lesson
  word: text("word").notNull(),
  definition: text("definition"),
  cefrLevel: text("cefr_level"),
  learnedAt: timestamp("learned_at").notNull().defaultNow(),
  source: text("source").default("lesson"), // "lesson" or "manual" - tracks origin
  originLessonTitle: text("origin_lesson_title"), // Preserves lesson title if lesson is deleted
  // "word", or an idioms & phrasal verbs kind ("phrasal verb", "idiom",
  // "expression"). Null on rows saved before kinds were recorded: a word.
  kind: text("kind"),
  // Flashcard progress: 0 = new or "Not yet"; each "Got it" moves the word up
  // a level and further into the future (shared/student-page.ts).
  practiceLevel: integer("practice_level").notNull().default(0),
  nextPracticeAt: timestamp("next_practice_at"),
  lastPractisedAt: timestamp("last_practised_at"),
});

// One row per flashcard answer, for the teacher's "How <student> is practising".
export const studentPracticeLog = pgTable("student_practice_log", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  vocabularyId: integer("vocabulary_id").notNull(),
  result: text("result").notNull(), // "got" | "again"
  practisedAt: timestamp("practised_at").notNull().defaultNow(),
}, (table) => [
  index("idx_student_practice_log_student").on(table.studentId, table.practisedAt),
]);

// Topics a student suggests on their page, for their teacher.
export const studentIdeas = pgTable("student_ideas", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  teacherId: integer("teacher_id").notNull(),
  topic: text("topic").notNull(),
  status: text("status").notNull().default("waiting"), // "waiting" | "made" | "dismissed"
  // The lesson the teacher made from the idea.
  lessonId: integer("lesson_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  resolvedAt: timestamp("resolved_at"),
}, (table) => [
  index("idx_student_ideas_student").on(table.studentId, table.status),
  index("idx_student_ideas_teacher").on(table.teacherId, table.status),
]);

// Lessons students make on their page (server/student-lesson-making.ts).
export const studentLessonJobs = pgTable("student_lesson_jobs", {
  id: text("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  teacherId: integer("teacher_id").notNull(),
  topic: text("topic").notNull(),
  status: text("status").notNull(), // "pending" | "complete" | "error"
  lessonId: integer("lesson_id"),
  error: text("error"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("idx_student_lesson_jobs_student").on(table.studentId, table.createdAt),
]);

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  fullName: true,
}).extend({
  fullName: z.string().optional(),
});

export const insertStudentSchema = createInsertSchema(students).pick({
  teacherId: true,
  name: true,
  cefrLevel: true,
  email: true,
  notes: true,
});

export const insertLessonSchema = createInsertSchema(lessons).pick({
  teacherId: true,
  studentId: true,
  title: true,
  topic: true,
  cefrLevel: true,
  content: true,
  notes: true,
  grammarSpotlight: true,
  category: true,
  tags: true,
}).extend({
  // Accept an object or a (legacy-encoded) JSON string; always yields an object.
  content: z.union([z.string().min(1), z.record(z.any())]).transform((value, ctx) => {
    try {
      return decodeLessonContent(value);
    } catch {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Lesson content must be a JSON object" });
      return z.NEVER;
    }
  }),
});

export const insertStudentLessonSchema = createInsertSchema(studentLessons).pick({
  studentId: true,
  lessonId: true,
  teacherId: true,
  status: true,
  notes: true,
});

export const insertStudentVocabularySchema = createInsertSchema(studentVocabulary).pick({
  studentId: true,
  lessonId: true,
  word: true,
  definition: true,
  cefrLevel: true,
  kind: true,
  source: true,
});

// Types for inserts
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type InsertStudentLesson = z.infer<typeof insertStudentLessonSchema>;
export type InsertStudentVocabulary = z.infer<typeof insertStudentVocabularySchema>;

// Types for selects
export type User = typeof users.$inferSelect;
export type Student = typeof students.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type StudentLesson = typeof studentLessons.$inferSelect;
export type StudentVocabulary = typeof studentVocabulary.$inferSelect;
export type StudentPracticeLog = typeof studentPracticeLog.$inferSelect;
export type StudentIdea = typeof studentIdeas.$inferSelect;

// AI provider enum
export const AIProviderEnum = z.enum(['gemini']);
export type AIProvider = z.infer<typeof AIProviderEnum>;

// Lesson category enums
export const LessonCategoryEnum = z.enum([
  'general',
  'business',
  'academic',
  'medical',
  'legal',
  'technology',
  'tourism',
  'finance',
  'healthcare',
  'science',
  'arts',
  'sports'
]);
export type LessonCategory = z.infer<typeof LessonCategoryEnum>;

export const CATEGORY_LABELS: Record<LessonCategory, string> = {
  general: 'General English',
  business: 'Business English',
  academic: 'Academic English',
  medical: 'Medical English',
  legal: 'Legal English',
  technology: 'Technology English',
  tourism: 'Tourism & Hospitality',
  finance: 'Finance English',
  healthcare: 'Healthcare English',
  science: 'Science English',
  arts: 'Arts & Culture',
  sports: 'Sports English'
};

export const PublicLibraryCategoryEnum = z.enum([
  'business-english',
  'general-english',
  'ielts-preparation',
  'conversation-practice',
  'grammar-focus',
  'vocabulary-building',
  'pronunciation-practice',
  'writing-skills',
  'exam-preparation',
  'workplace-communication'
]);
export type PublicLibraryCategory = z.infer<typeof PublicLibraryCategoryEnum>;

export const PUBLIC_LIBRARY_LABELS: Record<PublicLibraryCategory, string> = {
  'business-english': "Business English",
  'general-english': "General English",
  'ielts-preparation': "IELTS Preparation",
  'conversation-practice': "Conversation Practice",
  'grammar-focus': "Grammar Focus",
  'vocabulary-building': "Vocabulary Building",
  'pronunciation-practice': "Pronunciation Practice",
  'writing-skills': "Writing Skills",
  'exam-preparation': "Exam Preparation",
  'workplace-communication': "Workplace Communication"
};

export const CATEGORY_COLORS: Record<LessonCategory, string> = {
  general: 'bg-gray-100 text-gray-800',
  business: 'bg-blue-100 text-blue-800',
  academic: 'bg-purple-100 text-purple-800',
  medical: 'bg-red-100 text-red-800',
  legal: 'bg-indigo-100 text-indigo-800',
  technology: 'bg-green-100 text-green-800',
  tourism: 'bg-yellow-100 text-yellow-800',
  finance: 'bg-emerald-100 text-emerald-800',
  healthcare: 'bg-pink-100 text-pink-800',
  science: 'bg-cyan-100 text-cyan-800',
  arts: 'bg-orange-100 text-orange-800',
  sports: 'bg-lime-100 text-lime-800'
};

// Lesson generation types
export const lessonGenerateSchema = z.object({
  cefrLevel: z.string(),
  topic: z.string(),
  focus: z.string().default("general"), // Area of focus (speaking, grammar, vocabulary, etc.)
  lessonLength: z.number().int().min(15).max(120).default(60), // Lesson duration in minutes
  studentId: z.number().optional(),
  textInput: z.string().optional(),
  additionalNotes: z.string().optional(), // Additional instructions for the AI
  targetVocabulary: z.string().optional(), // Custom vocabulary words to include in the lesson
  // What the teacher saved about the student (students.notes). Set by the
  // server from the database when a student is chosen; a client value is ignored.
  studentContext: z.string().max(600).optional(),
  components: z.array(z.string()),
  generateImages: z.boolean().default(true),
  useStudentHistory: z.boolean().default(true),
  aiProvider: AIProviderEnum.default('gemini'),
  category: LessonCategoryEnum.default('general'),
  tags: z.array(z.string()).default([]),
  // The student's idea (student_ideas) the teacher is making this lesson from.
  ideaId: z.number().int().positive().optional(),
});

export type LessonGenerateParams = z.infer<typeof lessonGenerateSchema>;

// Subscription tiers enum
export const SubscriptionTierEnum = z.enum(['free', 'unlimited']);
export type SubscriptionTier = z.infer<typeof SubscriptionTierEnum>;

// Blog posts table schema
export const blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  content: text("content").notNull(), // Rich text HTML content
  excerpt: text("excerpt").notNull(),
  author: text("author").notNull(),
  publishDate: text("publish_date").notNull(),
  category: text("category").notNull(),
  tags: text("tags").array().default([]),
  readTime: text("read_time"),
  featured: boolean("featured").notNull().default(false),
  featuredImageUrl: text("featured_image_url"), // SEO: Featured image for post thumbnails
  featuredImageAlt: text("featured_image_alt"), // SEO: Alt text for accessibility
  metaTitle: text("meta_title"), // SEO meta title (separate from main title)
  metaDescription: text("meta_description"), // SEO meta description (separate from excerpt)
  publishedAt: timestamp("published_at"), // When the post was published (null = draft)
  isPublished: boolean("is_published").notNull().default(false), // Controls visibility in sitemap and frontend
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertBlogPostSchema = createInsertSchema(blogPosts)
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({
    title: z.string().min(1, "Title is required").max(200, "Title is too long"),
    slug: z.string().min(1, "Slug is required").max(200, "Slug is too long").regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
    content: z.string().min(1, "Content is required"),
    excerpt: z.string().min(1, "Excerpt is required").max(500, "Excerpt is too long"),
    author: z.string().min(1, "Author is required"),
    publishDate: z.string().min(1, "Publish date is required"),
    category: z.string().min(1, "Category is required"),
    featuredImageUrl: z.string().optional(),
    featuredImageAlt: z.string().max(125, "Alt text is too long (max 125 characters)").optional(),
    metaTitle: z.string().max(60, "Meta title is too long (max 60 characters)").optional(),
    metaDescription: z.string().max(160, "Meta description is too long (max 160 characters)").optional(),
    publishedAt: z.coerce.date().optional(),
    isPublished: z.boolean().default(false),
  });

// Create update schema as partial of insert schema with no timestamp requirements
export const updateBlogPostSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title is too long").optional(),
  slug: z.string().min(1, "Slug is required").max(200, "Slug is too long").regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens").optional(),
  content: z.string().min(1, "Content is required").optional(),
  excerpt: z.string().min(1, "Excerpt is required").max(500, "Excerpt is too long").optional(),
  author: z.string().min(1, "Author is required").optional(),
  publishDate: z.string().min(1, "Publish date is required").optional(),
  category: z.string().min(1, "Category is required").optional(),
  tags: z.array(z.string()).optional(),
  readTime: z.string().optional().nullable(),
  featured: z.boolean().optional(),
  featuredImageUrl: z.string().optional().nullable(),
  featuredImageAlt: z.string().max(125, "Alt text is too long (max 125 characters)").optional().nullable(),
  metaTitle: z.string().max(60, "Meta title is too long (max 60 characters)").optional().nullable(),
  metaDescription: z.string().max(160, "Meta description is too long (max 160 characters)").optional().nullable(),
  publishedAt: z.coerce.date().optional().nullable(),
  isPublished: z.boolean().optional(),
});

export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type UpdateBlogPost = z.infer<typeof updateBlogPostSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;

// Subscription schema for creating subscriptions
export const subscriptionSchema = z.object({
  planId: z.string(),
  customerId: z.string().optional(),
  priceId: z.string(),
  quantity: z.number().int().positive().default(1),
});

export type SubscriptionCreate = z.infer<typeof subscriptionSchema>;
