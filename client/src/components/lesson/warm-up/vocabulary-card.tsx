import React, { useState } from 'react';
import { BookOpen, Mic, Lightbulb, MessageSquare, Heart, Users, ChevronDown, ChevronUp, Tag } from 'lucide-react';
import { VocabularySemanticMap } from '../vocabulary-semantic-map';
import { lessonImageSrc } from '@/lib/lesson-image';

export interface VocabularyWord {
  word: string;
  /** Alternative property name for `word` used by some AI providers. */
  term?: string;
  partOfSpeech?: string;
  definition?: string;
  example?: string;
  pronunciation?: string | { ipa?: string, value?: string, syllables?: string[], stressIndex?: number, phoneticGuide?: string };
  syllables?: string[];
  stressIndex?: number;
  phoneticGuide?: string;
  imageBase64?: string | null;
  imageUrl?: string | null;
  
  // Enhanced definition system (NEW - backwards compatible)
  coreDefinition?: string;                  // One clear sentence using vocabulary 2 levels below target CEFR
  simpleExplanation?: string;               // 2-3 sentences expanding understanding with familiar concepts
  contextualMeaning?: string;               // How this word specifically relates to the lesson topic
  levelAppropriateExample?: string;         // Original sentence showing natural usage (not from reading text)
  commonCollocations?: string[];            // 2-3 phrases this word commonly appears with
  additionalExamples?: string[];            // Multiple examples showing different contexts (enhanced with formal/informal/personal)
  
  // Enhanced vocabulary learning fields
  semanticGroup?: string;                   // Category/theme this word belongs to
  wordFamily?: {                            // Related words from the same family
    words: string[];
    description?: string;
  };
  collocations?: string[];                  // Common phrases with this word (legacy - use commonCollocations for new)
  usageNotes?: string;                      // Additional information about word usage
  
  // Semantic map data for visual thinking tools
  semanticMap?: {
    synonyms?: string[];                    // Words with similar meanings
    antonyms?: string[];                    // Words with opposite meanings
    relatedConcepts?: string[];             // Related ideas/concepts
    contexts?: string[];                    // Common contexts where this word is used
    associatedWords?: string[];             // Words commonly used together
  };
  
  // Topic-essential flag to indicate words critical for the topic
  topicEssential?: boolean;
}

interface VocabularyCardProps {
  word: VocabularyWord;
}

