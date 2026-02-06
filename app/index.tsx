import { Redirect } from 'expo-router';

export default function HomeScreen() {
  // Calculate current school year
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth(); // 0-11
  const currentYear = currentDate.getFullYear();

  // School year starts in August/September
  // If we're in Jan-Jul, use previous year; if Aug-Dec, use current year
  const schoolYearStart = currentMonth < 7 ? currentYear - 1 : currentYear;
  const schoolYearEnd = schoolYearStart + 1;
  const schoolYear = `${schoolYearStart}-${schoolYearEnd}`;

  return <Redirect href={`/year/${schoolYear}`} />;
}
