export const theme = {
  colors: {
    // Dark theme palette
    primary: '#818CF8',         // Lighter indigo for dark theme
    primaryDark: '#6366F1',     // Standard indigo
    secondary: '#A78BFA',       // Lighter purple
    accent: '#F472B6',          // Lighter pink/rose
    background: '#0F172A',      // Dark navy background
    card: '#1E293B',            // Dark gray cards
    cardHover: '#334155',       // Lighter card on hover
    border: '#334155',          // Medium gray border
    borderLight: '#475569',     // Lighter border
    headingText: '#F1F5F9',     // Almost white
    bodyText: '#CBD5E1',        // Light gray text
    mutedText: '#94A3B8',       // Muted gray text
    placeholder: '#64748B',     // Dark gray placeholder
    danger: '#F87171',          // Lighter red
    success: '#34D399',         // Lighter green
    warning: '#FBBF24',         // Lighter amber
    info: '#38BDF8',            // Lighter sky blue
  },
  gradients: {
    primary: ['#818CF8', '#A78BFA'],      // Lighter indigo to purple
    header: ['#818CF8', '#A78BFA'],       // Same as primary
    accent: ['#F472B6', '#FB7185'],       // Lighter pink to rose
    success: ['#34D399', '#4ADE80'],      // Lighter green gradient
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    full: 9999,
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 5,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 8,
    },
  },
  relationshipColors: {
    Aunt: '#8B5CF6',
    Uncle: '#0EA5E9',
    Grandmother: '#10B981',
    Grandfather: '#F59E0B',
    Sibling: '#EC4899',
    Friend: '#3B82F6',
    Neighbor: '#6366F1',
    Guardian: '#9333EA',
    Doctor: '#EF4444',
    Teacher: '#22C55E',
    Other: '#6B7280',
  },
};

export type RelationshipType = keyof typeof theme.relationshipColors;
