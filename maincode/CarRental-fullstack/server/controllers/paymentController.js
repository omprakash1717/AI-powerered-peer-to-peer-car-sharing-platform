// Mock create order - no Razorpay API call
export const createPaymentOrder = async (req, res) => {
  const dummyOrder = {
    id: 'order_dummy123', // dummy order id
    amount: req.body.amount,
    currency: req.body.currency || 'INR',
  };
  res.json({ success: true, order: dummyOrder });
};

// Mock verify payment - always succeed
export const verifyPayment = (req, res) => {
  res.json({ success: true, message: 'Payment verified successfully (mock)' });
};

