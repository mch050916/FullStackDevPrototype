/**
 * Translation Service
 * Handles Google Translate API integration for recipe translation
 */

import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';

export interface SupportedLanguage {
  [key: string]: string;
}

export interface TranslationRequest {
  text: string;
  targetLanguage: string;
}

export interface TranslationResponse {
  success: boolean;
  originalText: string;
  translatedText: string;
  targetLanguage: string;
  languageName: string;
  error?: string;
}

export interface IngredientsTranslationRequest {
  ingredients: string[];
  targetLanguage: string;
}

export interface IngredientsTranslationResponse {
  success: boolean;
  originalIngredients: string[];
  translatedIngredients: string[];
  targetLanguage: string;
  languageName: string;
  error?: string;
}

export interface LanguagesResponse {
  success: boolean;
  languages: SupportedLanguage;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  private readonly API_BASE_URL = 'http://118.139.70.153:8080';
  private readonly STUDENT_ID = '33413126';
  
  // Signals for reactive state management
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly supportedLanguages = signal<SupportedLanguage>({});
  
  // Selected languages for the translation feature 
  protected readonly selectedLanguages = signal<string[]>(['es', 'zh', 'ja']); // Spanish, Chinese, Japanese
  
  constructor(private http: HttpClient) {
    // Set fallback languages immediately
    this.supportedLanguages.set({
      'es': 'Spanish',
      'zh': 'Chinese (Simplified)', 
      'ja': 'Japanese'
    });
    this.loadSupportedLanguages();
  }
  
  /**
   * Load supported languages from backend
   */
  private loadSupportedLanguages(): void {
    const currentUserId = 'U-34846'; // Use the current user ID
    this.http.get<LanguagesResponse>(`${this.API_BASE_URL}/api/languages-${this.STUDENT_ID}?userId=${currentUserId}`)
      .pipe(
        catchError(error => {
          console.error('Error loading supported languages:', error);
          this.errorMessage.set('Failed to load supported languages');
          return of({ success: false, languages: {} });
        })
      )
      .subscribe(response => {
        console.log('TranslationService: Languages API response:', response);
        if (response.success) {
          this.supportedLanguages.set(response.languages);
          this.errorMessage.set('');
          console.log('TranslationService: Set supported languages:', response.languages);
        } else {
          this.errorMessage.set('Failed to load supported languages');
        }
      });
  }
  
  /**
   * Translate recipe text to target language
   */
  translateRecipe(text: string, targetLanguage: string): Observable<TranslationResponse> {
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    const currentUserId = 'U-34846'; // Use the current user ID
    const request: TranslationRequest = {
      text: text,
      targetLanguage: targetLanguage
    };
    
    return this.http.post<TranslationResponse>(`${this.API_BASE_URL}/api/translate-recipe-${this.STUDENT_ID}?userId=${currentUserId}`, request)
      .pipe(
        map(response => {
          this.isLoading.set(false);
          if (response.success) {
            this.errorMessage.set('');
            return response;
          } else {
            this.errorMessage.set(response.error || 'Translation failed');
            return response;
          }
        }),
        catchError(error => {
          this.isLoading.set(false);
          console.error('Translation error:', error);
          this.errorMessage.set('Translation service temporarily unavailable');
          return of({
            success: false,
            originalText: text,
            translatedText: text,
            targetLanguage: targetLanguage,
            languageName: this.supportedLanguages()[targetLanguage] || targetLanguage,
            error: 'Translation service temporarily unavailable'
          });
        })
      );
  }
  
  /**
   * Translate recipe ingredients to target language
   */
  translateIngredients(ingredients: string[], targetLanguage: string): Observable<IngredientsTranslationResponse> {
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    const currentUserId = 'U-34846'; // Use the current user ID
    const request: IngredientsTranslationRequest = {
      ingredients: ingredients,
      targetLanguage: targetLanguage
    };
    
    return this.http.post<IngredientsTranslationResponse>(`${this.API_BASE_URL}/api/translate-ingredients-${this.STUDENT_ID}?userId=${currentUserId}`, request)
      .pipe(
        map(response => {
          this.isLoading.set(false);
          if (response.success) {
            this.errorMessage.set('');
            return response;
          } else {
            this.errorMessage.set(response.error || 'Ingredients translation failed');
            return response;
          }
        }),
        catchError(error => {
          this.isLoading.set(false);
          console.error('Ingredients translation error:', error);
          this.errorMessage.set('Ingredients translation service temporarily unavailable');
          return of({
            success: false,
            originalIngredients: ingredients,
            translatedIngredients: ingredients,
            targetLanguage: targetLanguage,
            languageName: this.supportedLanguages()[targetLanguage] || targetLanguage,
            error: 'Ingredients translation service temporarily unavailable'
          });
        })
      );
  }
  
  /**
   * Get available languages for translation
   */
  getAvailableLanguages(): Observable<SupportedLanguage> {
    return this.http.get<LanguagesResponse>(`${this.API_BASE_URL}/api/languages-${this.STUDENT_ID}`)
      .pipe(
        map(response => response.success ? response.languages : {}),
        catchError(error => {
          console.error('Error getting available languages:', error);
          return of({});
        })
      );
  }
  
  /**
   * Get available languages synchronously (for computed signals)
   */
  getAvailableLanguagesSync(): SupportedLanguage {
    return this.supportedLanguages();
  }
  
  /**
   * Get the selected languages for the translation feature
   */
  getSelectedLanguages(): string[] {
    return this.selectedLanguages();
  }
  
  /**
   * Get language name by code
   */
  getLanguageName(languageCode: string): string {
    return this.supportedLanguages()[languageCode] || languageCode;
  }
  
  /**
   * Check if translation is available for a language
   */
  isLanguageSupported(languageCode: string): boolean {
    return languageCode in this.supportedLanguages();
  }
}
