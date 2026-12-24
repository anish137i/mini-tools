import React, { useMemo, useState } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Theme } from '@/constants/theme';
import { InputGroup, ResultCard, ResultRow } from '@/components/CalculatorUI';
import { SmartSuggestionCards } from '@/components/SmartSuggestionCards';
import {
  SmartStrategyId,
  buildSmartSuggestions,
  formatCurrencyINR,
  formatDuration,
} from '@/utils/loanSimulation';

interface EMIResults {
  emi: number;
  principal: number;
  annualRate: number;
  tenureMonths: number;
  totalInterest: number;
  totalAmount: number;
}

export default function EMICalculator() {
  const [loan, setLoan] = useState('');
  const [rate, setRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [selectedStrategyId, setSelectedStrategyId] =
    useState<SmartStrategyId | null>(null);

  const results = useMemo<EMIResults | null>(() => {
    const P = parseFloat(loan.replace(/,/g, '')) || 0;
    const annualRate = parseFloat(rate.replace(/,/g, '')) || 0;
    const years = parseFloat(tenure.replace(/,/g, '')) || 0;
    const n = Math.round(years * 12);

    if (P > 0 && annualRate > 0 && n > 0) {
      const r = annualRate / 12 / 100;
      const factor = Math.pow(1 + r, n);
      const emi = (P * r * factor) / (factor - 1);
      const totalAmount = emi * n;
      const totalInterest = totalAmount - P;

      return {
        emi,
        principal: P,
        annualRate,
        tenureMonths: n,
        totalInterest,
        totalAmount,
      };
    }

    return null;
  }, [loan, rate, tenure]);

  const suggestions = useMemo(() => {
    if (!results) return [];
    return buildSmartSuggestions({
      principal: results.principal,
      annualRate: results.annualRate,
      tenureMonths: results.tenureMonths,
      baseEmi: results.emi,
    });
  }, [results]);

  const activeSuggestion = useMemo(
    () => suggestions.find((s) => s.id === selectedStrategyId) ?? null,
    [suggestions, selectedStrategyId]
  );

  const displayTenure = activeSuggestion
    ? formatDuration(activeSuggestion.newTenureMonths)
    : results
      ? formatDuration(results.tenureMonths)
      : '';
  const displayInterest = activeSuggestion
    ? activeSuggestion.newTotalInterest
    : (results?.totalInterest ?? 0);
  const displayTotal = activeSuggestion
    ? activeSuggestion.newTotalAmount
    : (results?.totalAmount ?? 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.form}>
        <InputGroup
          label="Loan Amount (₹)"
          value={loan}
          onChangeText={setLoan}
          placeholder="e.g. 5,00,000"
          unit="INR"
        />
        <InputGroup
          label="Interest Rate (%) p.a."
          value={rate}
          onChangeText={setRate}
          placeholder="e.g. 8.5"
          unit="%"
        />
        <InputGroup
          label="Loan Tenure (Years)"
          value={tenure}
          onChangeText={setTenure}
          placeholder="e.g. 5"
          unit="Years"
        />
      </View>

      {results && (
        <>
          <ResultCard
            title={
              activeSuggestion
                ? `EMI Summary · ${activeSuggestion.title} Preview`
                : 'EMI Summary'
            }
          >
            <ResultRow
              label={activeSuggestion ? 'Base Monthly EMI' : 'Monthly EMI'}
              value={formatCurrencyINR(results.emi)}
              highlight
              color={Theme.colors.primary}
            />
            {activeSuggestion?.targetEmi && (
              <ResultRow
                label="Revised Monthly EMI"
                value={formatCurrencyINR(activeSuggestion.targetEmi)}
                color={Theme.colors.success}
              />
            )}
            <ResultRow
              label="Principal Amount"
              value={formatCurrencyINR(results.principal)}
            />
            <ResultRow
              label="Loan Tenure"
              value={displayTenure}
              color={activeSuggestion ? Theme.colors.success : Theme.colors.text}
            />
            <ResultRow
              label="Total Interest"
              value={formatCurrencyINR(displayInterest)}
              color={Theme.colors.danger}
            />
            <ResultRow
              label="Total Amount"
              value={formatCurrencyINR(displayTotal)}
            />
            {activeSuggestion && (
              <>
                <ResultRow
                  label="Time Saved"
                  value={formatDuration(activeSuggestion.monthsSaved)}
                  color={Theme.colors.success}
                />
                <ResultRow
                  label="Interest Saved"
                  value={formatCurrencyINR(activeSuggestion.interestSaved)}
                  highlight
                  color={Theme.colors.success}
                />
              </>
            )}
          </ResultCard>

          <SmartSuggestionCards
            suggestions={suggestions}
            selectedId={activeSuggestion?.id ?? null}
            onSelect={(suggestion) =>
              setSelectedStrategyId(suggestion?.id ?? null)
            }
          />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  content: {
    padding: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xl * 2,
  },
  form: {
    backgroundColor: Theme.colors.surface,
    padding: Theme.spacing.lg,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.shadows.sm,
  },
});
