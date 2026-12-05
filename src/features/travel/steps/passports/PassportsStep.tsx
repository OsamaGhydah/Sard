import React, { useState } from 'react';
import {
  PrimaryAction,
  StepIntro,
  StepScaffold,
} from '@/features/travel/components/TravelForm';
import { TotalBar } from '@/features/travel/components/TravelWidgets';
import { pricing, TravelStepProps } from '@/features/travel/hooks/useTravelJourney';
import type { Traveller } from '@/features/travel/types';
import PassportCard, { PassportFormMode } from './PassportCard';
import PassportScanner from './PassportScanner';
import { passportState } from './passportRules';

type OpenForm = { key: string; mode: PassportFormMode } | null;

// Step 3: a valid passport for every traveller.
const PassportsStep = ({ data, update, onNext }: TravelStepProps) => {
  const [scanKey, setScanKey] = useState<string | null>(null);
  const [form, setForm] = useState<OpenForm>(null);
  const price = pricing(data);

  const patch = (key: string, p: Partial<Traveller>) =>
    update(d => ({ travellers: d.travellers.map(t => (t.key === key ? { ...t, ...p } : t)) }));

  const states = data.travellers.map(t => passportState(t, data.returnDate));
  const missing = states.filter(s => s === 'required').length;
  const expiring = states.includes('expiring');
  const scanning = data.travellers.find(t => t.key === scanKey) ?? null;

  // Footer label = what blocks the next step (design wording).
  const label =
    form?.mode === 'edit'
      ? 'Save your changes to continue'
      : expiring
      ? 'Passport not valid for this trip'
      : missing
      ? `Complete the passports of ${missing} traveller(s)`
      : 'Continue · Review';

  return (
    <StepScaffold
      footer={
        <>
          {price && <TotalBar label="Total" amount={price.total} />}
          <PrimaryAction
            variant="navy"
            label={label}
            disabled={!!form || expiring || missing > 0}
            onPress={onNext}
          />
        </>
      }
    >
      <StepIntro
        title="Travellers'"
        accent="passports."
        subtitle="A passport is required for every traveller before the quote is created. Scan it with the camera or upload a photo, then you can edit any field."
      />

      {data.travellers.map(t => (
        <PassportCard
          key={t.key}
          traveller={t}
          returnDate={data.returnDate}
          form={form?.key === t.key ? form.mode : null}
          onOpenForm={mode => setForm({ key: t.key, mode })}
          onCloseForm={() => setForm(null)}
          onScan={() => setScanKey(t.key)}
          onSave={p => patch(t.key, p)}
        />
      ))}

      <PassportScanner
        traveller={scanning}
        onClose={() => setScanKey(null)}
        onManual={() => {
          if (scanKey) setForm({ key: scanKey, mode: 'manual' });
          setScanKey(null);
        }}
        onResult={p => {
          if (scanKey) patch(scanKey, { ...p, nid: scanning?.nid ?? '', passportSource: 'scan' });
          setScanKey(null);
        }}
      />
    </StepScaffold>
  );
};

export default PassportsStep;
