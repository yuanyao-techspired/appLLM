import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import { LoadingIndicator } from '../components/LoadingIndicator';

export const SettingsScreen: React.FC = () => {
  const {
    modelStatus,
    modelSizeFormatted,
    downloadProgress,
    isLoading,
    downloadModel,
    resetModel,
  } = useAppContext();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const getModelStatusText = () => {
    switch (modelStatus) {
      case 'not_downloaded':
        return 'Not Downloaded';
      case 'downloading':
        return 'Downloading...';
      case 'downloaded':
        return 'Downloaded (Not Loaded)';
      case 'loading':
        return 'Loading...';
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
      case 'downloading':
        return '#007AFF';
      case 'downloaded':
        return '#FF9500';
      case 'loading':
        return '#007AFF';
      case 'loaded':
        return '#34C759';
      default:
        return '#666';
    }
  };

  const handleDownload = async () => {
    if (modelStatus === 'downloading' || isDownloading) {
      return;
    }

    setIsDownloading(true);
    try {
      await downloadModel();
      Alert.alert('Success', 'Model downloaded successfully!');
    } catch (error: any) {
      Alert.alert(
        'Download Failed',
        error.message || 'Failed to download model. Please try again.',
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Model',
      'Are you sure you want to delete the downloaded model? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsResetting(true);
            try {
              await resetModel();
              Alert.alert('Success', 'Model deleted successfully.');
            } catch (error: any) {
              Alert.alert(
                'Reset Failed',
                error.message || 'Failed to delete model. Please try again.',
              );
            } finally {
              setIsResetting(false);
            }
          },
        },
      ],
    );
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
            'The translation model is not downloaded. Click "Download Model" to download it.'}
          {modelStatus === 'downloading' &&
            downloadProgress !== null &&
            `Downloading... ${downloadProgress.toFixed(1)}%`}
          {modelStatus === 'downloading' &&
            downloadProgress === null &&
            'Downloading model file...'}
          {modelStatus === 'downloaded' &&
            'The model file is downloaded but not loaded into memory. It will be loaded automatically when you start translating.'}
          {modelStatus === 'loading' &&
            'The model is currently being loaded into memory. Please wait...'}
          {modelStatus === 'loaded' &&
            'The model is loaded and ready for translations.'}
        </Text>
        {modelStatus === 'downloading' && downloadProgress !== null && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${downloadProgress}%` },
                ]}
              />
            </View>
          </View>
        )}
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
          <Text style={styles.infoValue}>
            {modelSizeFormatted || '~300-400 MB'}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.button,
              (modelStatus === 'downloading' ||
                modelStatus === 'downloaded' ||
                isDownloading ||
                isLoading) &&
                styles.buttonDisabled,
            ]}
            onPress={handleDownload}
            disabled={
              modelStatus === 'downloading' ||
              modelStatus === 'downloaded' ||
              isDownloading ||
              isLoading
            }>
            {isDownloading || modelStatus === 'downloading' ? (
              <View style={styles.buttonContent}>
                <ActivityIndicator size="small" color="#FFF" />
                <Text style={styles.buttonText}>Downloading...</Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>Download Model</Text>
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.button,
              styles.buttonDanger,
              (modelStatus === 'not_downloaded' ||
                modelStatus === 'downloading' ||
                isResetting ||
                isLoading) &&
                styles.buttonDisabled,
            ]}
            onPress={handleReset}
            disabled={
              modelStatus === 'not_downloaded' ||
              modelStatus === 'downloading' ||
              isResetting ||
              isLoading
            }>
            {isResetting ? (
              <View style={styles.buttonContent}>
                <ActivityIndicator size="small" color="#FFF" />
                <Text style={styles.buttonText}>Deleting...</Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>Reset Model</Text>
            )}
          </TouchableOpacity>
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
          <Text style={styles.infoValue}>Phase 3 - Model Management</Text>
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
    backgroundColor: '#007AFF',
  },
  buttonDanger: {
    backgroundColor: '#FF3B30',
  },
  buttonDisabled: {
    backgroundColor: '#F0F0F0',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  buttonTextDisabled: {
    fontSize: 16,
    color: '#999',
  },
  progressContainer: {
    marginTop: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
});


