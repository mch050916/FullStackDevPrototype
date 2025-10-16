/**
 * Language Selector Component
 * Dropdown component for selecting target language for translation
 */

import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslationService, SupportedLanguage } from '../../services/translation.service';

@Component({
  selector: 'app-language-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './language-selector.html',
  styleUrl: './language-selector.css'
})
export class LanguageSelectorComponent {
  private translationService = inject(TranslationService);
  
  // Signals for reactive state management
  protected readonly selectedLanguage = signal<string>('');
  protected readonly isOpen = signal(false);
  
  // Computed properties
  protected readonly availableLanguages = computed(() => {
    const languages = this.translationService.getAvailableLanguagesSync();
    console.log('LanguageSelector: Available languages:', languages);
    return languages;
  });
  protected readonly selectedLanguages = computed(() => {
    const selected = this.translationService.getSelectedLanguages();
    console.log('LanguageSelector: Selected languages:', selected);
    return selected;
  });
  protected readonly filteredLanguages = computed(() => {
    const allLanguages = this.availableLanguages();
    const selected = this.selectedLanguages();
    const filtered = selected.reduce((acc, code) => {
      if (allLanguages[code]) {
        acc[code] = allLanguages[code];
      }
      return acc;
    }, {} as SupportedLanguage);
    console.log('LanguageSelector: Filtered languages:', filtered);
    return filtered;
  });
  
  protected readonly selectedLanguageName = computed(() => {
    const code = this.selectedLanguage();
    return code ? this.translationService.getLanguageName(code) : 'Select Language';
  });
  
  /**
   * Toggle dropdown visibility
   */
  protected toggleDropdown(): void {
    this.isOpen.set(!this.isOpen());
  }
  
  /**
   * Select a language
   */
  protected selectLanguage(languageCode: string): void {
    this.selectedLanguage.set(languageCode);
    this.isOpen.set(false);
  }
  
  /**
   * Close dropdown when clicking outside
   */
  protected closeDropdown(): void {
    this.isOpen.set(false);
  }
  
  /**
   * Get the currently selected language code
   */
  getSelectedLanguageCode(): string {
    return this.selectedLanguage();
  }
  
  /**
   * Set the selected language programmatically
   */
  setSelectedLanguage(languageCode: string): void {
    if (this.translationService.isLanguageSupported(languageCode)) {
      this.selectedLanguage.set(languageCode);
    }
  }
  
  /**
   * Check if a language is currently selected
   */
  hasSelectedLanguage(): boolean {
    return this.selectedLanguage().length > 0;
  }
  
  /**
   * Get language keys for template
   */
  protected getLanguageKeys(): string[] {
    return Object.keys(this.filteredLanguages());
  }
}
