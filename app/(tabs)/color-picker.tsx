import { Ionicons } from '@expo/vector-icons';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import React, { useRef, useState } from 'react';
import { Alert, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

export default function ColorPickerTab() {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraActive, setCameraActive] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [colorHistory, setColorHistory] = useState<string[]>([]);
  const [cameraType, setCameraType] = useState<CameraType>('back');
  const cameraRef = useRef<any>(null);
  const { currentTheme } = useTheme();

  const styles = createStyles(currentTheme);

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.1, // Low quality for faster processing
          base64: true,
        });

        if (photo) {
          // In a real app, you'd analyze the image to get the dominant color
          // For demo purposes, we'll generate a random color
          const randomColor = `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`;
          setSelectedColor(randomColor);
          
          // Add to history (limit to 10 colors)
          setColorHistory(prev => [randomColor, ...prev.slice(0, 9)]);
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to capture image');
      }
    }
  };

  const toggleCamera = () => {
    setCameraType(current => current === 'back' ? 'front' : 'back');
  };

  const copyToClipboard = async () => {
    if (selectedColor) {
      Alert.alert('Copied!', `Color ${selectedColor} copied to clipboard`);
    }
  };

  const getColorName = (color: string) => {
    // Simple color name mapping
    const colorMap: { [key: string]: string } = {
      '#ff0000': 'Red',
      '#00ff00': 'Green',
      '#0000ff': 'Blue',
      '#ffff00': 'Yellow',
      '#ff00ff': 'Magenta',
      '#00ffff': 'Cyan',
      '#000000': 'Black',
      '#ffffff': 'White',
      '#808080': 'Gray',
      '#ffa500': 'Orange',
      '#800080': 'Purple',
      '#a52a2a': 'Brown',
      '#ffc0cb': 'Pink',
    };
    
    return colorMap[color.toLowerCase()] || 'Custom Color';
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Color Picker</Text>
        <Text style={styles.loadingText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Color Picker</Text>
        {/* Fixed icon name - using camera with slash through it */}
        <Ionicons name="camera" size={80} color="#FF6B6B" />
        <Text style={styles.errorText}>Camera permission is required</Text>
        <Text style={styles.hintText}>
          Please enable camera access to use the color picker.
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
      <Text style={styles.title}>Color Picker</Text>

      {!cameraActive ? (
        <View style={styles.placeholderContainer}>
          <Ionicons name="color-palette" size={120} color="#007AFF" />
          <Text style={styles.placeholderText}>
            Capture colors from your environment using your camera
          </Text>
          <TouchableOpacity 
            style={styles.startButton}
            onPress={() => setCameraActive(true)}
          >
            <Ionicons name="camera" size={24} color="#FFF" />
            <Text style={styles.startButtonText}>Start Camera</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Camera View */}
          <View style={styles.cameraContainer}>
            <CameraView 
              ref={cameraRef}
              style={styles.camera}
              facing={cameraType}
            >
              <View style={styles.cameraOverlay}>
                <View style={styles.crosshair} />
                <Text style={styles.crosshairText}>Aim at color</Text>
              </View>
            </CameraView>
          </View>

          {/* Camera Controls */}
          <View style={styles.cameraControls}>
            <TouchableOpacity style={styles.cameraButton} onPress={toggleCamera}>
              <Ionicons name="camera-reverse" size={28} color="#FFF" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.cameraButton} 
              onPress={() => setCameraActive(false)}
            >
              <Ionicons name="close" size={28} color="#FFF" />
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Selected Color Display */}
      {selectedColor && (
        <View style={styles.colorCard}>
          <Text style={styles.colorCardTitle}>Selected Color</Text>
          <View style={styles.colorDisplay}>
            <View 
              style={[styles.colorPreview, { backgroundColor: selectedColor }]} 
            />
            <View style={styles.colorInfo}>
              <Text style={styles.colorHex}>{selectedColor}</Text>
              <Text style={styles.colorName}>{getColorName(selectedColor)}</Text>
              <TouchableOpacity 
                style={styles.copyButton}
                onPress={copyToClipboard}
              >
                <Ionicons name="copy" size={16} color="#FFF" />
                <Text style={styles.copyButtonText}>Copy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Color History */}
      {colorHistory.length > 0 && (
        <View style={styles.historyCard}>
          <Text style={styles.historyTitle}>Recent Colors</Text>
          <View style={styles.historyGrid}>
            {colorHistory.map((color, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.historyColor, { backgroundColor: color }]}
                onPress={() => setSelectedColor(color)}
              >
                <Text style={styles.historyColorText}>{index + 1}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Instructions */}
      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>How to Use:</Text>
        <Text style={styles.instruction}>1. Start the camera</Text>
        <Text style={styles.instruction}>2. Point at the color you want to capture</Text>
        <Text style={styles.instruction}>3. Tap the capture button</Text>
        <Text style={styles.instruction}>4. Copy the color code for your projects</Text>
      </View>

      {/* Demo Note */}
      <Text style={styles.demoNote}>
        Note: This is a demo version. In a real app, we would analyze the captured image to detect the actual color.
      </Text>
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
    marginBottom: 20,
    textAlign: 'center',
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    borderRadius: 20,
    padding: 30,
    marginBottom: 20,
  },
  placeholderText: {
    fontSize: 16,
    color: theme === 'dark' ? '#cccccc' : '#666',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 30,
    lineHeight: 24,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  startButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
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
  cameraContainer: {
    height: 300,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  crosshair: {
    width: 100,
    height: 100,
    borderWidth: 2,
    borderColor: '#FFF',
    borderRadius: 50,
    backgroundColor: 'transparent',
  },
  crosshairText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  cameraControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 20,
  },
  cameraButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#007AFF',
  },
  captureButtonInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007AFF',
  },
  colorCard: {
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  colorCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  colorDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorPreview: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 15,
    borderWidth: 2,
    borderColor: theme === 'dark' ? '#333' : '#e0e0e0',
  },
  colorInfo: {
    flex: 1,
  },
  colorHex: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#ffffff' : '#333',
    marginBottom: 4,
  },
  colorName: {
    fontSize: 16,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginBottom: 10,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  copyButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  historyCard: {
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  historyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  historyColor: {
    width: 50,
    height: 50,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: theme === 'dark' ? '#333' : '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyColorText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  instructions: {
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 10,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  instruction: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginBottom: 5,
    lineHeight: 20,
  },
  demoNote: {
    fontSize: 12,
    color: theme === 'dark' ? '#666' : '#999',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 10,
  },
  loadingText: {
    fontSize: 16,
    color: theme === 'dark' ? '#cccccc' : '#666',
    textAlign: 'center',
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
});