export function VocabularyCard({ word }: VocabularyCardProps) {
  // DEBUG: Log the entire word object structure
  console.log('🎯 VOCABULARY CARD WORD DATA:', {
    word: word.word,
    fullWordObject: word,
    hasSemanticMap: !!word.semanticMap,
    semanticMapData: word.semanticMap,
    wordKeys: Object.keys(word)
  });

  // State for expandable sections
  const [showAdditionalExamples, setShowAdditionalExamples] = useState(false);
  const [showWordFamily, setShowWordFamily] = useState(false);
  const [showCollocations, setShowCollocations] = useState(false);
  
  // Prepare pronunciation data from the word or use fallbacks
  const normalizedWord = word.word?.toLowerCase() || '';
  
  // No hardcoded data - we'll use the AI-generated data entirely

  // Log the raw word data to see what we're working with
  console.log(`WORD DATA FOR "${normalizedWord}":`, {
    wordObj: word,
    pronunciation: word.pronunciation,
    syllables: word.syllables,
    stressIndex: word.stressIndex,
    phoneticGuide: word.phoneticGuide
  });
  
  // Handle complex pronunciation object - with type safety
  const getPronunciationData = () => {
    let pronouncedValue = "";
    let syllablesArray: string[] = [];
    let emphasisIdx = 0;
    
    // First get the PHONETIC PRONUNCIATION
    // First check if we have a direct pronunciation string
    if (typeof word.pronunciation === 'string' && word.pronunciation) {
      pronouncedValue = word.pronunciation;
      console.log(`STRING PRONUNCIATION FOR "${normalizedWord}":`, pronouncedValue);
    }
    // Check for pronunciation object with value or ipa field
    else if (word.pronunciation && typeof word.pronunciation === 'object') {
      const pronounceObj = word.pronunciation as any;
      console.log(`OBJECT PRONUNCIATION FOR "${normalizedWord}":`, pronounceObj);
      
      // If we have a direct value/ipa field, use that
      if (pronounceObj.value) {
        pronouncedValue = pronounceObj.value;
      }
      else if (pronounceObj.ipa) {
        pronouncedValue = pronounceObj.ipa;
      }
      else if (pronounceObj.phoneticGuide) {
        pronouncedValue = pronounceObj.phoneticGuide;
      }
      // If no direct pronunciation field but we have syllables, create a phonetic guide
      else if (pronounceObj.syllables && Array.isArray(pronounceObj.syllables) && pronounceObj.syllables.length > 0) {
        const syllables = pronounceObj.syllables;
        const emphIndex = pronounceObj.stressIndex !== undefined ? pronounceObj.stressIndex : 0;
        
        pronouncedValue = syllables.map((s: string, i: number) => 
          i === emphIndex ? s.toUpperCase() : s.toLowerCase()
        ).join('-');
      }
    }
    // Check for direct phoneticGuide field
    else if (word.phoneticGuide) {
      pronouncedValue = word.phoneticGuide;
    }
    
    // Now get the SYLLABLES for the boxes
    // Handle complex pronunciation object
    if (word.pronunciation && typeof word.pronunciation === 'object') {
      const pronounceObj = word.pronunciation as any;
      
      // Get the syllables from the pronunciation object or fall back to word syllables
      syllablesArray = pronounceObj.syllables && Array.isArray(pronounceObj.syllables) && pronounceObj.syllables.length > 0
        ? pronounceObj.syllables
        : word.syllables && Array.isArray(word.syllables) && word.syllables.length > 0
          ? word.syllables
          : word.word?.match(/[bcdfghjklmnpqrstvwxz]*[aeiouy]+[bcdfghjklmnpqrstvwxz]*/gi) || [normalizedWord];
          
      // Get the stress index
      emphasisIdx = pronounceObj.stressIndex !== undefined 
        ? pronounceObj.stressIndex 
        : word.stressIndex !== undefined 
          ? word.stressIndex 
          : 0;
    }
    else {
      // Get syllables from direct field
      syllablesArray = word.syllables && Array.isArray(word.syllables) && word.syllables.length > 0
        ? word.syllables
        : word.word?.match(/[bcdfghjklmnpqrstvwxz]*[aeiouy]+[bcdfghjklmnpqrstvwxz]*/gi) || [normalizedWord];
        
      // Get emphasis index from direct field
      emphasisIdx = word.stressIndex !== undefined ? word.stressIndex : 0;
    }
    
    // If we STILL don't have a pronunciation value, create one from syllables
    if ((!pronouncedValue || pronouncedValue.trim() === "") && syllablesArray.length > 0) {
      pronouncedValue = syllablesArray.map((s, i) => 
        i === emphasisIdx ? s.toUpperCase() : s.toLowerCase()
      ).join('-');
    }
    
    // If all else fails, use the word itself
    if (!pronouncedValue || pronouncedValue.trim() === "") {
      pronouncedValue = normalizedWord.toUpperCase();
    }
    
    return {
      pronunciation: pronouncedValue,
      syllables: syllablesArray,
      emphasisIndex: emphasisIdx
    };
  };
  
  // Define pronunciation data structure with API data or fallbacks
  const wordData = getPronunciationData();

  // Check if we have any expanded content - be more defensive about field checks
  const hasExpandedContent = 
    (word.additionalExamples && Array.isArray(word.additionalExamples) && word.additionalExamples.length > 0) || 
    (word.wordFamily && word.wordFamily.words && Array.isArray(word.wordFamily.words) && word.wordFamily.words.length > 0) || 
    (word.collocations && Array.isArray(word.collocations) && word.collocations.length > 0) ||
    (word.commonCollocations && Array.isArray(word.commonCollocations) && word.commonCollocations.length > 0) ||
    (word.usageNotes && word.usageNotes.trim().length > 0);

  return (
    <div className="bg-blue-50 rounded-md p-4 border-2 border-blue-200 shadow-md">
      {/* Header with Word and Part of Speech - Larger and bolder */}
      <div className="flex justify-between items-center border-b-2 border-blue-200 pb-3 mb-3">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-2xl font-extrabold text-blue-900">{word.word}</h2>
            {word.topicEssential && (
              <span className="bg-red-600 text-white text-xs font-medium px-2 py-1 rounded-md">
                Topic Essential
              </span>
            )}
          </div>
          <p className="text-blue-700 text-sm font-medium">{word.partOfSpeech || 'noun'}</p>
        </div>
        
        {/* Semantic Group Tag */}
        {word.semanticGroup && (
          <div className="bg-blue-100 py-1 px-3 rounded-full flex items-center">
            <Tag className="h-4 w-4 mr-1 text-blue-700" />
            <span className="text-sm font-medium text-blue-800">{word.semanticGroup}</span>
          </div>
        )}
      </div>

      {/* Compact Content Grid */}
      <div className="grid grid-cols-1 gap-3">
        {/* Enhanced Definition System - Backwards Compatible */}
        <div className="space-y-3">
          {/* Core Definition - Primary definition display */}
          <div className="bg-white rounded border-2 border-blue-200 p-3">
            <h3 className="text-blue-800 font-bold flex items-center text-base mb-2">
              <BookOpen className="mr-2 h-4 w-4" />
              Definition
            </h3>
            <p className="text-base font-medium">
              {word.coreDefinition || word.definition || `A definition for ${word.word}`}
            </p>
          </div>

          {/* Simple Explanation - New enhanced field */}
          {word.simpleExplanation && (
            <div className="bg-blue-50 rounded border-2 border-blue-200 p-3">
              <h3 className="text-blue-800 font-bold flex items-center text-base mb-2">
                <Lightbulb className="mr-2 h-4 w-4" />
                Simple Explanation
              </h3>
              <p className="text-base font-medium">
                {word.simpleExplanation}
              </p>
            </div>
          )}

          {/* Contextual Meaning - How it relates to the topic */}
          {word.contextualMeaning && (
            <div className="bg-yellow-50 rounded border-2 border-yellow-200 p-3">
              <h3 className="text-yellow-800 font-bold flex items-center text-base mb-2">
                <Tag className="mr-2 h-4 w-4" />
                In This Topic
              </h3>
              <p className="text-base font-medium">
                {word.contextualMeaning}
              </p>
            </div>
          )}

          {/* Example Section */}
          <div className="bg-white rounded border-2 border-blue-200 p-3">
            <h3 className="text-blue-800 font-bold flex items-center text-base mb-2">
              <MessageSquare className="mr-2 h-4 w-4" />
              Example
            </h3>
            <p className="text-base font-medium italic">
              "{word.levelAppropriateExample || word.example || `This is an example sentence using the word ${word.word}.`}"
            </p>
          </div>
        </div>
        
        {/* Pronunciation Section - Styled EXACTLY like the reference image but with DYNAMIC data */}
        <div className="grid grid-cols-2 gap-3">
          {/* Left side: Image or Example */}
          {lessonImageSrc(word) ? (
            <div className="bg-white rounded-md overflow-hidden h-[170px] border-2 border-blue-200">
              <img 
                src={lessonImageSrc(word) || undefined}
                alt={`Visual representation of ${word.word}`}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="bg-white rounded-md p-4 h-[170px] border-2 border-blue-200 flex flex-col">
              <div className="flex items-center">
                <MessageSquare className="h-5 w-5 text-blue-700 mr-2" />
                <span className="text-blue-700 font-semibold">Example</span>
              </div>
              <p className="text-sm font-medium mt-2 flex-1 flex items-center italic">
                "{word.example || `This is an example sentence using the word ${word.word}.`}"
              </p>
            </div>
          )}
          
          {/* Right side: Definition only (pronunciation removed) */}
          <div className="flex flex-col gap-3">
            {/* Definition Section - Full height */}
            <div className="bg-white rounded-md p-4 border-2 border-blue-200 h-full">
              <div className="flex items-center mb-2">
                <BookOpen className="h-5 w-5 text-blue-700 mr-2" />
                <span className="text-blue-700 font-semibold">Definition</span>
              </div>
              <p className="text-base font-medium mt-2">
                {word.definition || `A definition for ${word.word}`}
              </p>
            </div>
          </div>
        </div>
        
        {/* Row 3: Additional Content - Always visible but compact */}
        <div className="grid grid-cols-1 gap-3">
          {/* Enhanced Additional Examples - showing different contexts */}
          {word.additionalExamples && word.additionalExamples.length > 0 && (
            <div className="bg-white rounded border-2 border-blue-200 p-3">
              <h3 className="text-blue-800 font-bold flex items-center text-base mb-2">
                <MessageSquare className="mr-2 h-4 w-4" />
                More Examples
              </h3>
              <div className="text-base space-y-3">
                {word.additionalExamples.slice(0, 3).map((example, index) => {
                  // Provide context labels for enhanced examples (first 3 are structured)
                  const contextLabels = ['Formal/Academic', 'Everyday/Informal', 'Personal Experience'];
                  return (
                    <div key={index} className="border-l-4 border-blue-400 pl-3">
                      {index < 3 && (
                        <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">
                          {contextLabels[index]}
                        </span>
                      )}
                      <p className="italic font-medium mt-1">
                        "{example}"
                      </p>
                    </div>
                  );
                })}
                {word.additionalExamples.length > 3 && (
                  <p className="text-blue-600 text-sm font-bold">+{word.additionalExamples.length - 3} more examples</p>
                )}
              </div>
            </div>
          )}
          
          {/* Word Family - Always visible */}
          {word.wordFamily && word.wordFamily.words && word.wordFamily.words.length > 0 && (
            <div className="bg-white rounded border-2 border-blue-200 p-3">
              <h3 className="text-blue-800 font-bold flex items-center text-base mb-2">
                <Heart className="mr-2 h-4 w-4" />
                Word Family
              </h3>
              <div className="flex flex-wrap gap-2">
                {word.wordFamily.words.slice(0, 5).map((relatedWord, index) => (
                  <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-bold">
                    {relatedWord}
                  </span>
                ))}
                {word.wordFamily.words.length > 5 && (
                  <span className="text-blue-600 text-sm font-bold">+{word.wordFamily.words.length - 5} more</span>
                )}
              </div>
            </div>
          )}
          
          {/* Common Phrases - Enhanced with new commonCollocations field, backwards compatible */}
          {((word.commonCollocations && Array.isArray(word.commonCollocations) && word.commonCollocations.length > 0) ||
            (word.collocations && Array.isArray(word.collocations) && word.collocations.length > 0)) && (
            <div className="bg-white rounded border-2 border-blue-200 p-3">
              <h3 className="text-blue-800 font-bold flex items-center text-base mb-2">
                <Users className="mr-2 h-4 w-4" />
                Common Phrases
              </h3>
              <div className="flex flex-wrap gap-2">
                {/* Use new commonCollocations field first, fallback to legacy collocations */}
                {(word.commonCollocations || word.collocations || []).slice(0, 3).map((collocation, index) => (
                  <span key={index} className="bg-blue-50 border-2 border-blue-200 text-blue-800 px-3 py-1 rounded text-sm font-bold inline-block">
                    {collocation}
                  </span>
                ))}
                {(word.commonCollocations || word.collocations || []).length > 3 && (
                  <span className="text-blue-600 text-sm font-bold">+{(word.commonCollocations || word.collocations || []).length - 3} more</span>
                )}
              </div>
            </div>
          )}
          
          {/* Usage Notes */}
          {word.usageNotes && (
            <div className="bg-white rounded border-2 border-blue-200 p-3">
              <h3 className="text-blue-800 font-bold flex items-center text-base mb-2">
                <Lightbulb className="mr-2 h-4 w-4" />
                Usage Notes
              </h3>
              <p className="text-base font-medium">
                {word.usageNotes}
              </p>
            </div>
          )}
        </div>
        
        {/* Semantic Map Section */}
        {word.semanticMap && (
          <div className="mt-4">
            <VocabularySemanticMap word={word} />
          </div>
        )}
      </div>
    </div>
  );
}