import { Buffer } from 'buffer';

interface VocabularyWord {
  term: string;
  partOfSpeech: string;
  definition: string;
  example: string;
  pronunciation?: {
    syllables: string[];
    stressIndex: number;
    phoneticGuide?: string;
  };
  semanticGroup?: string;
  additionalExamples?: string[];
  wordFamily?: {
    words: string[];
    description: string;
  };
  collocations?: string[];
  usageNotes?: string;
  semanticMap?: {
    synonyms: string[];
    antonyms: string[];
    relatedConcepts: string[];
    contexts: string[];
    associatedWords: string[];
  };
}

interface LessonData {
  title: string;
  level: string;
  sections: Array<{
    type: string;
    words?: VocabularyWord[];
    [key: string]: any;
  }>;
}

export interface WordSheetOptions {
  /** Adds a "Print or save as PDF" button (hidden when printing) to the HTML sheet. */
  printButton?: boolean;
  /** A use-rights line shown in the footer (free library lessons only). */
  useRights?: string;
}

export const WORD_SHEET_LINK = 'https://planwiseesl.com/?utm_source=word_sheet';

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Copy of a value with every string escaped for HTML, so lesson text can't add markup to the sheet. */
function escapeStrings<T>(value: T): T {
  if (typeof value === 'string') return escapeHtml(value) as unknown as T;
  if (Array.isArray(value)) return value.map(escapeStrings) as unknown as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, escapeStrings(item)])) as T;
  }
  return value;
}

/** Text for jsPDF's built-in fonts, which draw Western European characters only: plain quotes and dashes, anything else dropped. */
export function pdfText(value: unknown): string {
  return String(value ?? '')
    .replace(/[\u2018\u2019\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[\u2022\u00B7]/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\u00A1-\u00FF]/g, '')
    .trim();
}

export class PDFGeneratorService {
  
  /**
   * Helper function to ensure semantic map fields are arrays
   */
  private ensureSemanticArray(value: any): string[] {
    if (Array.isArray(value)) {
      return value.filter(item => typeof item === 'string' && item.trim().length > 0);
    }
    if (typeof value === 'string' && value.trim().length > 0) {
      // Handle comma-separated strings
      return value.split(',').map(item => item.trim()).filter(item => item.length > 0);
    }
    return [];
  }

