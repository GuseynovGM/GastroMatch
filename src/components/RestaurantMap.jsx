import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet.markercluster';

const markerIcon = (type = 'restaurant', selected = false) =>
  L.divIcon({
    className: `restaurant-marker ${type} ${selected ? 'selected' : ''}`,
    html: '<span />',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

const userIcon = (manual = false) =>
  L.divIcon({
    className: `user-marker${manual ? ' manual' : ''}`,
    html: '<span />',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

function MapClickHandler({ onPickLocation }) {
  useMapEvents({
    click(event) {
      onPickLocation({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

function MarkerCluster({ restaurants, selectedId, onSelect }) {
  const map = useMap();
  const clusterGroupRef = useRef(null);

  useEffect(() => {
    if (!clusterGroupRef.current) {
      clusterGroupRef.current = L.markerClusterGroup();
      map.addLayer(clusterGroupRef.current);
    }

    const clusterGroup = clusterGroupRef.current;
    clusterGroup.clearLayers();

    restaurants.forEach((restaurant) => {
      const marker = L.marker([restaurant.lat, restaurant.lng], {
        icon: markerIcon(getMarkerType(restaurant), selectedId === restaurant.id),
      });

      marker.bindPopup(`<strong>${restaurant.name}</strong><br />${restaurant.address}`);
      marker.on('click', () => onSelect(restaurant));
      clusterGroup.addLayer(marker);
    });

    return () => {
      if (clusterGroupRef.current) {
        map.removeLayer(clusterGroupRef.current);
        clusterGroupRef.current = null;
      }
    };
  }, [map, restaurants, selectedId, onSelect]);

  return null;
}

function AutoFitBounds({ bounds }) {
  const map = useMap();
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!bounds || bounds.length === 0) return;
    
    // Clear any pending timeout
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    // Delay to ensure map is fully initialized
    timeoutRef.current = setTimeout(() => {
      try {
        map.fitBounds(bounds, { 
          padding: [36, 36], 
          maxZoom: 15, 
          animate: true,
          duration: 0.5
        });
      } catch (err) {
        console.warn('AutoFitBounds error:', err);
      }
    }, 100);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [bounds, map]);

  return null;
}

const getMarkerType = (restaurant) => {
  return restaurant.category?.toLowerCase().includes('кафе') ? 'cafe' : 'restaurant';
};

export default function RestaurantMap({ coords, isManualLocation, restaurants, selectedId, onSelect, onPickLocation }) {
  const positions = useMemo(() => {
    const points = restaurants
      .filter((restaurant) => restaurant.lat && restaurant.lng)
      .map((restaurant) => [restaurant.lat, restaurant.lng]);

    if (coords?.lat && coords?.lng) {
      points.push([coords.lat, coords.lng]);
    }

    return points;
  }, [coords, restaurants]);

  const center = useMemo(() => {
    if (coords?.lat && coords?.lng) return [coords.lat, coords.lng];
    if (restaurants.length > 0) return [restaurants[0].lat, restaurants[0].lng];
    return [55.7558, 37.6173];
  }, [coords, restaurants]);

  const mapKey = coords?.lat && coords?.lng ? `${coords.lat}-${coords.lng}` : 'default';

  return (
    <MapContainer
      key={mapKey}
      center={center}
      zoom={13}
      scrollWheelZoom={false}
      style={{ width: '100%', height: '100%' }}
      attributionControl={false}
    >
      <AutoFitBounds bounds={positions} />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      {coords?.lat && coords?.lng && (
        <Marker position={[coords.lat, coords.lng]} icon={userIcon(isManualLocation)}>
          <Popup>{isManualLocation ? 'Ваша выбранная позиция' : 'Вы здесь'}</Popup>
        </Marker>
      )}
      <MapClickHandler onPickLocation={onPickLocation} />
      <MarkerCluster restaurants={restaurants} selectedId={selectedId} onSelect={onSelect} />
    </MapContainer>
  );
}
