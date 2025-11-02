// App.js
import { useDeviceOrientation } from '@react-native-community/hooks';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import * as Location from 'expo-location';
import { LightSensor, Magnetometer, Pedometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

const Tab = createBottomTabNavigator();

// 1. Step Counter Tab
function StepCounterTab() {
  const [steps, setSteps] = useState(0);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    let subscription;

    const subscribe = async () => {
      const isAvailable = await Pedometer.isAvailableAsync();
      
      if (isAvailable) {
        subscription = Pedometer.watchStepCount(result => {
          setSteps(result.steps);
          // Average step length ~0.762 meters (30 inches)
          setDistance(result.steps * 0.762);
        });
      }
    };

    subscribe();

    return () => {
      subscription && subscription.remove();
    };
  }, []);

  return (
    <View style={styles.tabContainer}>
      <Text style={styles.title}>Step Counter</Text>
      <View style={styles.metricContainer}>
        <Text style={styles.metricValue}>{steps}</Text>
        <Text style={styles.metricLabel}>Steps</Text>
      </View>
      <View style={styles.metricContainer}>
        <Text style={styles.metricValue}>{distance.toFixed(2)}</Text>
        <Text style={styles.metricLabel}>Meters</Text>
      </View>
    </View>
  );
}

// 2. Location & Map Tab
function LocationTab() {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setLocation(location);
    })();
  }, []);

  return (
    <View style={styles.tabContainer}>
      <Text style={styles.title}>Current Location</Text>
      {errorMsg ? (
        <Text style={styles.error}>{errorMsg}</Text>
      ) : location ? (
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            region={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
          >
            <Marker
              coordinate={{
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              }}
              title="Your Location"
            />
          </MapView>
          <View style={styles.coordinates}>
            <Text>Lat: {location.coords.latitude.toFixed(6)}</Text>
            <Text>Lng: {location.coords.longitude.toFixed(6)}</Text>
          </View>
        </View>
      ) : (
        <Text>Getting location...</Text>
      )}
    </View>
  );
}

// 3. Light Sensor Tab
function LightSensorTab() {
  const [lux, setLux] = useState(0);

  useEffect(() => {
    let subscription;

    const subscribe = async () => {
      subscription = LightSensor.addListener(data => {
        setLux(data.illuminance);
      });
    };

    subscribe();

    return () => {
      subscription && subscription.remove();
    };
  }, []);

  const getLightLevel = (lux) => {
    if (lux < 10) return 'Dark';
    if (lux < 50) return 'Dim';
    if (lux < 100) return 'Normal';
    if (lux < 1000) return 'Bright';
    return 'Very Bright';
  };

  return (
    <View style={styles.tabContainer}>
      <Text style={styles.title}>Light Sensor</Text>
      <View style={styles.metricContainer}>
        <Text style={styles.metricValue}>{lux.toFixed(2)}</Text>
        <Text style={styles.metricLabel}>Lux</Text>
      </View>
      <View style={styles.metricContainer}>
        <Text style={styles.lightLevel}>{getLightLevel(lux)}</Text>
        <Text style={styles.metricLabel}>Level</Text>
      </View>
    </View>
  );
}

// 4. Orientation Tab
function OrientationTab() {
  const orientation = useDeviceOrientation();

  const getOrientationText = () => {
    if (orientation.portrait) return 'Portrait';
    if (orientation.landscape) return 'Landscape';
    return 'Unknown';
  };

  return (
    <View style={styles.tabContainer}>
      <Text style={styles.title}>Device Orientation</Text>
      <View style={styles.metricContainer}>
        <Text style={styles.metricValue}>{getOrientationText()}</Text>
        <Text style={styles.metricLabel}>Current Orientation</Text>
      </View>
      <View style={styles.orientationInfo}>
        <Text>Portrait: {orientation.portrait ? 'Yes' : 'No'}</Text>
        <Text>Landscape: {orientation.landscape ? 'Yes' : 'No'}</Text>
        <Text>Face Up: {orientation.faceUp ? 'Yes' : 'No'}</Text>
        <Text>Face Down: {orientation.faceDown ? 'Yes' : 'No'}</Text>
      </View>
    </View>
  );
}

// 5. Compass Tab
function CompassTab() {
  const [heading, setHeading] = useState(0);

  useEffect(() => {
    let subscription;

    const subscribe = async () => {
      subscription = Magnetometer.addListener(data => {
        // Calculate compass heading from magnetometer data
        let { x, y, z } = data;
        let heading = Math.atan2(y, x) * (180 / Math.PI);
        if (heading < 0) heading += 360;
        setHeading(heading);
      });
    };

    Magnetometer.setUpdateInterval(100);
    subscribe();

    return () => {
      subscription && subscription.remove();
    };
  }, []);

  const getDirection = (degrees) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
  };

  return (
    <View style={styles.tabContainer}>
      <Text style={styles.title}>Compass</Text>
      <View style={styles.compassContainer}>
        <View style={[styles.compass, { transform: [{ rotate: `${-heading}deg` }] }]}>
          <View style={styles.compassNeedle} />
        </View>
        <Text style={styles.compassDirection}>{getDirection(heading)}</Text>
        <Text style={styles.compassDegrees}>{Math.round(heading)}°</Text>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Step Counter" component={StepCounterTab} />
        <Tab.Screen name="Location" component={LocationTab} />
        <Tab.Screen name="Light Sensor" component={LightSensorTab} />
        <Tab.Screen name="Orientation" component={OrientationTab} />
        <Tab.Screen name="Compass" component={CompassTab} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  metricContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  metricValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  metricLabel: {
    fontSize: 16,
    color: '#666',
  },
  lightLevel: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  mapContainer: {
    width: '100%',
    height: '80%',
  },
  map: {
    width: '100%',
    height: '80%',
  },
  coordinates: {
    marginTop: 10,
    alignItems: 'center',
  },
  error: {
    color: 'red',
  },
  orientationInfo: {
    marginTop: 20,
    alignItems: 'center',
  },
  compassContainer: {
    alignItems: 'center',
  },
  compass: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  compassNeedle: {
    width: 2,
    height: 100,
    backgroundColor: 'red',
    position: 'absolute',
  },
  compassDirection: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  compassDegrees: {
    fontSize: 18,
    color: '#666',
  },
});