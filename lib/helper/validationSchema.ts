import * as Yup from 'yup';
const phoneRegex = /^[6-9]\d{9}$/;
const pinRegex = /^\d{6}$/;

export const CheckoutSchema = Yup.object().shape({
  name: Yup.string().trim().min(2, 'Too short').required('Name is required'),
  email: Yup.string().trim().email('Invalid email').required('Email is required'),
  phone: Yup.string().trim().matches(phoneRegex, 'Invalid phone').required('Phone is required'),
  alternate: Yup.string()
    .trim()
    .nullable()
    .notRequired()
    .test('alt-phone', 'Invalid alternate number', (val) => !val || phoneRegex.test(val)),
  district: Yup.string().trim().required('District is required'),
  address: Yup.string().trim().min(8, 'Enter full address').required('Address is required'),
  pinCode: Yup.string().trim().matches(pinRegex, 'PIN must be 6 digits').required('PIN is required'),
});
