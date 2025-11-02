import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Magnetometer } from 'expo-sensors';
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');
const COMPASS_SIZE = width * 0.8;

export default function CompassTab() {
  const [heading, setHeading] = useState(0);
  const [isAvailable, setIsAvailable] = useState(true);

  useEffect(() => {
    let subscription: any;

    const subscribe = async () => {
      try {
        subscription = Magnetometer.addListener(data => {
          // Calculate compass heading from magnetometer data
          let { x, y } = data;
          let newHeading = Math.atan2(y, x) * (180 / Math.PI);
          
          // Convert from radians to degrees and adjust
          if (newHeading < 0) newHeading += 360;
          
          setHeading(newHeading);
        });
      } catch (error) {
        console.log('Magnetometer not available:', error);
        setIsAvailable(false);
      }
    };

    Magnetometer.setUpdateInterval(100);
    subscribe();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, []);

  const getDirection = (degrees: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
  };

  const getDirectionName = (degrees: number) => {
    if (degrees >= 337.5 || degrees < 22.5) return 'North';
    if (degrees >= 22.5 && degrees < 67.5) return 'Northeast';
    if (degrees >= 67.5 && degrees < 112.5) return 'East';
    if (degrees >= 112.5 && degrees < 157.5) return 'Southeast';
    if (degrees >= 157.5 && degrees < 202.5) return 'South';
    if (degrees >= 202.5 && degrees < 247.5) return 'Southwest';
    if (degrees >= 247.5 && degrees < 292.5) return 'West';
    return 'Northwest';
  };

  if (!isAvailable) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Compass</Text>
        <Ionicons name="warning" size={80} color="#ff6b6b" />
        <Text style={styles.errorText}>Compass not available on this device</Text>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={['#1e3c72', '#2a5298']}
      style={styles.container}
    >
      <Text style={styles.title}>Compass</Text>
      
      {/* Compass Rose */}
      <View style={styles.compassContainer}>
        <View style={[styles.compassRose, { transform: [{ rotate: `${-heading}deg` }] }]}>
          {/* North Marker */}
          <View style={styles.northMarker}>
            <Text style={styles.northText}>N</Text>
            <View style={styles.northArrow} />
          </View>
          
          {/* South Marker */}
          <View style={styles.southMarker}>
            <Text style={styles.southText}>S</Text>
          </View>
          
          {/* East Marker */}
          <View style={styles.eastMarker}>
            <Text style={styles.eastText}>E</Text>
          </View>
          
          {/* West Marker */}
          <View style={styles.westMarker}>
            <Text style={styles.westText}>W</Text>
          </View>
          
          {/* Intermediate directions */}
          <View style={styles.neMarker}>
            <Text style={styles.intermediateText}>NE</Text>
          </View>
          <View style={styles.seMarker}>
            <Text style={styles.intermediateText}>SE</Text>
          </View>
          <View style={styles.swMarker}>
            <Text style={styles.intermediateText}>SW</Text>
          </View>
          <View style={styles.nwMarker}>
            <Text style={styles.intermediateText}>NW</Text>
          </View>
          
          {/* Compass lines */}
          {[...Array(36)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.compassLine,
                i % 9 === 0 ? styles.mainLine : styles.minorLine,
                { transform: [{ rotate: `${i * 10}deg` }] }
              ]}
            />
          ))}
        </View>
        
        {/* Center indicator */}
        <View style={styles.centerIndicator}>
          <View style={styles.centerDot} />
          <View style={[styles.directionArrow, { transform: [{ rotate: '0deg' }] }]} />
        </View>
      </View>

      {/* Direction Info */}
      <View style={styles.directionInfo}>
        <Text style={styles.directionName}>{getDirectionName(heading)}</Text>
        <Text style={styles.directionDegrees}>{Math.round(heading)}°</Text>
        <Text style={styles.directionShort}>{getDirection(heading)}</Text>
      </View>

      {/* Calibration Hint */}
      <Text style={styles.calibrationText}>
        Move your phone in a figure-8 pattern to calibrate
      </Text>
    </LinearGradient>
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
    color: '#FFF',
  },
  compassContainer: {
    width: COMPASS_SIZE,
    height: COMPASS_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 40,
  },
  compassRose: {
    width: COMPASS_SIZE,
    height: COMPASS_SIZE,
    borderRadius: COMPASS_SIZE / 2,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  northMarker: {
    position: 'absolute',
    top: 10,
    alignItems: 'center',
  },
  northText: {
    color: '#FF0000',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  northArrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 15,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#FF0000',
  },
  southMarker: {
    position: 'absolute',
    bottom: 10,
  },
  southText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  eastMarker: {
    position: 'absolute',
    right: 10,
  },
  eastText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  westMarker: {
    position: 'absolute',
    left: 10,
  },
  westText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  neMarker: {
    position: 'absolute',
    top: 30,
    right: 30,
  },
  seMarker: {
    position: 'absolute',
    bottom: 30,
    right: 30,
  },
  swMarker: {
    position: 'absolute',
    bottom: 30,
    left: 30,
  },
  nwMarker: {
    position: 'absolute',
    top: 30,
    left: 30,
  },
  intermediateText: {
    color: '#CCC',
    fontSize: 14,
    fontWeight: 'bold',
  },
  compassLine: {
    position: 'absolute',
    width: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    top: 0,
    bottom: 0,
    left: COMPASS_SIZE / 2 - 1,
  },
  mainLine: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    width: 3,
  },
  minorLine: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    height: '50%',
    top: '25%',
  },
  centerIndicator: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF0000',
  },
  directionArrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FF0000',
    position: 'absolute',
    top: -25,
  },
  directionInfo: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
  },
  directionName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  directionDegrees: {
    fontSize: 24,
    color: '#FFD700',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  directionShort: {
    fontSize: 32,
    color: '#FF0000',
    fontWeight: 'bold',
  },
  calibrationText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  errorText: {
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 16,
  },
});