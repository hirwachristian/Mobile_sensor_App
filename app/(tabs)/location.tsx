import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Polyline } from 'react-native-maps';
import { useTheme } from '../context/ThemeContext';

const { width, height } = Dimensions.get('window');

type MapType = 'standard' | 'satellite' | 'hybrid';
type SearchResult = {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};

export default function LocationTab() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [mapType, setMapType] = useState<MapType>('standard');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<SearchResult | null>(null);
  const [route, setRoute] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDirections, setShowDirections] = useState(false);
  const { currentTheme } = useTheme();

  const styles = createStyles(currentTheme);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        setLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation
      });
      setLocation(location);
      setLoading(false);
    } catch (error) {
      setErrorMsg('Failed to get location');
      setLoading(false);
    }
  };

  const searchLocation = async () => {
    if (!searchQuery.trim()) return;

    try {
      setIsSearching(true);
      const geocoded = await Location.geocodeAsync(searchQuery);
      
      if (geocoded.length > 0) {
        const results: SearchResult[] = geocoded.map((geo, index) => {
          let address = searchQuery;
          
          if (geo.latitude && geo.longitude) {
            address = `Location near ${geo.latitude.toFixed(4)}, ${geo.longitude.toFixed(4)}`;
          }
          
          return {
            name: `Location ${index + 1}`,
            address: address,
            latitude: geo.latitude,
            longitude: geo.longitude,
          };
        });
        
        setSearchResults(results);
        setSelectedLocation(results[0]);
      } else {
        Alert.alert('No Results', 'No locations found for your search.');
        setSearchResults([]);
        setSelectedLocation(null);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to search location');
    } finally {
      setIsSearching(false);
    }
  };

  const searchWithReverseGeocoding = async () => {
    if (!searchQuery.trim()) return;

    try {
      setIsSearching(true);
      const geocoded = await Location.geocodeAsync(searchQuery);
      
      if (geocoded.length > 0) {
        const resultsWithAddresses = await Promise.all(
          geocoded.map(async (geo, index) => {
            try {
              const reverseGeocoded = await Location.reverseGeocodeAsync({
                latitude: geo.latitude,
                longitude: geo.longitude,
              });
              
              let address = searchQuery;
              if (reverseGeocoded.length > 0) {
                const addressObj = reverseGeocoded[0];
                const addressParts = [];
                
                if (addressObj.street) addressParts.push(addressObj.street);
                if (addressObj.city) addressParts.push(addressObj.city);
                if (addressObj.region) addressParts.push(addressObj.region);
                if (addressObj.country) addressParts.push(addressObj.country);
                
                if (addressParts.length > 0) {
                  address = addressParts.join(', ');
                } else {
                  address = `Location (${geo.latitude.toFixed(4)}, ${geo.longitude.toFixed(4)})`;
                }
              }
              
              return {
                name: `Result ${index + 1}`,
                address: address,
                latitude: geo.latitude,
                longitude: geo.longitude,
              };
            } catch (error) {
              return {
                name: `Location ${index + 1}`,
                address: `Coordinates: ${geo.latitude.toFixed(4)}, ${geo.longitude.toFixed(4)}`,
                latitude: geo.latitude,
                longitude: geo.longitude,
              };
            }
          })
        );
        
        setSearchResults(resultsWithAddresses);
        setSelectedLocation(resultsWithAddresses[0]);
      } else {
        Alert.alert('No Results', 'No locations found for your search.');
        setSearchResults([]);
        setSelectedLocation(null);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to search location');
    } finally {
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setSelectedLocation(null);
    setRoute([]);
    setShowDirections(false);
  };

  const calculateRoute = async () => {
    if (!location || !selectedLocation) return;

    try {
      const start = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      
      const end = {
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      };

      const points = [];
      const steps = 10;
      
      for (let i = 0; i <= steps; i++) {
        const lat = start.latitude + (end.latitude - start.latitude) * (i / steps);
        const lng = start.longitude + (end.longitude - start.longitude) * (i / steps);
        points.push({ latitude: lat, longitude: lng });
      }

      setRoute(points);
      setShowDirections(true);
      
      Alert.alert(
        'Directions',
        `Route to selected location calculated!\n\nDistance: ${calculateDistance(
          location.coords.latitude,
          location.coords.longitude,
          selectedLocation.latitude,
          selectedLocation.longitude
        ).toFixed(1)} km\n\nNote: This is a straight-line approximation. For detailed navigation, use a dedicated maps app.`
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to calculate route');
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const openInMaps = async () => {
    if (!selectedLocation) return;

    try {
      Alert.alert(
        'Open in Maps',
        `Would you like to open this location in your maps app?\n\nCoordinates: ${selectedLocation.latitude.toFixed(6)}, ${selectedLocation.longitude.toFixed(6)}`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open', onPress: () => {
            Alert.alert('Maps App', 'This would open your maps app with the selected location.');
          }}
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to open maps app');
    }
  };

  const toggleMapType = () => {
    const mapTypes: MapType[] = ['standard', 'satellite', 'hybrid'];
    const currentIndex = mapTypes.indexOf(mapType);
    const nextIndex = (currentIndex + 1) % mapTypes.length;
    setMapType(mapTypes[nextIndex]);
  };

  const getMapTypeIcon = () => {
    switch (mapType) {
      case 'satellite': return 'earth';
      case 'hybrid': return 'layers';
      default: return 'map';
    }
  };

  const getMapTypeText = () => {
    switch (mapType) {
      case 'satellite': return 'Satellite';
      case 'hybrid': return 'Hybrid';
      default: return 'Standard';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Getting your location...</Text>
      </View>
    );
  }

  if (errorMsg) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="location" size={80} color="#ff6b6b" />
        <Text style={styles.errorText}>{errorMsg}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={getLocation}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search for a place or address..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={searchWithReverseGeocoding}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity 
          style={styles.searchButton}
          onPress={searchWithReverseGeocoding}
          disabled={!searchQuery.trim() || isSearching}
        >
          {isSearching ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Ionicons name="navigate" size={20} color="#FFF" />
          )}
        </TouchableOpacity>
      </View>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <View style={styles.resultsContainer}>
          <Text style={styles.resultsTitle}>Search Results ({searchResults.length})</Text>
          {searchResults.map((result, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.resultItem,
                selectedLocation?.latitude === result.latitude && styles.resultItemSelected
              ]}
              onPress={() => setSelectedLocation(result)}
            >
              <Ionicons name="location" size={20} color="#007AFF" />
              <View style={styles.resultText}>
                <Text style={styles.resultName}>{result.name}</Text>
                <Text style={styles.resultAddress}>{result.address}</Text>
                <Text style={styles.resultCoordinates}>
                  {result.latitude.toFixed(4)}, {result.longitude.toFixed(4)}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Map Type Toggle Button */}
      <TouchableOpacity style={styles.mapTypeButton} onPress={toggleMapType}>
        <Ionicons name={getMapTypeIcon()} size={20} color="#FFF" />
        <Text style={styles.mapTypeText}>{getMapTypeText()}</Text>
      </TouchableOpacity>

      {/* Full Screen Map */}
      {location && (
        <MapView
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          mapType={mapType}
          region={{
            latitude: selectedLocation ? selectedLocation.latitude : location.coords.latitude,
            longitude: selectedLocation ? selectedLocation.longitude : location.coords.longitude,
            latitudeDelta: selectedLocation ? 0.02 : 0.01,
            longitudeDelta: selectedLocation ? 0.02 : 0.01,
          }}
          showsUserLocation={true}
          showsMyLocationButton={true}
          showsCompass={true}
          zoomEnabled={true}
          scrollEnabled={true}
          rotateEnabled={true}
        >
          {/* User Location Marker */}
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            title="Your Location"
            description="You are here"
          >
            <View style={styles.userMarker}>
              <Ionicons name="person" size={16} color="#FFF" />
            </View>
          </Marker>

          {/* Selected Location Marker */}
          {selectedLocation && (
            <Marker
              coordinate={{
                latitude: selectedLocation.latitude,
                longitude: selectedLocation.longitude,
              }}
              title={selectedLocation.name}
              description={selectedLocation.address}
            >
              <View style={styles.destinationMarker}>
                <Ionicons name="flag" size={16} color="#FFF" />
              </View>
            </Marker>
          )}

          {/* Route Polyline */}
          {showDirections && route.length > 0 && (
            <Polyline
              coordinates={route}
              strokeColor="#007AFF"
              strokeWidth={4}
              lineDashPattern={[5, 5]}
            />
          )}
        </MapView>
      )}

      {/* Selected Location Actions */}
      {selectedLocation && (
        <View style={styles.actionsContainer}>
          <Text style={styles.selectedLocationTitle}>Selected Location</Text>
          <Text style={styles.selectedLocationName}>{selectedLocation.name}</Text>
          <Text style={styles.selectedLocationAddress}>{selectedLocation.address}</Text>
          <Text style={styles.selectedLocationCoordinates}>
            Coordinates: {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
          </Text>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={calculateRoute}
            >
              <Ionicons name="navigate" size={20} color="#FFF" />
              <Text style={styles.actionButtonText}>Get Directions</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={openInMaps}
            >
              <Ionicons name="map" size={20} color="#FFF" />
              <Text style={styles.actionButtonText}>Open in Maps</Text>
            </TouchableOpacity>
          </View>

          {showDirections && location && (
            <View style={styles.directionsInfo}>
              <Text style={styles.directionsTitle}>Route Information</Text>
              <Text style={styles.directionsText}>
                Distance: {calculateDistance(
                  location.coords.latitude,
                  location.coords.longitude,
                  selectedLocation.latitude,
                  selectedLocation.longitude
                ).toFixed(1)} km
              </Text>
              <Text style={styles.directionsNote}>
                Note: This shows straight-line distance. For turn-by-turn navigation, use &quot;Open in Maps&quot;.
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Location Info Overlay */}
      {location && !selectedLocation && (
        <View style={styles.infoOverlay}>
          <Text style={styles.infoTitle}>Your Current Location</Text>
          <View style={styles.infoRow}>
            <Ionicons name="navigate" size={16} color="#666" />
            <Text style={styles.infoText}>
              Latitude: {location.coords.latitude.toFixed(6)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="navigate" size={16} color="#666" />
            <Text style={styles.infoText}>
              Longitude: {location.coords.longitude.toFixed(6)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="speedometer" size={16} color="#666" />
            <Text style={styles.infoText}>
              Accuracy: ±{location.coords.accuracy}m
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const createStyles = (theme: 'light' | 'dark') => StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#1a1a1a' : '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: theme === 'dark' ? '#cccccc' : '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#1a1a1a' : '#f8f9fa',
    padding: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: theme === 'dark' ? '#cccccc' : '#666',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  searchContainer: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    zIndex: 1000,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#2a2a2a' : '#ffffff',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: theme === 'dark' ? '#ffffff' : '#000000',
  },
  searchButton: {
    backgroundColor: '#007AFF',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  resultsContainer: {
    position: 'absolute',
    top: 70,
    left: 10,
    right: 10,
    backgroundColor: theme === 'dark' ? '#2a2a2a' : '#ffffff',
    borderRadius: 12,
    padding: 15,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    maxHeight: 200,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderRadius: 8,
  },
  resultItemSelected: {
    backgroundColor: theme === 'dark' ? '#1a1a1a' : '#f0f0f0',
  },
  resultText: {
    flex: 1,
    marginLeft: 10,
  },
  resultName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  resultAddress: {
    fontSize: 12,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginTop: 2,
  },
  resultCoordinates: {
    fontSize: 10,
    color: theme === 'dark' ? '#999' : '#888',
    marginTop: 2,
  },
  mapTypeButton: {
    position: 'absolute',
    top: 70,
    right: 10,
    backgroundColor: 'rgba(0, 122, 255, 0.9)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  mapTypeText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  userMarker: {
    backgroundColor: '#007AFF',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFF',
  },
  destinationMarker: {
    backgroundColor: '#FF6B6B',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFF',
  },
  actionsContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: theme === 'dark' ? '#2a2a2a' : '#ffffff',
    borderRadius: 16,
    padding: 20,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  selectedLocationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#ffffff' : '#333',
    marginBottom: 5,
  },
  selectedLocationName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#ffffff' : '#333',
    marginBottom: 5,
  },
  selectedLocationAddress: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginBottom: 5,
  },
  selectedLocationCoordinates: {
    fontSize: 12,
    color: theme === 'dark' ? '#999' : '#888',
    marginBottom: 15,
    fontFamily: 'monospace',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  secondaryButton: {
    backgroundColor: '#34C759',
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  directionsInfo: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: theme === 'dark' ? '#444' : '#e0e0e0',
  },
  directionsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#ffffff' : '#333',
    marginBottom: 5,
  },
  directionsText: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginBottom: 5,
  },
  directionsNote: {
    fontSize: 12,
    color: theme === 'dark' ? '#999' : '#888',
    fontStyle: 'italic',
  },
  infoOverlay: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: theme === 'dark' ? 'rgba(42, 42, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginLeft: 8,
  },
});