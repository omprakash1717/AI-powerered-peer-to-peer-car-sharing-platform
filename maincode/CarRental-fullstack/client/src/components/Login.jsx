import React from 'react';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';


const Login = () => {
  const { setShowLogin, axios, setToken, navigate } = useAppContext();


  const [state, setState] = React.useState('login'); // login, register, verify-otp
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [aadhaar, setAadhaar] = React.useState('');
  const [license, setLicense] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [loading, setLoading] = React.useState(false);


  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setPhone('');
    setAadhaar('');
    setLicense('');
    setOtp('');
    setState('login');
  };


  const loginHandler = async () => {
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.post('/api/user/login', { email, password });
      if (data.token) {
        setToken(data.token);
        localStorage.setItem('token', data.token);
        setShowLogin(false);
        navigate('/');
        resetForm();
        toast.success('Logged in successfully');
      } else {
        toast.error(data.message || 'Login failed');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error during login');
    }
    setLoading(false);
  };


  const submitRegistration = async () => {
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (!phone || !aadhaar || !license) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.post('/api/user/send-otp', { email });
      if (data.success) {
        toast.success('OTP sent to your email');
        setState('verify-otp');
      } else {
        toast.error(data.message || 'Failed to send OTP');
      }
    } catch (error) {
      toast.error(error.message || 'Error sending OTP');
    }
    setLoading(false);
  };


  const verifyOtpAndRegister = async () => {
    if (!otp) {
      toast.error('Please enter OTP');
      return;
    }
    setLoading(true);
    try {
      const verifyResp = await axios.post('/api/user/verify-otp', { email, otp });
      if (verifyResp.data.success) {
        const registerResp = await axios.post('/api/user/register', {
          name,
          email,
          password,
          phone,
          aadhaar,
          license,
        });
        if (registerResp.data.success) {
          toast.success('Account created successfully');
          setToken(registerResp.data.token);
          localStorage.setItem('token', registerResp.data.token);
          setShowLogin(false);
          navigate('/');
          resetForm();
        } else {
          toast.error(registerResp.data.message || 'Registration failed');
        }
      } else {
        toast.error(verifyResp.data.message || 'OTP verification failed');
      }
    } catch (error) {
      toast.error(error.message || 'Error verifying OTP');
    }
    setLoading(false);
  };


  const onSubmitHandler = (e) => {
    e.preventDefault();
    if (state === 'login') loginHandler();
    else if (state === 'register') submitRegistration();
    else if (state === 'verify-otp') verifyOtpAndRegister();
  };


  return (
    <div
      onClick={() => setShowLogin(false)}
      className="fixed top-0 bottom-0 left-0 right-0 z-100 flex items-center text-sm text-gray-600 bg-black/50"
    >
      <form
        onSubmit={onSubmitHandler}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col gap-4 m-auto items-start p-8 py-12 w-80 sm:w-[352px] rounded-lg shadow-xl border border-gray-200 bg-white"
      >
        <p className="text-2xl font-medium m-auto">
          <span className="text-primary">User</span>{' '}
          {state === 'login' ? 'Login' : state === 'register' ? 'Sign Up' : 'Verify OTP'}
        </p>


        {state === 'login' && (
          <>
            <div className="w-full">
              <p>Email</p>
              <input
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                placeholder="Type your email"
                className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                type="email"
                required
              />
            </div>
            <div className="w-full">
              <p>Password</p>
              <input
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                placeholder="Type your password"
                className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                type="password"
                required
              />
            </div>
          </>
        )}


        {(state === 'register' || state === 'verify-otp') && (
          <>
            {state !== 'verify-otp' && (
              <>
                <div className="w-full">
                  <p>Name</p>
                  <input
                    onChange={(e) => setName(e.target.value)}
                    value={name}
                    placeholder="Type your name"
                    className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                    type="text"
                    required
                  />
                </div>
                <div className="w-full">
                  <p>Phone Number</p>
                  <input
                    onChange={(e) => setPhone(e.target.value)}
                    value={phone}
                    placeholder="Enter your phone number"
                    className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                    type="tel"
                    required
                  />
                </div>
                <div className="w-full">
                  <p>Aadhaar Number</p>
                  <input
                    onChange={(e) => setAadhaar(e.target.value)}
                    value={aadhaar}
                    placeholder="Enter your Aadhaar number"
                    className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                    type="text"
                    required
                  />
                </div>
                <div className="w-full">
                  <p>Driving License Number</p>
                  <input
                    onChange={(e) => setLicense(e.target.value)}
                    value={license}
                    placeholder="Enter your driving license number"
                    className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                    type="text"
                    required
                  />
                </div>
              </>
            )}


            <div className="w-full">
              <p>Email</p>
              <input
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                placeholder="Type your email"
                className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                type="email"
                required
                disabled={state === 'verify-otp'}
              />
            </div>


            {state !== 'verify-otp' && (
              <>
                <div className="w-full">
                  <p>Password</p>
                  <input
                    onChange={(e) => setPassword(e.target.value)}
                    value={password}
                    placeholder="Type your password"
                    className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                    type="password"
                    required
                  />
                </div>
                <div className="w-full">
                  <p>Confirm Password</p>
                  <input
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    value={confirmPassword}
                    placeholder="Confirm your password"
                    className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                    type="password"
                    required
                  />
                </div>
              </>
            )}


            {state === 'verify-otp' && (
              <div className="w-full">
                <p>Enter OTP</p>
                <input
                  onChange={(e) => setOtp(e.target.value)}
                  value={otp}
                  placeholder="OTP"
                  className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                  type="text"
                  required
                />
              </div>
            )}
          </>
        )}


        {state === 'register' ? (
          <p>
            Already have an account?{' '}
            <span onClick={() => setState('login')} className="text-primary cursor-pointer">
              Click here
            </span>
          </p>
        ) : state === 'login' ? (
          <p>
            Create an account?{' '}
            <span onClick={() => setState('register')} className="text-primary cursor-pointer">
              Click here
            </span>
          </p>
        ) : (
          <p>
            Did not receive OTP?{' '}
            <span onClick={submitRegistration} className="text-primary cursor-pointer">
              Resend OTP
            </span>
          </p>
        )}


        <button disabled={loading} className="bg-primary hover:bg-blue-800 transition-all text-white w-full py-2 rounded-md cursor-pointer">
          {loading ? 'Please wait...' : state === 'login' ? 'Login' : state === 'register' ? 'Send OTP' : 'Verify OTP'}
        </button>
      </form>
    </div>
  );
};


export default Login;