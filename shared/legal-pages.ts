/**
 * Privacy policy and terms of use. Plain-English pages rendered by the same
 * system as the other public pages (React page + crawler HTML), so they are
 * served with full HTML and listed in the sitemap.
 *
 * Draft for Dave to read before it goes live. Every service named here is one
 * the app really sends data to (checked in the code on 30 Nov 2026): change
 * this page when a service is added or removed.
 */
import type { MarketingPage } from './marketing-pages';
import { siteFacts } from './site-facts';

const { brand, email, trialDays, price } = siteFacts;
const operator = `${brand}, run by ${siteFacts.founder}, Nottingham, United Kingdom`;

const updatedText = 'Last updated 30 November 2026.';

const contactCta = {
  heading: 'Questions?',
  text: `Email ${email} and Dave will answer. Or read about who builds ${brand}.`,
  label: 'About Dave',
  href: '/about',
};

export const privacyPage: MarketingPage = {
  path: '/privacy',
  title: `Privacy Policy | ${brand}`,
  description: `What ${brand} collects, who it is shared with, how to have your data deleted, and how to contact us. Plain English.`,
  navLabel: 'Privacy',
  eyebrow: 'Privacy',
  h1: 'Privacy policy',
  intro: [
    updatedText,
    `This page explains what ${brand} does with your data. The service is ${operator}. In UK data protection law, Dave is the controller of the data described here.`,
  ],
  sections: [
    {
      heading: 'What we collect',
      bullets: [
        '**Your account:** your name, email address and a password (stored as a one-way hash, never as plain text).',
        '**Your students:** what you type about them, such as first name, level, learning notes and words they already know. You decide what goes in.',
        '**Your lessons:** the topics you ask for, the lessons that are made, and how you use the site.',
        '**Payments:** if you subscribe, Stripe handles your card. We never see or store the card number.',
        '**Site usage:** which pages are visited and which buttons are used, through Google Analytics.',
      ],
    },
    {
      heading: 'Why we use it',
      paragraphs: [
        `To run your account, make your lessons, take payment, send the emails you need (such as a password reset), and see which parts of ${brand} are useful so we can improve them. We also email you about your account and ${brand} news. You can unsubscribe from those emails at any time with the link in each one.`,
      ],
    },
    {
      heading: 'Who receives data',
      paragraphs: ['We use these outside services, and only these. Each gets only what it needs to do its job.'],
      bullets: [
        '**OpenRouter and the AI model provider it routes to:** receive your lesson request (level, topic and your notes about the student, if you saved any) so the lesson can be written. Student first names are not sent.',
        '**Replicate:** receives short descriptions of the pictures in a lesson, such as a scene showing a word. It does not receive student names, notes or your account details.',
        '**Neon:** hosts our database, where your account, students and lessons are stored.',
        '**Replit:** hosts the website and app.',
        '**Stripe:** processes subscription payments, with your email address and payment details.',
        '**Mailchimp:** receives your email address and name for our marketing emails. You can unsubscribe at any time.',
        '**Google Analytics:** receives information about site usage, such as pages visited.',
        `**Our email provider (Fasthosts):** sends password-reset and other emails about your account from ${email}.`,
      ],
    },
    {
      heading: 'Outside the UK',
      paragraphs: [
        'Several of these services are based in, or process data in, other countries, including the United States. Your data may be processed outside the United Kingdom.',
      ],
    },
    {
      heading: 'Student data',
      paragraphs: [
        'You decide what you type about your students. Please use first names and learning notes only (age, job, interests, goals). Please don’t add health, family or contact details.',
        'A student can have their own page, but it is a private link that is off until you turn it on. Anyone who has the link can see it, so share it only with that student. You can turn it off again at any time.',
        `You are responsible for having the right to enter your students’ information. If a student asks what is held about them, email ${email}.`,
      ],
    },
    {
      heading: 'Deleting your data, and getting a copy',
      paragraphs: [
        `You can delete your account yourself: go to Settings and choose Delete my account. This deletes your account, your students with their word lists and practice history, and your lessons straight away. It can’t be undone. If you have a subscription, it is cancelled first. We also remove you from our email list.`,
        `To get a copy of your data, or if you would rather we delete your account for you, email [${email}](mailto:${email}). Dave will do it within 30 days.`,
        'You can also delete a single student at any time. This deletes that student’s words, practice history, ideas and page link. Lessons you made stay in your history.',
        'Some records may be kept for longer where the law requires it, such as payment records held by Stripe.',
      ],
    },
    {
      heading: 'Your rights and complaints',
      paragraphs: [
        'You can ask to see, correct or delete your data, and to object to how it is used. Email us and we will help.',
        'If you are not happy with how we handled your data, you can complain to the UK Information Commissioner’s Office (ICO) at ico.org.uk. We would like the chance to put it right first.',
      ],
    },
    {
      heading: 'Cookies',
      paragraphs: [
        `${brand} uses a cookie to keep you signed in. This one is needed for the site to work.`,
        'We use Google Analytics to see which pages help teachers. It is off until you choose. A small bar at the bottom of the page asks, and you can say “No thanks”. If you accept, Google sets cookies to recognise your browser and count your visits. If you decline, no analytics cookies are set, although Google may still receive a basic count of the visit that doesn’t identify you. You can change your mind at any time with “Cookie settings” in the footer.',
        'We never use Google Analytics for advertising. Students using their own page or a class link are never asked, and no analytics cookies are set for them.',
      ],
    },
    {
      heading: 'Changes',
      paragraphs: ['If this page changes in a way that matters, we will say so by email or in the app. The date at the top shows when it was last updated.'],
    },
    {
      heading: 'Contact',
      paragraphs: [`${operator}. Email [${email}](mailto:${email}).`],
    },
  ],
  cta: contactCta,
  schemaType: 'WebPage',
  updated: '2026-11-30',
};