  /**
   * Generates a comprehensive HTML document with all vocabulary information
   * This provides a complete reference with no truncation of any content
   */
  async generateVocabularyReviewHTML(lessonData: LessonData, options: WordSheetOptions = {}): Promise<string> {
    try {
      console.log('Generating comprehensive HTML vocabulary review...');
      
      // Get vocabulary words from the lesson
      const vocabularySection = lessonData.sections.find(section => section.type === 'vocabulary');
      let words: VocabularyWord[] = [];
      
      if (vocabularySection?.words) {
        // Normalize all vocabulary words to ensure compatibility
        words = vocabularySection.words.map(word => escapeStrings(this.normalizeVocabularyWord(word)));
      }
      
      if (words.length === 0) {
        throw new Error('No vocabulary words found in this lesson');
      }
      const safeTitle = escapeHtml(lessonData.title);
      const safeLevel = escapeHtml(lessonData.level);
      
      // Generate HTML for each vocabulary word - with ALL details included
      const vocabularyHtml = words.map(word => {
        // Get color for part of speech
        let posColor = '#6B7280'; // Default gray
        switch(word.partOfSpeech.toLowerCase()) {
          case 'noun': posColor = '#3B82F6'; break; // Blue
          case 'verb': posColor = '#10B981'; break; // Green  
          case 'adjective': posColor = '#F59E0B'; break; // Amber
          case 'adverb': posColor = '#F97316'; break; // Orange
        }
        
        // Handle pronunciation
        let pronunciationHtml = '';
        if (word.pronunciation) {
          let pronText = '';
          if (typeof word.pronunciation === 'string') {
            pronText = word.pronunciation;
          } else if (word.pronunciation.phoneticGuide) {
            pronText = word.pronunciation.phoneticGuide;
          } else if (word.pronunciation.syllables && Array.isArray(word.pronunciation.syllables)) {
            // Handle syllables with stress
            pronText = word.pronunciation.syllables.map((syl, idx) => {
              if (word.pronunciation && typeof word.pronunciation !== 'string' && 
                  'stressIndex' in word.pronunciation && 
                  word.pronunciation.stressIndex === idx) {
                return `<b>${syl}</b>`;
              }
              return syl;
            }).join('-');
          }
          
          if (pronText) {
            pronunciationHtml = `
              <div class="pronunciation">
                <span class="label">Pronunciation:</span> 
                <span class="phonetic">/${pronText}/</span>
              </div>
            `;
          }
        }
        
        // Handle examples - include ALL of them
        let examplesHtml = '';
        if (word.example) {
          examplesHtml = `
            <div class="example">
              <div class="label">Example:</div>
              <div class="example-text">"${word.example}"</div>
            </div>
          `;
        }
        
        // Handle additional examples - include ALL of them
        let additionalExamplesHtml = '';
        if (word.additionalExamples && word.additionalExamples.length > 0) {
          const examplesList = word.additionalExamples.map(ex => 
            `<li>"${ex}"</li>`
          ).join('');
          
          additionalExamplesHtml = `
            <div class="additional-examples">
              <div class="label">Additional Examples:</div>
              <ul class="examples-list">
                ${examplesList}
              </ul>
            </div>
          `;
        }
        
        // Handle word family - include ALL related words
        let wordFamilyHtml = '';
        if (word.wordFamily && word.wordFamily.words && word.wordFamily.words.length > 0) {
          const description = word.wordFamily.description ? 
            `<div class="family-description">${word.wordFamily.description}</div>` : '';
          
          wordFamilyHtml = `
            <div class="word-family">
              <span class="label">Word Family:</span>
              <span class="family-words">${word.wordFamily.words.join(', ')}</span>
              ${description}
            </div>
          `;
        }
        
        // Handle collocations - include ALL of them
        let collocationsHtml = '';
        if (word.collocations && word.collocations.length > 0) {
          collocationsHtml = `
            <div class="collocations">
              <span class="label">Common Collocations:</span>
              <span class="collocation-words">${word.collocations.join(', ')}</span>
            </div>
          `;
        }
        
        // Handle usage notes - include ALL text
        let usageNotesHtml = '';
        if (word.usageNotes) {
          usageNotesHtml = `
            <div class="usage-notes">
              <span class="label">Usage Notes:</span>
              <span class="notes-text">${word.usageNotes}</span>
            </div>
          `;
        }
        
        // Handle semantic map - include ALL relationships
        let semanticMapHtml = '';
        if (word.semanticMap) {
          const semanticMap = word.semanticMap;
          
          // Synonyms
          let synonymsHtml = '';
          const synonymsArray = this.ensureSemanticArray(semanticMap.synonyms);
          if (synonymsArray.length > 0) {
            synonymsHtml = `
              <tr>
                <td class="map-label" style="background-color: #E6F7EC;">Synonyms</td>
                <td class="map-content">${synonymsArray.join(', ')}</td>
              </tr>
            `;
          }
          
          // Antonyms
          let antonymsHtml = '';
          const antonymsArray = this.ensureSemanticArray(semanticMap.antonyms);
          if (antonymsArray.length > 0) {
            antonymsHtml = `
              <tr>
                <td class="map-label" style="background-color: #FEE2E2;">Antonyms</td>
                <td class="map-content">${antonymsArray.join(', ')}</td>
              </tr>
            `;
          }
          
          // Related concepts
          let relatedConceptsHtml = '';
          const relatedConceptsArray = this.ensureSemanticArray(semanticMap.relatedConcepts);
          if (relatedConceptsArray.length > 0) {
            relatedConceptsHtml = `
              <tr>
                <td class="map-label" style="background-color: #E0E7FF;">Related Concepts</td>
                <td class="map-content">${relatedConceptsArray.join(', ')}</td>
              </tr>
            `;
          }
          
          // Contexts
          let contextsHtml = '';
          const contextsArray = this.ensureSemanticArray(semanticMap.contexts);
          if (contextsArray.length > 0) {
            contextsHtml = `
              <tr>
                <td class="map-label" style="background-color: #F3F4F6;">Contexts</td>
                <td class="map-content">${contextsArray.join(', ')}</td>
              </tr>
            `;
          }
          
          // Associated words
          let associatedWordsHtml = '';
          const associatedWordsArray = this.ensureSemanticArray(semanticMap.associatedWords);
          if (associatedWordsArray.length > 0) {
            associatedWordsHtml = `
              <tr>
                <td class="map-label" style="background-color: #FEF3C7;">Associated Words</td>
                <td class="map-content">${associatedWordsArray.join(', ')}</td>
              </tr>
            `;
          }
          
          // Only create the semantic map if we have any content
          if (synonymsHtml || antonymsHtml || relatedConceptsHtml || contextsHtml || associatedWordsHtml) {
            semanticMapHtml = `
              <div class="semantic-map">
                <div class="map-title">Semantic Map</div>
                <table class="map-table">
                  ${synonymsHtml}
                  ${antonymsHtml}
                  ${relatedConceptsHtml}
                  ${contextsHtml}
                  ${associatedWordsHtml}
                </table>
              </div>
            `;
          }
        }
        
        // Combine all sections into a vocabulary card
        return `
          <div class="vocabulary-card" style="border-left-color: ${posColor};">
            <div class="term-container">
              <h2 class="term" style="color: ${posColor};">${word.term}</h2>
              <span class="part-of-speech">(${word.partOfSpeech})</span>
            </div>
            
            ${pronunciationHtml}
            
            <div class="definition">
              <span class="label">Definition:</span>
              <span class="definition-text">${word.definition || 'No definition available'}</span>
            </div>
            
            ${examplesHtml}
            ${additionalExamplesHtml}
            ${wordFamilyHtml}
            ${collocationsHtml}
            ${usageNotesHtml}
            ${semanticMapHtml}
          </div>
        `;
      }).join('');
      
      // Create a complete HTML document with styling
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>${safeTitle} - Vocabulary Review</title>
          <style>
            body {
              font-family: Arial, Helvetica, sans-serif;
              line-height: 1.6;
              color: #333;
              margin: 0;
              padding: 20px;
              background-color: #f9fafb;
            }
            
            .brand-header {
              background: linear-gradient(135deg, #051d40 0%, #0a2854 100%);
              color: white;
              padding: 20px 30px;
              margin: -20px -20px 40px -20px;
              border-radius: 0 0 12px 12px;
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            }
            
            .brand-line {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 8px;
            }
            
            .brand-logo {
              font-size: 1.5em;
              font-weight: 700;
              color: #edc437;
            }
            
            .brand-url {
              font-size: 1.1em;
              color: #edc437;
              font-weight: 500;
            }
            
            .brand-tagline {
              font-size: 0.95em;
              color: #e5e7eb;
              font-weight: 400;
              text-align: center;
            }
            
            .lesson-header {
              text-align: center;
              margin-bottom: 40px;
            }
            
            h1 {
              color: #3B82F6;
              margin-bottom: 10px;
            }
            
            .subtitle {
              color: #6B7280;
              font-size: 18px;
              margin-bottom: 20px;
            }
            
            .introduction {
              background-color: #f0f9ff;
              padding: 15px;
              border-radius: 8px;
              margin-bottom: 30px;
            }
            
            .vocabulary-card {
              background-color: white;
              border-radius: 8px;
              box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
              padding: 20px;
              margin-bottom: 30px;
              border-left: 5px solid #3B82F6;
            }
            
            .term-container {
              display: flex;
              align-items: baseline;
              margin-bottom: 10px;
              border-bottom: 1px solid #e5e7eb;
              padding-bottom: 10px;
            }
            
            .term {
              font-size: 24px;
              font-weight: bold;
              margin: 0;
              margin-right: 10px;
            }
            
            .part-of-speech {
              font-style: italic;
              color: #6B7280;
            }
            
            .pronunciation {
              margin-bottom: 10px;
            }
            
            .phonetic {
              font-style: italic;
              color: #6B7280;
            }
            
            .definition {
              margin-bottom: 15px;
            }
            
            .example {
              background-color: #f3f4f6;
              padding: 10px 15px;
              border-radius: 4px;
              margin-bottom: 15px;
              border-left: 4px solid #3B82F6;
            }
            
            .example-text {
              font-style: italic;
              padding-left: 10px;
            }
            
            .additional-examples {
              margin-bottom: 15px;
            }
            
            .examples-list {
              font-style: italic;
              color: #4B5563;
            }
            
            .examples-list li {
              margin-bottom: 8px;
            }
            
            .word-family, .collocations, .usage-notes {
              margin-bottom: 15px;
              padding: 10px;
              background-color: #FAFAFA;
              border-radius: 4px;
            }
            
            .label {
              font-weight: bold;
              color: #374151;
              margin-right: 5px;
            }
            
            .family-description {
              font-style: italic;
              color: #6B7280;
              margin-top: 5px;
              padding-left: 15px;
            }
            
            .semantic-map {
              margin-top: 20px;
            }
            
            .map-title {
              font-weight: bold;
              color: #4B5563;
              font-size: 18px;
              margin-bottom: 10px;
            }
            
            .map-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 10px;
              border: 1px solid #e5e7eb;
            }
            
            .map-table td {
              border: 1px solid #d1d5db;
              padding: 8px 12px;
            }
            
            .map-label {
              font-weight: bold;
              width: 25%;
            }
            
            .map-content {
              width: 75%;
            }
            
            .footer {
              margin-top: 40px;
              border-top: 2px solid #e5e7eb;
              padding-top: 20px;
              background: #f9fafb;
              margin-left: -20px;
              margin-right: -20px;
              margin-bottom: -20px;
              padding-left: 20px;
              padding-right: 20px;
              padding-bottom: 20px;
            }
            
            .footer-content {
              display: flex;
              justify-content: space-between;
              align-items: center;
              flex-wrap: wrap;
              gap: 15px;
            }
            
            .generation-info {
              color: #6B7280;
              font-size: 0.9em;
            }
            
            .brand-footer {
              text-align: right;
            }
            
            .powered-by {
              color: #051d40;
              font-size: 0.95em;
              margin-bottom: 4px;
            }
            
            .footer-tagline {
              color: #6B7280;
              font-size: 0.85em;
              font-style: italic;
            }
            
            @media print {
              .no-print {
                display: none !important;
              }

              body {
                background-color: white;
              }
              
              .vocabulary-card {
                break-inside: avoid;
                page-break-inside: avoid;
                box-shadow: none;
                border: 1px solid #e5e7eb;
              }
              
              .introduction {
                background-color: #f8f9fa;
              }
              
              .example {
                background-color: #f8f9fa;
              }
            }
          </style>
        </head>
        <body>
          <div class="brand-header">
            <div class="brand-line">
              <div class="brand-logo">
                <a href="https://planwiseesl.com" target="_blank" style="color: inherit; text-decoration: none;">
                  PlanWise ESL
                </a>
              </div>
              <div class="brand-url">
                <a href="https://planwiseesl.com" target="_blank" style="color: #051d40; text-decoration: none; font-weight: 500;">planwiseesl.com</a>
              </div>
            </div>
            <div class="brand-tagline">Ready-to-teach ESL lessons</div>
          </div>
          
          <div class="lesson-header">
            <h1>${safeTitle}</h1>
            <div class="subtitle">Vocabulary Review • CEFR Level ${safeLevel} • ${words.length} Words</div>
          </div>
          ${options.printButton ? '<div class="no-print" style="text-align:center;margin:0 0 16px;"><button onclick="window.print()" style="font:600 15px Arial,sans-serif;padding:10px 18px;border:0;border-radius:8px;background:#051d40;color:#fff;cursor:pointer;">Print or save as PDF</button></div>' : ''}
          
          <div class="introduction">
            <p>This vocabulary review contains comprehensive information about each word including definitions, examples, word families, collocations, and usage notes. Study these words to enhance your vocabulary and understanding.</p>
            <p><strong>Color Key:</strong> <span style="color: #3B82F6">■</span> Nouns • <span style="color: #10B981">■</span> Verbs • <span style="color: #F59E0B">■</span> Adjectives • <span style="color: #F97316">■</span> Adverbs</p>
          </div>
          
          <div class="vocabulary-content">
            ${vocabularyHtml}
          </div>
          
          <div class="footer">
            <div class="footer-content">
              <div class="generation-info">
                <a href="${WORD_SHEET_LINK}" target="_blank" rel="noopener noreferrer" style="color: #6B7280; text-decoration: none;">Made with PlanWise ESL</a>
              </div>
              ${options.useRights ? `<div class="use-rights" style="margin-top: 6px; color: #6B7280; font-size: 12px;">${escapeHtml(options.useRights)}</div>` : ''}
            </div>
          </div>
        </body>
        </html>
      `;
      
      return htmlContent;
    } catch (error: any) {
      console.error('HTML generation error:', error);
      throw new Error(`HTML generation failed: ${error.message}`);
    }
  }
  private getPartOfSpeechColor(partOfSpeech: string): string {
    const colors: Record<string, string> = {
      'noun': '#3B82F6',      // Blue
      'verb': '#10B981',      // Green  
      'adjective': '#F59E0B', // Yellow/Amber
      'adverb': '#F97316',    // Orange
      'preposition': '#6B7280', // Gray
      'conjunction': '#6B7280', // Gray
      'article': '#6B7280',     // Gray
      'pronoun': '#8B5CF6',     // Purple
    };
    
    return colors[partOfSpeech.toLowerCase()] || '#6B7280';
  }

  private getSemanticGroupColor(group: string): string {
    const colors: Record<string, string> = {
      'business': '#1E40AF',
      'technology': '#7C3AED', 
      'nature': '#059669',
      'emotions': '#DC2626',
      'culture': '#92400E',
      'education': '#0D9488',
      'health': '#C2410C',
      'travel': '#0891B2',
    };
    
    // Generate consistent color based on group name if not predefined
    if (!group || !colors[group.toLowerCase()]) {
      const hash = group?.split('').reduce((a, b) => {
        a = ((a << 5) - a) + b.charCodeAt(0);
        return a & a;
      }, 0) || 0;
      
      const hue = Math.abs(hash) % 360;
      return `hsl(${hue}, 60%, 45%)`;
    }
    
    return colors[group.toLowerCase()];
  }

  private formatPronunciation(pronunciation: any): string {
    if (typeof pronunciation === 'string') {
      return pronunciation;
    }
    
    if (pronunciation?.syllables && pronunciation?.stressIndex !== undefined) {
      const syllables = pronunciation.syllables.map((syl: string, index: number) => {
        return index === pronunciation.stressIndex ? `<strong>${syl}</strong>` : syl;
      });
      return syllables.join('-');
    }
    
    return pronunciation?.phoneticGuide || '';
  }

  private normalizeVocabularyWord(word: any): VocabularyWord {
    // Handle different field names from older lessons
    const term = word.term || word.word || 'Unknown Word';
    const definition = word.definition || 'No definition available';
    const example = word.example || `Example sentence using "${term}".`;
    const partOfSpeech = word.partOfSpeech || word.pos || 'noun';
    
    // Handle pronunciation field which can be string or object
    let pronunciation = undefined;
    if (word.pronunciation) {
      if (typeof word.pronunciation === 'string') {
        pronunciation = {
          syllables: [word.pronunciation],
          stressIndex: 0,
          phoneticGuide: word.pronunciation
        };
      } else if (typeof word.pronunciation === 'object') {
        pronunciation = {
          syllables: word.pronunciation.syllables || [word.pronunciation.value || word.pronunciation.ipa || term],
          stressIndex: word.pronunciation.stressIndex || 0,
          phoneticGuide: word.pronunciation.phoneticGuide || word.pronunciation.value || word.pronunciation.ipa
        };
      }
    } else if (word.syllables && Array.isArray(word.syllables)) {
      pronunciation = {
        syllables: word.syllables,
        stressIndex: word.stressIndex || 0,
        phoneticGuide: word.phoneticGuide
      };
    }

    return {
      term,
      partOfSpeech,
      definition,
      example,
      pronunciation,
      semanticGroup: word.semanticGroup || word.category || word.group,
      additionalExamples: Array.isArray(word.additionalExamples) ? word.additionalExamples : 
                          Array.isArray(word.examples) ? word.examples.slice(1) : [],
      wordFamily: word.wordFamily || (word.relatedWords ? {
        words: Array.isArray(word.relatedWords) ? word.relatedWords : [],
        description: word.wordFamilyDescription || ''
      } : undefined),
      collocations: Array.isArray(word.collocations) ? word.collocations : [],
      usageNotes: word.usageNotes || word.usage,
      semanticMap: word.semanticMap
    };
  }

  private generateHTML(lessonData: LessonData): string {
    const vocabularySection = lessonData.sections.find(section => section.type === 'vocabulary');
    let words: VocabularyWord[] = [];

    if (vocabularySection?.words) {
      // Normalize all vocabulary words to ensure compatibility
      words = vocabularySection.words.map(word => this.normalizeVocabularyWord(word));
    } else {
      // Fallback: Look for vocabulary in different formats
      for (const section of lessonData.sections) {
        // Check for targetVocabulary field
        if (section.targetVocabulary) {
          if (Array.isArray(section.targetVocabulary)) {
            words = section.targetVocabulary.map(word => this.normalizeVocabularyWord(
              typeof word === 'string' ? { word, definition: 'No definition available' } : word
            ));
          } else if (typeof section.targetVocabulary === 'object') {
            // Handle object format where keys are words and values are definitions
            words = Object.entries(section.targetVocabulary).map(([term, definition]) => 
              this.normalizeVocabularyWord({
                word: term,
                definition: typeof definition === 'string' ? definition : 'No definition available'
              })
            );
          }
          break;
        }
        
        // Check for vocabulary field
        if (section.vocabulary) {
          if (Array.isArray(section.vocabulary)) {
            words = section.vocabulary.map(word => this.normalizeVocabularyWord(
              typeof word === 'string' ? { word, definition: 'No definition available' } : word
            ));
          } else if (typeof section.vocabulary === 'object') {
            words = Object.entries(section.vocabulary).map(([term, definition]) => 
              this.normalizeVocabularyWord({
                word: term,
                definition: typeof definition === 'string' ? definition : 'No definition available'
              })
            );
          }
          break;
        }
      }
    }

    // If still no words found, generate a notice
    if (words.length === 0) {
      words = [{
        term: 'No Vocabulary Found',
        partOfSpeech: 'notice',
        definition: 'This lesson does not contain extractable vocabulary words.',
        example: 'Please regenerate the lesson to include vocabulary words.'
      }];
    }

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Vocabulary Review - ${lessonData.title}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #1F2937;
          background: #FFFFFF;
          padding: 20px;
        }
        
        .brand-header {
          background: linear-gradient(135deg, #051d40 0%, #0a2854 100%);
          color: white;
          padding: 20px 30px;
          margin: -20px -20px 30px -20px;
          border-radius: 0 0 12px 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        
        .brand-line {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        
        .brand-logo {
          font-size: 1.5em;
          font-weight: 700;
          color: #edc437;
        }
        
        .brand-url {
          font-size: 1.1em;
          color: #edc437;
          font-weight: 500;
        }
        
        .brand-tagline {
          font-size: 0.95em;
          color: #e5e7eb;
          font-weight: 400;
          text-align: center;
        }
        
        .lesson-header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 3px solid #3B82F6;
          padding-bottom: 20px;
        }
        
        .lesson-title {
          font-size: 28px;
          font-weight: bold;
          color: #1E40AF;
          margin-bottom: 8px;
        }
        
        .lesson-subtitle {
          font-size: 16px;
          color: #6B7280;
          font-weight: 500;
        }
        
        .color-key {
          background: #F8FAFC;
          border: 2px solid #E5E7EB;
          border-radius: 12px;
          padding: 20px;
          margin: 20px 0;
        }
        
        .color-key h3 {
          font-size: 18px;
          margin-bottom: 15px;
          color: #374151;
          text-align: center;
        }
        
        .key-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 12px;
          margin-bottom: 15px;
        }
        
        .key-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }
        
        .color-dot {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        
        .key-symbols {
          display: flex;
          justify-content: center;
          gap: 20px;
          font-size: 14px;
          color: #6B7280;
          margin-top: 10px;
        }
        
        .vocabulary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 20px;
          margin-top: 30px;
        }
        
        .word-card {
          background: #FFFFFF;
          border: 2px solid #E5E7EB;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          break-inside: avoid;
        }
        
        .word-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 1px solid #E5E7EB;
        }
        
        .word-term {
          font-size: 24px;
          font-weight: bold;
          color: #1F2937;
        }
        
        .pos-tag {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          color: white;
          text-transform: uppercase;
        }
        
        .pronunciation {
          font-size: 14px;
          color: #6B7280;
          font-style: italic;
          margin-left: auto;
        }
        
        .definition {
          font-size: 16px;
          color: #374151;
          margin-bottom: 15px;
          font-weight: 500;
        }
        
        .example {
          background: #F3F4F6;
          padding: 12px;
          border-radius: 8px;
          border-left: 4px solid #3B82F6;
          margin-bottom: 15px;
          font-style: italic;
          color: #4B5563;
        }
        
        .word-details {
          display: grid;
          gap: 12px;
        }
        
        .detail-section {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          align-items: flex-start;
        }
        
        .detail-label {
          font-weight: 600;
          color: #374151;
          font-size: 14px;
          min-width: 80px;
        }
        
        .detail-content {
          flex: 1;
          font-size: 14px;
          color: #6B7280;
        }
        
        .word-list {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        
        .word-tag {
          background: #EDF2F7;
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 12px;
          color: #4A5568;
          border: 1px solid #CBD5E0;
        }
        
        .semantic-section {
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px solid #E5E7EB;
        }
        
        .semantic-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 10px;
          margin-top: 8px;
        }
        
        .semantic-item {
          text-align: center;
        }
        
        .semantic-label {
          font-size: 11px;
          font-weight: 600;
          color: #6B7280;
          text-transform: uppercase;
          margin-bottom: 4px;
        }
        
        .semantic-words {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 4px;
        }
        
        .semantic-tag {
          background: #F0FDF4;
          color: #166534;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 11px;
          border: 1px solid #BBFFC7;
        }
        
        .usage-notes {
          background: #FEF3C7;
          border: 1px solid #F59E0B;
          border-radius: 6px;
          padding: 8px;
          font-size: 13px;
          color: #92400E;
          margin-top: 10px;
        }
        
        .semantic-group-tag {
          position: absolute;
          top: -8px;
          right: 15px;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          color: white;
          text-transform: uppercase;
        }
        
        .word-card {
          position: relative;
        }
        
        @media print {
          body {
            padding: 15px;
          }
          
          .vocabulary-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .word-card {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
        
        .footer {
          margin-top: 40px;
          border-top: 2px solid #e5e7eb;
          padding-top: 20px;
          background: #f8fafc;
          margin-left: -20px;
          margin-right: -20px;
          margin-bottom: -20px;
          padding-left: 20px;
          padding-right: 20px;
          padding-bottom: 20px;
        }
        
        .footer-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
        }
        
        .generation-info {
          color: #6B7280;
          font-size: 0.9em;
        }
        
        .brand-footer {
          text-align: right;
        }
        
        .powered-by {
          color: #051d40;
          font-size: 0.95em;
          margin-bottom: 4px;
        }
        
        .footer-tagline {
          color: #6B7280;
          font-size: 0.85em;
          font-style: italic;
        }
      </style>
    </head>
    <body>
      <div class="brand-header">
        <div class="brand-line">
          <div class="brand-logo">🎯 PlanWise ESL</div>
          <div class="brand-url">planwiseesl.com</div>
        </div>
        <div class="brand-tagline">Ready-to-teach ESL lessons</div>
      </div>
      
      <div class="lesson-header">
        <h1 class="lesson-title">${lessonData.title}</h1>
        <p class="lesson-subtitle">Vocabulary Review • CEFR Level ${lessonData.level} • ${words.length} Words</p>
      </div>
      
      <div class="color-key">
        <h3>🎨 Color Key</h3>
        <div class="key-grid">
          <div class="key-item">
            <div class="color-dot" style="background-color: #3B82F6;"></div>
            <span>Nouns</span>
          </div>
          <div class="key-item">
            <div class="color-dot" style="background-color: #10B981;"></div>
            <span>Verbs</span>
          </div>
          <div class="key-item">
            <div class="color-dot" style="background-color: #F59E0B;"></div>
            <span>Adjectives</span>
          </div>
          <div class="key-item">
            <div class="color-dot" style="background-color: #F97316;"></div>
            <span>Adverbs</span>
          </div>
        </div>
        <div class="key-symbols">
          <span>💭 Example Sentence</span>
          <span>🔗 Related Words</span>
          <span>📝 Usage Notes</span>
        </div>
      </div>
      
      <div class="vocabulary-grid">
        ${words.map(word => `
          <div class="word-card">
            ${word.semanticGroup ? `
              <div class="semantic-group-tag" style="background-color: ${this.getSemanticGroupColor(word.semanticGroup)};">
                ${word.semanticGroup}
              </div>
            ` : ''}
            
            <div class="word-header">
              <h2 class="word-term">${word.term}</h2>
              <span class="pos-tag" style="background-color: ${this.getPartOfSpeechColor(word.partOfSpeech)};">
                ${word.partOfSpeech}
              </span>
              ${word.pronunciation ? `
                <span class="pronunciation">/${this.formatPronunciation(word.pronunciation)}/</span>
              ` : ''}
            </div>
            
            <div class="definition">
              ${word.definition}
            </div>
            
            <div class="example">
              💭 ${word.example}
            </div>
            
            <div class="word-details">
              ${word.collocations && word.collocations.length > 0 ? `
                <div class="detail-section">
                  <span class="detail-label">🔗 With:</span>
                  <div class="word-list">
                    ${word.collocations.map(collocation => `
                      <span class="word-tag">${collocation}</span>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
              
              ${word.wordFamily && word.wordFamily.words.length > 0 ? `
                <div class="detail-section">
                  <span class="detail-label">👨‍👩‍👧‍👦 Family:</span>
                  <div class="word-list">
                    ${word.wordFamily.words.map(familyWord => `
                      <span class="word-tag">${familyWord}</span>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
            
            ${word.semanticMap ? `
              <div class="semantic-section">
                <div class="semantic-grid">
                  ${word.semanticMap.synonyms && word.semanticMap.synonyms.length > 0 ? `
                    <div class="semantic-item">
                      <div class="semantic-label">Similar</div>
                      <div class="semantic-words">
                        ${word.semanticMap.synonyms.slice(0, 3).map(syn => `
                          <span class="semantic-tag">${syn}</span>
                        `).join('')}
                      </div>
                    </div>
                  ` : ''}
                  
                  ${word.semanticMap.contexts && word.semanticMap.contexts.length > 0 ? `
                    <div class="semantic-item">
                      <div class="semantic-label">Used in</div>
                      <div class="semantic-words">
                        ${word.semanticMap.contexts.slice(0, 2).map(context => `
                          <span class="semantic-tag">${context}</span>
                        `).join('')}
                      </div>
                    </div>
                  ` : ''}
                </div>
              </div>
            ` : ''}
            
            ${word.usageNotes ? `
              <div class="usage-notes">
                📝 ${word.usageNotes}
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
      
      <div class="footer">
        <div class="footer-content">
          <div class="generation-info">Generated on ${new Date().toLocaleDateString()}</div>
          <div class="brand-footer">
            <div class="powered-by">Powered by <a href="https://planwiseesl.com" target="_blank" rel="noopener noreferrer" style="color: #051d40; font-weight: 700; text-decoration: none;">PlanWise ESL</a></div>
            <div class="footer-tagline">Browse free A1–C2 ESL lessons at <a href="https://planwiseesl.com/esl-lessons" target="_blank" rel="noopener noreferrer" style="color: #051d40;">planwiseesl.com/esl-lessons</a></div>
          </div>
        </div>
      </div>
    </body>
    </html>
    `;
  }

  /**
   * The same words as the HTML sheet, as a PDF. jsPDF's built-in fonts only
   * draw Western European characters, so text is tidied to that range first
   * (curly quotes and dashes become plain ones) and IPA pronunciations fall
   * back to the syllables. Nothing is cut short: long text wraps and moves to
   * the next page.
   */
  async generateVocabularyReviewPDF(lessonData: LessonData): Promise<Buffer> {
    try {
      const vocabularySection = lessonData.sections.find(section => section.type === 'vocabulary');
      const words: VocabularyWord[] = (vocabularySection?.words ?? []).map(word => this.normalizeVocabularyWord(word));
      if (words.length === 0) {
        throw new Error('No vocabulary words found in this lesson');
      }

      // Loaded on first use so jsPDF isn't loaded at server start-up.
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

      const LEFT = 20;
      const RIGHT = 190;
      const WIDTH = RIGHT - LEFT;
      const BOTTOM = 276;
      const LABEL_X = 56;
      const clean = pdfText;

      let y = 20;
      const ensureSpace = (needed: number) => {
        if (y + needed > BOTTOM) {
          doc.addPage();
          y = 20;
        }
      };

      /** A bold label with wrapped text beside it; moves to a new page first if it won't fit. */
      const labelled = (label: string, text: string, size = 9.5) => {
        const value = clean(text);
        if (!value) return;
        doc.setFontSize(size);
        doc.setFont('helvetica', 'normal');
        const lines: string[] = doc.splitTextToSize(value, RIGHT - LABEL_X);
        const lineHeight = size * 0.45;
        ensureSpace(lines.length * lineHeight + 2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(50, 50, 50);
        doc.text(label, LEFT, y);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(60, 60, 60);
        doc.text(lines, LABEL_X, y);
        y += lines.length * lineHeight + 2;
      };

      // ---- TITLE ----
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(30, 64, 175);
      const titleLines: string[] = doc.splitTextToSize(clean(lessonData.title), WIDTH);
      doc.text(titleLines, 105, y, { align: 'center' });
      y += titleLines.length * 8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(107, 114, 128);
      doc.text(`Vocabulary Review - CEFR Level ${clean(lessonData.level)} - ${words.length} Words`, 105, y, { align: 'center' });
      y += 4;
      doc.setDrawColor(59, 130, 246);
      doc.setLineWidth(0.5);
      doc.line(LEFT, y, RIGHT, y);
      y += 8;

      // ---- WORDS ----
      words.forEach(word => {
        let posColor: number[] = [107, 114, 128];
        switch (word.partOfSpeech.toLowerCase()) {
          case 'noun': posColor = [59, 130, 246]; break;
          case 'verb': posColor = [16, 185, 129]; break;
          case 'adjective': posColor = [245, 158, 11]; break;
          case 'adverb': posColor = [249, 115, 22]; break;
        }

        // Keep the word's heading, definition and first example together.
        ensureSpace(45);

        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(50, 50, 50);
        const term = clean(word.term);
        doc.text(term, LEFT, y);
        const termWidth = doc.getTextWidth(term);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(100, 100, 100);
        doc.text(`(${clean(word.partOfSpeech)})`, LEFT + termWidth + 2, y);
        doc.setDrawColor(posColor[0], posColor[1], posColor[2]);
        doc.setLineWidth(0.6);
        doc.line(LEFT, y + 2, LEFT + termWidth + 5, y + 2);

        const pronunciation = this.pronunciationForPDF(word);
        if (pronunciation) {
          doc.setFontSize(10);
          doc.setFont('helvetica', 'italic');
          doc.text(pronunciation, RIGHT, y, { align: 'right' });
        }
        y += 8;

        labelled('Definition:', word.definition || 'No definition available', 10);

        // The main example, in a tinted box that grows with the sentence.
        const example = clean(word.example);
        if (example) {
          doc.setFontSize(10);
          doc.setFont('helvetica', 'italic');
          const lines: string[] = doc.splitTextToSize(`"${example}"`, WIDTH - 12);
          const boxHeight = lines.length * 4.5 + 4;
          ensureSpace(boxHeight + 3);
          doc.setFillColor(245, 245, 245);
          doc.rect(LEFT, y - 3, WIDTH, boxHeight, 'F');
          doc.setFillColor(posColor[0], posColor[1], posColor[2]);
          doc.rect(LEFT, y - 3, 1, boxHeight, 'F');
          doc.setTextColor(80, 80, 80);
          doc.text(lines, LEFT + 5, y + 1);
          doc.setFont('helvetica', 'normal');
          y += boxHeight + 2;
        }

        const more = (word.additionalExamples ?? []).map(clean).filter(Boolean);
        if (more.length > 0) labelled('More examples:', more.map(item => `"${item}"`).join('\n'));

        const family = (word.wordFamily?.words ?? []).map(clean).filter(Boolean);
        if (family.length > 0) {
          labelled('Word family:', family.join(', '));
          labelled('', word.wordFamily?.description ?? '');
        }
        labelled('Common with:', (word.collocations ?? []).map(clean).filter(Boolean).join(', '));
        labelled('Usage notes:', word.usageNotes ?? '');

        const map = word.semanticMap;
        if (map) {
          const rows: Array<[string, string[]]> = [
            ['Synonyms:', this.ensureSemanticArray(map.synonyms)],
            ['Antonyms:', this.ensureSemanticArray(map.antonyms)],
            ['Related ideas:', this.ensureSemanticArray(map.relatedConcepts)],
            ['Contexts:', this.ensureSemanticArray(map.contexts)],
            ['Associated words:', this.ensureSemanticArray(map.associatedWords)],
          ];
          rows.forEach(([label, items]) => {
            if (items.length > 0) labelled(label, items.map(clean).filter(Boolean).join(', '), 9);
          });
        }

        y += 2;
        ensureSpace(8);
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.2);
        doc.line(LEFT, y, RIGHT, y);
        y += 8;
      });

      // ---- FOOTER ON EVERY PAGE ----
      const pageCount = doc.getNumberOfPages();
      for (let page = 1; page <= pageCount; page++) {
        doc.setPage(page);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Made with PlanWise ESL - Page ${page} of ${pageCount}`, 105, 287, { align: 'center' });
      }

      return Buffer.from(doc.output('arraybuffer'));
    } catch (error: any) {
      console.error('PDF generation error:', error);
      throw new Error(`PDF generation failed: ${error.message}`);
    }
  }

  /** The pronunciation for the PDF: the phonetic guide when it is plain text, otherwise the syllables with the stressed one in capitals. */
  private pronunciationForPDF(word: VocabularyWord): string {
    const pronunciation: any = word.pronunciation;
    if (!pronunciation) return '';
    if (typeof pronunciation === 'string') return pdfText(pronunciation);
    const guide = typeof pronunciation.phoneticGuide === 'string' ? pronunciation.phoneticGuide.trim() : '';
    // IPA symbols can't be drawn with the PDF's built-in fonts, so those fall back to the syllables.
    if (guide && pdfText(guide) === guide) return `/${guide}/`;
    const syllables: unknown[] = Array.isArray(pronunciation.syllables) ? pronunciation.syllables : [];
    const spoken = syllables
      .map((syllable, index) => (index === pronunciation.stressIndex ? pdfText(syllable).toUpperCase() : pdfText(syllable)))
      .filter(Boolean);
    return spoken.join('-');
  }
}

export const pdfGeneratorService = new PDFGeneratorService();
