import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '@/constants/theme';
import {
  SmartStrategyId,
  SmartSuggestion,
  formatCurrencyINR,
  formatDuration,
} from '@/utils/loanSimulation';

const STRATEGY_META: Record<
  SmartStrategyId,
  {
    color: string;
    icon: keyof typeof Ionicons.glyphMap;
  }
> = {
  'monthly-top-up': {
    color: Theme.colors.primary,
    icon: 'arrow-up-circle-outline',
  },
  'extra-emi-yearly': {
    color: Theme.colors.secondary,
    icon: 'gift-outline',
  },
  'annual-step-up': {
    color: Theme.colors.success,
    icon: 'trending-up-outline',
  },
};

function getStrategySubtitle(suggestion: SmartSuggestion): string {
  switch (suggestion.id) {
    case 'monthly-top-up':
      return `by paying ${formatCurrencyINR(suggestion.extraMonthly ?? 0)} more/month`;
    case 'extra-emi-yearly':
      return 'with 1 extra EMI/year';
    case 'annual-step-up':
      return `with a ${Math.round((suggestion.stepUpRate ?? 0.05) * 100)}% annual step-up`;
  }
}

export interface SmartSuggestionCardsProps {
  suggestions: SmartSuggestion[];
  selectedId: SmartStrategyId | null;
  onSelect: (suggestion: SmartSuggestion | null) => void;
}

export function SmartSuggestionCards({
  suggestions,
  selectedId,
  onSelect,
}: SmartSuggestionCardsProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <View style={styles.headerTitleWrap}>
          <Ionicons name="sparkles-outline" size={18} color={Theme.colors.primary} />
          <Text style={styles.sectionTitle}>Smart Ways to Finish Faster</Text>
        </View>
        {selectedId && (
          <TouchableOpacity
            onPress={() => onSelect(null)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.resetText}>Reset preview</Text>
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.sectionSubtitle}>
        Tap any strategy below to preview your revised tenure and interest savings.
      </Text>

      <View style={[styles.grid, isWide && styles.gridWide]}>
        {suggestions.map((suggestion) => {
          const meta = STRATEGY_META[suggestion.id];
          const isSelected = selectedId === suggestion.id;
          const timeSaved = formatDuration(suggestion.monthsSaved);
          const interestSaved = formatCurrencyINR(suggestion.interestSaved);

          return (
            <TouchableOpacity
              key={suggestion.id}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${suggestion.title}. ${suggestion.headline}. Save ${interestSaved} in interest.`}
              onPress={() => onSelect(isSelected ? null : suggestion)}
              style={[
                styles.card,
                isWide && styles.cardWide,
                isSelected && {
                  borderColor: meta.color,
                  backgroundColor: `${meta.color}08`,
                },
              ]}
            >
              <View style={styles.cardTopRow}>
                <View
                  style={[
                    styles.iconWrap,
                    { backgroundColor: `${meta.color}18` },
                  ]}
                >
                  <Ionicons name={meta.icon} size={20} color={meta.color} />
                </View>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: `${meta.color}15` },
                  ]}
                >
                  <Text style={[styles.badgeText, { color: meta.color }]}>
                    {suggestion.badge}
                  </Text>
                </View>
              </View>

              <Text style={styles.strategyTitle}>{suggestion.title}</Text>

              <Text style={styles.headline}>Save {timeSaved}</Text>
              <Text style={styles.headlineSub}>
                {getStrategySubtitle(suggestion)}
              </Text>

              <View style={styles.savingsPill}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={15}
                  color={Theme.colors.success}
                />
                <Text style={styles.savingsText}>
                  Save {interestSaved} in interest
                </Text>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.detailText}>{suggestion.detailLine}</Text>
                <Text
                  style={[
                    styles.previewLabel,
                    { color: isSelected ? meta.color : Theme.colors.textSecondary },
                  ]}
                >
                  {isSelected ? 'Applied' : 'Preview →'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.footnoteBox}>
        <Ionicons
          name="information-circle-outline"
          size={15}
          color={Theme.colors.textSecondary}
          style={styles.footnoteIcon}
        />
        <Text style={styles.footnoteText}>
          Savings assume extra payments go toward{' '}
          <Text style={styles.footnoteStrong}>tenure reduction</Text> (not EMI
          reduction) and exclude any lender-specific prepayment charges, which
          typically apply to fixed-rate loans.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: Theme.spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Theme.spacing.xs,
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Theme.colors.text,
  },
  resetText: {
    fontSize: 13,
    fontWeight: '600',
    color: Theme.colors.primary,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.md,
  },
  grid: {
    flexDirection: 'column',
    gap: Theme.spacing.md,
  },
  gridWide: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  card: {
    backgroundColor: Theme.colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
    ...Theme.shadows.sm,
  },
  cardWide: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Theme.spacing.sm,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Theme.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  strategyTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Theme.colors.textSecondary,
    marginBottom: 4,
  },
  headline: {
    fontSize: 20,
    fontWeight: '800',
    color: Theme.colors.text,
    letterSpacing: -0.2,
  },
  headlineSub: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    marginTop: 2,
    marginBottom: Theme.spacing.sm,
  },
  savingsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ecfdf5',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Theme.borderRadius.sm,
    marginBottom: Theme.spacing.md,
  },
  savingsText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#047857',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    marginTop: 'auto',
  },
  detailText: {
    fontSize: 13,
    fontWeight: '600',
    color: Theme.colors.text,
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  footnoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.sm,
  },
  footnoteIcon: {
    marginTop: 1,
    marginRight: 6,
  },
  footnoteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: Theme.colors.textSecondary,
  },
  footnoteStrong: {
    fontWeight: '600',
    color: Theme.colors.text,
  },
});
