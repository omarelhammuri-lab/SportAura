/** Generate the QR code value for a booking check-in */
export const getCheckinQRValue = (bookingId: string): string =>
  `sportaura://checkin/${bookingId}`;
