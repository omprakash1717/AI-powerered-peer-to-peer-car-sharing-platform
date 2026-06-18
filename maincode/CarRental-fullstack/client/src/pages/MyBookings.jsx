import React, { useEffect, useState } from 'react';
import { assets } from '../assets/assets';
import Title from '../components/Title';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import axios from 'axios';

const paymentMethods = [
  { id: 'phonepe', label: 'PhonePe' },
  { id: 'googlepay', label: 'Google Pay' },
  { id: 'debitcard', label: 'Debit Card' },
];

const MyBookings = () => {
  const { user, currency } = useAppContext();

  const [bookings, setBookings] = useState([]);
  const [showPaymentOptionsFor, setShowPaymentOptionsFor] = useState(null); // booking id for payment options
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);

  const fetchMyBookings = async () => {
    try {
      const { data } = await axios.get('/api/bookings/user');
      if (data.success) {
        const bookingsWithPaymentFlag = data.bookings.map(b => ({
          ...b,
          isPaid: b.isPaid || false,
        }));
        setBookings(bookingsWithPaymentFlag);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    user && fetchMyBookings();
  }, [user]);

  // Updated to handle payment after selecting method
  const handleConfirmPayment = async (booking) => {
    if (!selectedPaymentMethod) {
      toast.error('Please select a payment method');
      return;
    }

    try {
      const { data } = await axios.post('/api/payment/create-order', {
        amount: booking.price * 100,
        currency: 'INR',
      });

      if (!data.success) {
        toast.error('Failed to create payment order');
        return;
      }

      const mockResponse = {
        razorpay_order_id: data.order.id,
        razorpay_payment_id: 'pay_dummy123',
        razorpay_signature: 'mock_signature',
      };

      const verifyRes = await axios.post('/api/payment/verify', mockResponse);

      if (verifyRes.data.success) {
        toast.success(`Payment successful via ${selectedPaymentMethod}!`);

        setBookings((prevBookings) =>
          prevBookings.map((b) =>
            b._id === booking._id ? { ...b, isPaid: true } : b
          )
        );

        // Hide payment options after success
        setShowPaymentOptionsFor(null);
        setSelectedPaymentMethod(null);
      } else {
        toast.error('Payment verification failed');
      }
    } catch (error) {
      toast.error('Payment initiation failed');
    }
  };

  const handlePayNowClick = (bookingId) => {
    setShowPaymentOptionsFor(bookingId);
    setSelectedPaymentMethod(null);
  };

  const handleCancelPayment = () => {
    setShowPaymentOptionsFor(null);
    setSelectedPaymentMethod(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="px-6 md:px-16 lg:px-24 xl:px-32 2xl:px-48 mt-16 text-sm max-w-7xl"
    >
      <Title title="My Bookings" subTitle="View and manage your all car bookings" align="left" />
      <div>
        {bookings.map((booking, index) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
            key={booking._id}
            className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6 border border-borderColor rounded-lg mt-5 first:mt-12"
          >
            <div className="md:col-span-1">
              <div className="rounded-md overflow-hidden mb-3">
                <img
                  src={booking.car.image}
                  alt=""
                  className="w-full h-auto aspect-video object-cover"
                />
              </div>
              <p className="text-lg font-medium mt-2">
                {booking.car.brand} {booking.car.model}
              </p>
              <p className="text-gray-500">
                {booking.car.year} • {booking.car.category} • {booking.car.location}
              </p>
            </div>

            <div className="md:col-span-2">
              <div className="flex items-center gap-2">
                <p className="px-3 py-1.5 bg-light rounded">Booking #{index + 1}</p>
                <p
                  className={`px-3 py-1 text-xs rounded-full ${
                    booking.status === 'confirmed'
                      ? 'bg-green-400/15 text-green-600'
                      : 'bg-red-400/15 text-red-600'
                  }`}
                >
                  {booking.status}
                </p>
              </div>
              <div className="flex items-start gap-2 mt-3">
                <img src={assets.calendar_icon_colored} alt="" className="w-4 h-4 mt-1" />
                <div>
                  <p className="text-gray-500">Rental Period</p>
                  <p>
                    {booking.pickupDate.split('T')[0]} To {booking.returnDate.split('T')[0]}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 mt-3">
                <img src={assets.location_icon_colored} alt="" className="w-4 h-4 mt-1" />
                <div>
                  <p className="text-gray-500">Pick-up Location</p>
                  <p>{booking.car.location}</p>
                </div>
              </div>
            </div>

            <div className="md:col-span-1 flex flex-col justify-between gap-6">
              <div className="text-sm text-gray-500 text-right">
                <p>Total Price</p>
                <h1 className="text-2xl font-semibold text-primary">
                  {currency}
                  {booking.price}
                </h1>
                <p>Booked on {booking.createdAt.split('T')[0]}</p>
              </div>

              {/* Show Pay Now button or payment options */}
              {booking.status === 'confirmed' && !booking.isPaid && (
                <>
                  {showPaymentOptionsFor === booking._id ? (
                    <div className="flex flex-col gap-3">
                      <p className="font-semibold text-center">Select Payment Method</p>
                      {paymentMethods.map((method) => (
                        <label
                          key={method.id}
                          className={`cursor-pointer border rounded-md px-3 py-2 flex items-center justify-between ${
                            selectedPaymentMethod === method.id ? 'border-primary bg-primary/20' : 'border-gray-300'
                          }`}
                        >
                          <span>{method.label}</span>
                          <input
                            type="radio"
                            name={`payment-${booking._id}`}
                            value={method.id}
                            checked={selectedPaymentMethod === method.id}
                            onChange={() => setSelectedPaymentMethod(method.id)}
                            className="ml-2"
                          />
                        </label>
                      ))}

                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleConfirmPayment(booking)}
                          className="btn btn-primary flex-1"
                        >
                          Pay Now
                        </button>
                        <button onClick={handleCancelPayment} className="btn btn-secondary flex-1">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => handlePayNowClick(booking._id)} className="btn btn-primary w-full">
                      Pay Now
                    </button>
                  )}
                </>
              )}

              {/* Show payment done label */}
              {booking.isPaid && (
                <div className="text-green-600 font-semibold text-center">Payment Done</div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default MyBookings;
