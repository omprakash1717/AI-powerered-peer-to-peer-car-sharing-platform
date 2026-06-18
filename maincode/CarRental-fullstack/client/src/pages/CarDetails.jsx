import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { assets } from '../assets/assets';
import Loader from '../components/Loader';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';

const CarDetails = () => {
  const { id } = useParams();
  const { axios, pickupDate, setPickupDate, returnDate, setReturnDate } = useAppContext();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  useEffect(() => {
    const fetchCarDetails = async () => {
      try {
        const { data } = await axios.get(`/api/cars/${id}`);
        if (data.success) {
          setCar(data.car);
        } else {
          toast.error(data.message);
        }
      } catch (error) {
        toast.error(error.message);
      }
    };
    fetchCarDetails();
  }, [id, axios]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!agreed) {
      toast.error("Please agree to the Terms and Conditions before booking");
      return;
    }

    if (returnDate < pickupDate) {
      toast.error("Return date must be the same or after pickup date");
      return;
    }

    try {
      const { data } = await axios.post('/api/bookings/create', {
        car: id,
        pickupDate,
        returnDate,
      });

      if (data.success) {
        toast.success(data.message);
        navigate('/my-bookings');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (!car) return <Loader />;

  return (
    <div className="px-6 md:px-16 lg:px-24 xl:px-32 mt-16">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 mb-6 text-gray-500 cursor-pointer"
      >
        <img src={assets.arrow_icon} alt="" className="rotate-180 opacity-65" />
        Back to all cars
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        {/* Left: Car Image & Details */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-2"
        >
          <motion.img
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            src={car.image}
            alt=""
            className="w-full h-auto md:max-h-100 object-cover rounded-xl mb-6 shadow-md"
          />
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div>
              <h1 className="text-3xl font-bold">{car.brand} {car.model}</h1>
              <p className="text-gray-500 text-lg">{car.category} • {car.year}</p>
            </div>
            <hr className="border-borderColor my-6" />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { icon: assets.users_icon, text: `${car.seating_capacity} Seats` },
                { icon: assets.fuel_icon, text: car.fuel_type },
                { icon: assets.car_icon, text: car.transmission },
                { icon: assets.location_icon, text: car.location },
              ].map(({ icon, text }) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  key={text}
                  className="flex flex-col items-center bg-light p-4 rounded-lg"
                >
                  <img src={icon} alt="" className="h-5 mb-2" />
                  {text}
                </motion.div>
              ))}
            </div>

            {car.owner && (
              <div className="mt-6 p-4 bg-light rounded-lg">
                <h2 className="text-lg font-semibold mb-2">Owner Details</h2>
                <p><strong>Name:</strong> {car.owner.name || 'N/A'}</p>
                {car.owner.email && <p><strong>Email:</strong> {car.owner.email}</p>}
                {car.owner.phone && <p><strong>Phone:</strong> {car.owner.phone}</p>}
              </div>
            )}

            <div>
              <h1 className="text-xl font-medium mb-3">Description</h1>
              <p className="text-gray-500">{car.description}</p>
            </div>

            <div>
              <h1 className="text-xl font-medium mb-3">Features</h1>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {["360 Camera", "Bluetooth", "GPS", "Heated Seats", "Rear View Mirror"].map(item => (
                  <li key={item} className="flex items-center text-gray-500">
                    <img src={assets.check_icon} className="h-4 mr-2" alt="" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>                      
        </motion.div>

        {/* Right: Booking Form */}
        <motion.form
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          onSubmit={handleSubmit}
          className="shadow-lg h-max sticky top-18 rounded-xl p-6 space-y-6 text-gray-500"
        >
          <p className="flex items-center justify-between text-2xl text-gray-800 font-semibold">
            ₹{car.pricePerDay}
            <span className="text-base text-gray-400 font-normal">per day</span>
          </p>

          <hr className="border-borderColor my-6" />

          <div className="flex flex-col gap-2">
            <label htmlFor="pickup-date">Pickup Date</label>
            <input
              value={pickupDate}
              onChange={e => setPickupDate(e.target.value)}
              type="date"
              className="border border-borderColor px-3 py-2 rounded-lg"
              required
              id="pickup-date"
              min={new Date().toISOString().slice(0, 10)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="return-date">Return Date</label>
            <input
              value={returnDate}
              onChange={e => setReturnDate(e.target.value)}
              type="date"
              className="border border-borderColor px-3 py-2 rounded-lg"
              required
              id="return-date"
              min={pickupDate || new Date().toISOString().slice(0, 10)}
            />
          </div>

          {/* Terms and Conditions with modal trigger */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="terms"
              checked={agreed}
              onChange={() => setAgreed(!agreed)}
              className="w-4 h-4"
            />
            <label htmlFor="terms" className="text-gray-600 text-sm">
              I agree to the{' '}
              <button
                type="button"
                onClick={() => setShowTerms(true)}
                className="text-primary underline"
              >
                Terms and Conditions
              </button>
              .
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-primary hover:bg-primary-dull transition-all py-3 font-medium text-white rounded-xl cursor-pointer"
          >
            Book Now
          </button>

          <p className="text-center text-sm">No credit card required to reserve</p>
        </motion.form>
      </div>

      {/* Terms and Conditions Modal */}
      {showTerms && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg max-h-[80vh] overflow-auto">
            <h2 className="text-xl font-bold mb-4">Terms and Conditions</h2>
            <p className="mb-3">
              1. Rental Agreement: By booking this vehicle, you agree to comply with all rental terms and policies outlined by the car owner and platform.
            </p>
            <p className="mb-3">
              2. Driver Requirements: The driver must hold a valid driver’s license and meet the minimum age requirements specified.
            </p>
            <p className="mb-3">
              3. Vehicle Use: The vehicle must be used only for lawful purposes and driven by an authorized driver only.
            </p>
            <p className="mb-3">
              4. Fuel Policy: The vehicle should be returned with the same fuel level as at pickup to avoid additional charges.
            </p>
            <p className="mb-3">
              5. Damage and Liability: You are responsible for any damages or loss to the vehicle during the rental period. Any repairs or insurance claims are subject to the owner’s terms.
            </p>
            <p className="mb-3">
              6. Late Return: Late returns may incur extra charges as per the car owner’s policy.
            </p>
            <p className="mb-3">
              7. Cancellations and Refunds: Cancellation requests must comply with the platform's cancellation policy; refunds are subject to those terms.
            </p>
            <p className="mb-3">
              8. Insurance: Verify with the car owner what insurance coverage is provided. Additional insurance may be recommended.
            </p>
            <p className="mb-3">
              9. Personal Belongings: The platform and car owner are not responsible for loss or damage to personal items left in the vehicle.
            </p>
            <p>
              10. Compliance: You agree to adhere to traffic laws and regulations during the rental period.
            </p>

            <button
              onClick={() => setShowTerms(false)}
              className="mt-4 px-4 py-2 bg-primary text-white rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CarDetails;
