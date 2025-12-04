// src/utils/workingHours.ts
// Check if pharmacy is currently open based on working hours

export const isPharmacyOpen = (workingHours: any[] | undefined): boolean => {
  if (!workingHours || !Array.isArray(workingHours) || workingHours.length === 0) {
    return false;
  }

  const now = new Date();
  const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const currentTime = now.toTimeString().slice(0, 5); // "HH:MM"
  
  // Map day names to numbers
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDayName = dayNames[currentDay];

  // Try to find by day name (string) first, then by day number
  const todayHours = workingHours.find((wh) => 
    wh.day === currentDayName || wh.day === currentDay
  );

  if (!todayHours || !todayHours.isOpen) {
    return false;
  }

  if (!todayHours.openTime || !todayHours.closeTime) {
    return false;
  }

  return (
    currentTime >= todayHours.openTime && currentTime <= todayHours.closeTime
  );
};

export const getPharmacyStatus = (workingHours: any[] | undefined): string => {
  if (!workingHours || !Array.isArray(workingHours) || workingHours.length === 0) {
    return 'Hours not available';
  }

  const now = new Date();
  const currentDay = now.getDay();
  
  // Map day names to numbers
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDayName = dayNames[currentDay];

  // Try to find by day name (string) first, then by day number
  const todayHours = workingHours.find((wh) => 
    wh.day === currentDayName || wh.day === currentDay
  );

  if (!todayHours || !todayHours.isOpen) {
    return 'Closed Today';
  }

  if (isPharmacyOpen(workingHours)) {
    return `Open until ${todayHours.closeTime}`;
  }

  return `Opens at ${todayHours.openTime}`;
};
