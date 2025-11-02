import { Ionicons } from '@expo/vector-icons';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Dimensions, StyleSheet, Text, TouchableOpacity, Vibration, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

export default function FlashlightTab() {
  const [permission, requestPermission] = useCameraPermissions();
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [cameraType, setCameraType] = useState<CameraType>('back');
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [isStrobeActive, setIsStrobeActive] = useState(false);
  const cameraRef = useRef<any>(null);
  const { currentTheme } = useTheme();

  const styles = createStyles(currentTheme);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      // Turn off flashlight when component unmounts
      if (flashlightOn) {
        setFlashlightOn(false);
      }
    };
  }, []);

  const toggleFlashlight = async () => {
    if (!permission?.granted) {
      Alert.alert('Permission Required', 'Camera permission is needed to control the flashlight.');
      return;
    }

    try {
      if (flashlightOn) {
        setFlashlightOn(false);
        Vibration.vibrate(50);
      } else {
        setFlashlightOn(true);
        Vibration.vibrate(50);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to control flashlight. Your device might not support this feature.');
    }
  };

  const sosMode = async () => {
    if (!permission?.granted) return;

    if (isSOSActive) {
      setIsSOSActive(false);
      return;
    }

    setIsSOSActive(true);
    Alert.alert('SOS Mode', 'SOS signal activated (simulated)');
    
    // SOS pattern vibration feedback
    Vibration.vibrate([100, 100, 100, 300, 300, 300, 100, 100, 100]);
    
    // Visual SOS pattern with flashlight
    const pattern = [100, 100, 100, 300, 300, 300, 100, 100, 100];
    let count = 0;

    const flashInterval = setInterval(() => {
      if (count >= pattern.length || !isSOSActive) {
        clearInterval(flashInterval);
        setFlashlightOn(false);
        setIsSOSActive(false);
        return;
      }

      setFlashlightOn(prev => !prev);
      count++;
    }, 100);

    // Auto stop after pattern completes
    setTimeout(() => {
      clearInterval(flashInterval);
      setIsSOSActive(false);
      setFlashlightOn(false);
    }, pattern.reduce((a, b) => a + b, 0) + 1000);
  };

  const strobeMode = async () => {
    if (!permission?.granted) return;

    if (isStrobeActive) {
      setIsStrobeActive(false);
      return;
    }

    setIsStrobeActive(true);
    Alert.alert('Strobe Mode', 'Strobe effect activated (simulated)');
    
    // Strobe pattern
    let count = 0;
    const maxFlashes = 30;

    const strobeInterval = setInterval(() => {
      if (count >= maxFlashes || !isStrobeActive) {
        clearInterval(strobeInterval);
        setFlashlightOn(false);
        setIsStrobeActive(false);
        return;
      }

      setFlashlightOn(prev => !prev);
      count++;
    }, 200);

    // Auto stop after 6 seconds
    setTimeout(() => {
      clearInterval(strobeInterval);
      setIsStrobeActive(false);
      setFlashlightOn(false);
    }, 6000);
  };

  const stopAllModes = () => {
    setIsSOSActive(false);
    setIsStrobeActive(false);
    setFlashlightOn(false);
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Flashlight</Text>
        <Text style={styles.loadingText}>Checking permissions...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Flashlight</Text>
        <Ionicons name="flash-off" size={120} color="#FF6B6B" />
        <Text style={styles.errorText}>Camera Permission Required</Text>
        <Text style={styles.hintText}>
          Camera permission is needed to access the flashlight features.
        </Text>
        <TouchableOpacity 
          style={styles.permissionButton}
          onPress={requestPermission}
        >
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Flashlight</Text>

      {/* Camera Preview (hidden but needed for flash control) */}
      <CameraView
        ref={cameraRef}
        style={styles.hiddenCamera}
        facing={cameraType}
        flash={flashlightOn ? 'on' : 'off'}
      />

      {/* Main Flashlight Button */}
      <TouchableOpacity
        style={[
          styles.flashlightButton,
          flashlightOn && styles.flashlightButtonOn,
          (isSOSActive || isStrobeActive) && styles.flashlightButtonActive
        ]}
        onPress={toggleFlashlight}
        activeOpacity={0.7}
        disabled={isSOSActive || isStrobeActive}
      >
        <Ionicons 
          name={flashlightOn ? "flashlight" : "flashlight-outline"} 
          size={120} 
          color={
            isSOSActive ? "#FF6B6B" : 
            isStrobeActive ? "#007AFF" : 
            flashlightOn ? "#FFD700" : "#666"
          } 
        />
        <Text style={styles.flashlightStatus}>
          {isSOSActive ? 'SOS MODE' : 
           isStrobeActive ? 'STROBE MODE' : 
           flashlightOn ? 'ON' : 'OFF'}
        </Text>
        <Text style={styles.flashlightHint}>
          {isSOSActive || isStrobeActive ? 
           'Mode active...' : 
           `Tap to ${flashlightOn ? 'turn off' : 'turn on'}`}
        </Text>
      </TouchableOpacity>

      {/* Special Modes */}
      <View style={styles.modesContainer}>
        <Text style={styles.modesTitle}>Special Modes</Text>
        
        <View style={styles.modesGrid}>
          <TouchableOpacity 
            style={[
              styles.modeButton,
              isSOSActive && styles.modeButtonActive
            ]}
            onPress={sosMode}
          >
            <Ionicons 
              name={isSOSActive ? "warning" : "warning-outline"} 
              size={40} 
              color={isSOSActive ? "#FFF" : "#FF6B6B"} 
            />
            <Text style={[styles.modeText, isSOSActive && styles.modeTextActive]}>
              SOS
            </Text>
            <Text style={[styles.modeDescription, isSOSActive && styles.modeTextActive]}>
              Emergency Signal
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.modeButton,
              isStrobeActive && styles.modeButtonActive
            ]}
            onPress={strobeMode}
          >
            <Ionicons 
              name={isStrobeActive ? "sync" : "sync-outline"} 
              size={40} 
              color={isStrobeActive ? "#FFF" : "#007AFF"} 
            />
            <Text style={[styles.modeText, isStrobeActive && styles.modeTextActive]}>
              Strobe
            </Text>
            <Text style={[styles.modeDescription, isStrobeActive && styles.modeTextActive]}>
              Flashing Light
            </Text>
          </TouchableOpacity>
        </View>

        {(isSOSActive || isStrobeActive) && (
          <TouchableOpacity 
            style={styles.stopButton}
            onPress={stopAllModes}
          >
            <Ionicons name="stop-circle" size={20} color="#FFF" />
            <Text style={styles.stopButtonText}>Stop All Modes</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Flashlight Tips */}
      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>Flashlight Tips</Text>
        <Text style={styles.tip}>• Use in dark environments for best visibility</Text>
        <Text style={styles.tip}>• Don&apos;t look directly at bright lights</Text>
        <Text style={styles.tip}>• SOS mode can be used for emergency signaling</Text>
        <Text style={styles.tip}>• Strobe mode is great for attention or parties</Text>
        <Text style={styles.tip}>• Turning off when not in use saves battery</Text>
      </View>

      {/* Status Indicator */}
      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>Current Status</Text>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: flashlightOn ? '#4CAF50' : '#FF6B6B' }]} />
          <Text style={styles.statusText}>
            Flashlight: {flashlightOn ? 'Active' : 'Inactive'}
          </Text>
        </View>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: isSOSActive ? '#FF6B6B' : '#666' }]} />
          <Text style={styles.statusText}>
            SOS Mode: {isSOSActive ? 'Active' : 'Ready'}
          </Text>
        </View>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: isStrobeActive ? '#007AFF' : '#666' }]} />
          <Text style={styles.statusText}>
            Strobe Mode: {isStrobeActive ? 'Active' : 'Ready'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const createStyles = (theme: 'light' | 'dark') => StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: theme === 'dark' ? '#121212' : '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  hiddenCamera: {
    width: 1,
    height: 1,
    position: 'absolute',
    top: -100,
  },
  flashlightButton: {
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 40,
    borderRadius: 25,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 3,
    borderColor: theme === 'dark' ? '#333' : '#e0e0e0',
  },
  flashlightButtonOn: {
    backgroundColor: theme === 'dark' ? '#2a2a2a' : '#f0f0f0',
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOpacity: 0.3,
  },
  flashlightButtonActive: {
    borderColor: '#007AFF',
  },
  flashlightStatus: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 15,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  flashlightHint: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginTop: 8,
  },
  modesContainer: {
    marginBottom: 25,
  },
  modesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  modesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  modeButton: {
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 20,
    borderRadius: 15,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  modeButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#0056b3',
  },
  modeText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 8,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  modeTextActive: {
    color: '#FFF',
  },
  modeDescription: {
    fontSize: 12,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B6B',
    padding: 12,
    borderRadius: 8,
  },
  stopButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  tipsCard: {
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  tip: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginBottom: 6,
    lineHeight: 20,
  },
  statusCard: {
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  statusText: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
  },
  loadingText: {
    fontSize: 16,
    color: theme === 'dark' ? '#cccccc' : '#666',
    textAlign: 'center',
    marginTop: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#FF6B6B',
    textAlign: 'center',
    marginTop: 16,
  },
  hintText: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  permissionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  permissionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});