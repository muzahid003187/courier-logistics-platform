const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function isValidPhone(phone) {
  return PHONE_REGEX.test(String(phone || '').trim());
}

export function validatePassword(password) {
  const val = String(password || '');
  if (val.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Za-z]/.test(val)) return 'Password must contain at least one letter.';
  if (!/\d/.test(val)) return 'Password must contain at least one number.';
  return '';
}

export function validateShipmentForm(values) {
  const errors = {};
  if (!values.title || values.title.trim().length < 3) {
    errors.title = 'Shipment title must be at least 3 characters.';
  }
  if (!values.category) {
    errors.category = 'Please select a category.';
  }
  if (!values.sender_name || values.sender_name.trim().length < 2) {
    errors.sender_name = 'Sender name is required.';
  }
  if (!isValidPhone(values.sender_phone)) {
    errors.sender_phone = 'Enter a valid sender phone number.';
  }
  if (!values.sender_address || values.sender_address.trim().length < 5) {
    errors.sender_address = 'Sender address must be at least 5 characters.';
  }
  if (!values.receiver_name || values.receiver_name.trim().length < 2) {
    errors.receiver_name = 'Receiver name is required.';
  }
  if (!isValidPhone(values.receiver_phone)) {
    errors.receiver_phone = 'Enter a valid receiver phone number.';
  }
  if (!values.receiver_address || values.receiver_address.trim().length < 5) {
    errors.receiver_address = 'Receiver address must be at least 5 characters.';
  }
  if (!values.origin_city || values.origin_city.trim().length < 2) {
    errors.origin_city = 'Origin city is required.';
  }
  if (!values.destination_city || values.destination_city.trim().length < 2) {
    errors.destination_city = 'Destination city is required.';
  }
  const weight = Number(values.weight_kg);
  if (!values.weight_kg || Number.isNaN(weight) || weight <= 0 || weight > 1000) {
    errors.weight_kg = 'Weight must be between 0.01 and 1000 kg.';
  }
  return errors;
}

export function validateCourierForm(values) {
  const errors = {};
  if (!values.name || values.name.trim().length < 2) {
    errors.name = 'Courier name must be at least 2 characters.';
  }
  if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!isValidPhone(values.phone)) {
    errors.phone = 'Enter a valid phone number.';
  }
  if (!values.vehicle_number || values.vehicle_number.trim().length < 2) {
    errors.vehicle_number = 'Vehicle number is required.';
  }
  if (!values.zone || values.zone.trim().length < 2) {
    errors.zone = 'Service zone is required.';
  }
  return errors;
}
