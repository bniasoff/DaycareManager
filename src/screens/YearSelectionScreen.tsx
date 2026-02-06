import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Calendar } from 'lucide-react-native';
import { Card } from '../components/ui/Card';
import { theme } from '../lib/theme';

// Generate school years based on current date
const generateSchoolYears = () => {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth(); // 0-11
  const currentYear = currentDate.getFullYear();

  // School year typically starts in August/September
  // If we're in Aug-Dec, current school year started this year
  // If we're in Jan-Jul, current school year started last year
  const currentSchoolYearStart = currentMonth >= 7 ? currentYear : currentYear - 1;

  const years = [];

  // Generate only current year
  const startYear = currentSchoolYearStart;
  const endYear = startYear + 1;
  years.push(`${startYear}-${endYear}`);

  return years;
};

export const YearSelectionScreen: React.FC = () => {
  const router = useRouter();
  const schoolYears = generateSchoolYears();

  const handleYearSelect = (year: string) => {
    router.push(`/year/${year}`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Calendar size={32} stroke={theme.colors.primary} />
        <Text style={styles.headerTitle}>Select School Year</Text>
        <Text style={styles.headerSubtitle}>Choose a year to view kids and payments</Text>
      </View>

      {schoolYears.map((year, index) => (
        <TouchableOpacity
          key={year}
          onPress={() => handleYearSelect(year)}
          activeOpacity={0.7}
        >
          <Card style={styles.yearCard}>
            <View style={styles.yearContent}>
              <View style={styles.yearLabelContainer}>
                <Text style={styles.yearLabel}>{year}</Text>
                {index === 0 && <View style={styles.currentBadge}>
                  <Text style={styles.currentBadgeText}>Current</Text>
                </View>}
              </View>
              <Text style={styles.yearArrow}>→</Text>
            </View>
          </Card>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contentContainer: {
    padding: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
    paddingTop: theme.spacing.lg,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.headingText,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  headerSubtitle: {
    fontSize: 14,
    color: theme.colors.mutedText,
    textAlign: 'center',
  },
  yearCard: {
    marginBottom: theme.spacing.md,
  },
  yearContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  yearLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  yearLabel: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.headingText,
  },
  currentBadge: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.md,
  },
  currentBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  yearArrow: {
    fontSize: 24,
    color: theme.colors.primary,
  },
});