export const termsPage: MarketingPage = {
  path: '/terms',
  title: `Terms of Use | ${brand}`,
  description: `The terms for using ${brand}: the service, the ${trialDays}-day free trial, the subscription, acceptable use and liability. Plain English.`,
  navLabel: 'Terms',
  eyebrow: 'Terms',
  h1: 'Terms of use',
  intro: [
    updatedText,
    `These terms are between you and ${operator}. By creating an account or using ${brand}, you agree to them. See also the [privacy policy](/privacy).`,
  ],
  sections: [
    {
      heading: 'What the service is',
      paragraphs: [
        `${brand} makes finished, ready-to-teach English lessons for your students. You type your student’s first name, pick their level and a topic, and the lesson is written by AI.`,
      ],
    },
    {
      heading: 'Free trial and subscription',
      bullets: [
        `New accounts get a ${trialDays}-day free trial. No card is needed.`,
        `After the trial, the Unlimited plan is ${price} per month.`,
        'You can cancel at any time. You keep the lessons you have made.',
      ],
    },
    {
      heading: 'Acceptable use',
      bullets: [
        'Do not use the service for anything unlawful, or to make content that is harmful, abusive or hateful.',
        'Do not abuse free accounts, for example by opening several accounts to get more free lessons.',
        'Do not try to break, overload or get around the service.',
        'Keep your password private. You are responsible for what happens in your account.',
      ],
    },
    {
      heading: 'Lessons are made by AI',
      paragraphs: [
        'Lessons are written by AI, and AI can make mistakes. Please read each lesson before class and check it suits your student. You are responsible for how you use a lesson in your teaching.',
        'You may use the lessons you make with your own students, including sharing them in class.',
      ],
    },
    {
      heading: 'Your data',
      paragraphs: ['What we do with your data, and your options for deleting it, are in the [privacy policy](/privacy).'],
    },
    {
      heading: 'Liability',
      paragraphs: [
        'The service is provided as it is. Nothing in these terms limits liability that cannot be limited by law. Otherwise, our total liability to you for anything connected with the service is limited to the fees you paid us in the 12 months before the claim.',
      ],
    },
    {
      heading: 'Ending your account',
      paragraphs: [
        `You can stop using ${brand} at any time. To delete your account, go to Settings and choose Delete my account, or email [${email}](mailto:${email}). We may suspend an account that breaks these terms.`,
      ],
    },
    {
      heading: 'Changes and law',
      paragraphs: [
        'We may update these terms. If a change matters, we will tell you by email or in the app. These terms are governed by the law of England and Wales, and the courts there can hear any dispute.',
      ],
    },
    {
      heading: 'Contact',
      paragraphs: [`${operator}. Email [${email}](mailto:${email}).`],
    },
  ],
  cta: contactCta,
  schemaType: 'WebPage',
  updated: '2026-11-30',
};

export const legalPages: MarketingPage[] = [privacyPage, termsPage];
