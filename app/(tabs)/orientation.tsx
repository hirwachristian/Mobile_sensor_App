import { Accelerometer } from 'expo-sensors';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function OrientationTab() {
  const [orientation, setOrientation] = useState('Portrait');
  const [data, setData] = useState({ x: 0, y: 0, z: 0 });

  useEffect(() => {
    let subscription: any;

    const subscribe = async () => {
      subscription = Accelerometer.addListener(accelerometerData => {
        setData(accelerometerData);
        determineOrientation(accelerometerData);
      });
    };

    Accelerometer.setUpdateInterval(100);
    subscribe();

    return () => {
      subscription && subscription.remove();
    };
  }, []);

  const determineOrientation = (accData: { x: number; y: number; z: number }) => {
    const { x, y, z } = accData;
    
    if (Math.abs(x) > Math.abs(y) && Math.abs(x) > Math.abs(z)) {
      setOrientation(x > 0 ? 'Landscape Left' : 'Landscape Right');
    } else if (Math.abs(y) > Math.abs(x) && Math.abs(y) > Math.abs(z)) {
      setOrientation(y > 0 ? 'Portrait Upside Down' : 'Portrait');
    } else {
      setOrientation(z > 0 ? 'Face Up' : 'Face Down');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Device Orientation</Text>
      
      <View style={styles.metricContainer}>
        <Text style={styles.orientationText}>{orientation}</Text>
        <Text style={styles.metricLabel}>Current Orientation</Text>
      </View>

      <View style={styles.dataContainer}>
        <Text style={styles.dataTitle}>Accelerometer Data:</Text>
        <Text style={styles.dataText}>X: {data.x.toFixed(3)}</Text>
        <Text style={styles.dataText}>Y: {data.y.toFixed(3)}</Text>
        <Text style={styles.dataText}>Z: {data.z.toFixed(3)}</Text>
      </View>

      <View style={styles.visualization}>
        <View style={[
          styles.phone,
          orientation.includes('Landscape') ? styles.landscape : styles.portrait
        ]}>
          <Text style={styles.phoneText}>
            {orientation.includes('Landscape') ? '🌓' : '📱'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 40,
  },
  metricContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  orientationText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  metricLabel: {
    fontSize: 18,
    color: '#666',
    marginTop: 8,
  },
  dataContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
  dataTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  dataText: {
    fontSize: 16,
    marginVertical: 2,
  },
  visualization: {
    marginTop: 40,
  },
  phone: {
    width: 100,
    height: 180,
    backgroundColor: '#333',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  portrait: {
    transform: [{ rotate: '0deg' }],
  },
  landscape: {
    transform: [{ rotate: '90deg' }],
    width: 180,
    height: 100,
  },
  phoneText: {
    fontSize: 32,
  },
});