import React, { useState } from 'react';
import {
  Alert,
  Keyboard,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LanguageSelector } from '../components/LanguageSelector';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { ErrorMessage } from '../components/ErrorMessage';
import { mockLLMService } from '../services/MockLLMService';
import { getLanguageName } from '../types/Language';

export const TranslateScreen: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState('en');
  const [targetLanguage, setTargetLanguage] = useState('es');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTranslate = async () => {
    if (!inputText.trim()) {
      Alert.alert('Error', 'Please enter text to translate');
      return;
    }

    if (sourceLanguage === targetLanguage) {
      Alert.alert('Error', 'Source and target languages must be different');
      return;
    }

    Keyboard.dismiss();
    setIsTranslating(true);
    setError(null);
    setTranslatedText('');

    try {
      const result = await mockLLMService.translate(
        inputText,
        sourceLanguage,
        targetLanguage,
      );
      setTranslatedText(result);
    } catch (err) {
      setError('Translation failed. Please try again.');
      console.error('Translation error:', err);
    } finally {
      setIsTranslating(false);
    }
  };


  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <LanguageSelector
          label="From"
          selectedLanguage={sourceLanguage}
          onSelect={setSourceLanguage}
        />
        <LanguageSelector
          label="To"
          selectedLanguage={targetLanguage}
          onSelect={setTargetLanguage}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Text to Translate</Text>
        <TextInput
          style={styles.input}
          multiline
          numberOfLines={6}
          placeholder="Enter text to translate..."
          value={inputText}
          onChangeText={setInputText}
          textAlignVertical="top"
        />
      </View>

      <TouchableOpacity
        style={[styles.button, isTranslating && styles.buttonDisabled]}
        onPress={handleTranslate}
        disabled={isTranslating}>
        <Text style={styles.buttonText}>
          {isTranslating ? 'Translating...' : 'Translate'}
        </Text>
      </TouchableOpacity>

      {isTranslating && <LoadingIndicator size="small" />}

      {error && <ErrorMessage message={error} />}

      {translatedText ? (
        <View style={styles.section}>
          <Text style={styles.label}>
            Translation ({getLanguageName(targetLanguage)})
          </Text>
          <View style={styles.outputContainer}>
            <Text style={styles.outputText}>{translatedText}</Text>
          </View>
        </View>
      ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 120,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  outputContainer: {
    backgroundColor: '#F0F8FF',
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
  },
  outputText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#000',
  },
});
