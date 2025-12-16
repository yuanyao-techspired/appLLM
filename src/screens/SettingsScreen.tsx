import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppContext } from '../context/AppContext';

export const SettingsScreen: React.FC = () => {
  const { modelStatus } = useAppContext();

  const getModelStatusText = () => {
    switch (modelStatus) {
      case 'not_downloaded':
        return 'Not Downloaded';
      case 'downloaded':
        return 'Downloaded';
      case 'loaded':
        return 'Loaded';
      default:
        return 'Unknown';
    }
  };

  const getModelStatusColor = () => {
    switch (modelStatus) {
      case 'not_downloaded':
        return '#FF3B30';
      case 'downloaded':
        return '#FF9500';
      case 'loaded':
        return '#34C759';
      default:
        return '#666';
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Model Status</Text>
        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusIndicator,
              { backgroundColor: getModelStatusColor() },
            ]}
          />
          <Text style={styles.statusText}>{getModelStatusText()}</Text>
        </View>
        <Text style={styles.statusDescription}>
          {modelStatus === 'not_downloaded' &&
            'The translation model is not downloaded. Download it in a later phase to enable translations.'}
          {modelStatus === 'downloaded' &&
            'The model file is downloaded but not loaded into memory.'}
          {modelStatus === 'loaded' &&
            'The model is loaded and ready for translations.'}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Model Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Model:</Text>
          <Text style={styles.infoValue}>Qwen2.5-0.5B-Instruct</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Quantization:</Text>
          <Text style={styles.infoValue}>4-bit GGUF</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Size:</Text>
          <Text style={styles.infoValue}>~300-400 MB</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        <View style={styles.buttonContainer}>
          <View style={[styles.button, styles.buttonDisabled]}>
            <Text style={styles.buttonTextDisabled}>
              Download Model (Phase 3)
            </Text>
          </View>
        </View>
        <View style={styles.buttonContainer}>
          <View style={[styles.button, styles.buttonDisabled]}>
            <Text style={styles.buttonTextDisabled}>Reset Model (Phase 3)</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Version:</Text>
          <Text style={styles.infoValue}>0.0.1</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Phase:</Text>
          <Text style={styles.infoValue}>Phase 1 - Foundation & UI</Text>
        </View>
      </View>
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
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 16,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  statusDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  buttonContainer: {
    marginBottom: 12,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#F0F0F0',
  },
  buttonTextDisabled: {
    fontSize: 16,
    color: '#999',
  },
});
