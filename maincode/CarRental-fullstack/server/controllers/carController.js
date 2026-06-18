import axios from 'axios';
import Car from '../models/Car.js';

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

// Create a new car with geolocation
export const createCar = async (req, res) => {
  try {
    const { location, ...rest } = req.body;

    const geoResponse = await axios.get(
      'https://maps.googleapis.com/maps/api/geocode/json',
      {
        params: { address: location, key: GOOGLE_MAPS_API_KEY },
      }
    );

    if (geoResponse.data.status !== 'OK' || !geoResponse.data.results[0]) {
      return res.status(400).json({ success: false, message: 'Unable to geocode the location' });
    }

    const { lat, lng } = geoResponse.data.results[0].geometry.location;

    const newCar = new Car({ location, lat, lng, ...rest });
    await newCar.save();

    res.status(201).json({ success: true, car: newCar });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all cars
export const getCars = async (req, res) => {
  try {
    const cars = await Car.find({});
    res.json({ success: true, cars });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get a car by ID and populate owner details
export const getCarById = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).populate('owner', 'name email phone');
    if (!car)
      return res.status(404).json({ success: false, message: 'Car not found' });
    res.json({ success: true, car });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
