import React from 'react';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '400px',
};

const MapComponent = ({ lat, lng }) => {
  const position = { lat: lat || 19.076, lng: lng || 72.8777 }; // Default coords (Mumbai)

  return (
    <LoadScript googleMapsApiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY}>
      <GoogleMap mapContainerStyle={containerStyle} center={position} zoom={12}>
        <Marker position={position} />
      </GoogleMap>
    </LoadScript>
  );
};

export default MapComponent;
