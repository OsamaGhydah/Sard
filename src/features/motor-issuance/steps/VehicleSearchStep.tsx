// A1 · Vehicle lookup (national ID + registration/plate, or VIN)
// A2 · Owner OTP (bottom sheet)
// A3 · Retrieving from registries (ANRPTS / DGTT) overlay
// States: national ID not found (field error), vehicle not found / not in
// owner's name (banner), vehicle already insured (blocking screen).
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import CodeInput from '@/shared/ui/CodeInput';
import {
  Banner,
  Field,
  PageTitle,
  Section,
  Segmented,
  SummaryBar,
  useIssuanceStyles,
  ActionButton,
} from '../components/IssuanceUI';
import StepScaffold from '../components/StepScaffold';
import {
  fetchRegistryData,
  IssuanceError,
  requestOwnerOtp,
  verifyOwnerOtp,
} from '../api/motorIssuance.api';
import { MotorIssuance } from '../hooks/useMotorIssuance';
import { IssuanceState, SearchMethod } from '../types';

// Mauritanian NNI: 10 digits. VIN: ISO 3779, 17 chars, no I / O / Q.
const NNI_LENGTH = 10;
const VIN_LENGTH = 17;
const cleanVin = (t: string) => t.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '').slice(0, VIN_LENGTH);
const cleanPlate = (t: string) => t.toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ');
const cleanRegistration = (t: string) => t.toUpperCase().replace(/[^A-Z0-9-]/g, '');

// A3 · the three registry checks shown while retrieving, in order.
const REGISTRY_CHECKS = [
  'National registry · owner details',
  'Vehicle registry · vehicle registration',
  'National insurance database · active policy?',
];

const RESEND = 60;
const MAX_OTP_ATTEMPTS = 3;
const fmt = (s: number) => `00:${String(s).padStart(2, '0')}`;

type ActivePolicy = { expiryDate: string; plateNumber: string };

/* ---------- A3 state · vehicle already insured ---------- */

const AlreadyInsured = ({ policy, onExit }: { policy: ActivePolicy; onExit: () => void }) => {
  const { Colors, styles, row } = useIssuanceStyles();
  const [reminded, setReminded] = useState(false);
  return (
    <StepScaffold>
      <View style={[styles.card, { alignItems: 'center', marginTop: 24 }]}>
        <View style={[styles.successIconOuter, { backgroundColor: Colors.warningBg, marginTop: 0, width: 64, height: 64 }]}>
          <BrandIcon name="alert_circle" size={26} color={Colors.warning} />
        </View>
        <TranslatedText style={styles.centerTitle}>Your vehicle is already insured</TranslatedText>
        <Banner
          tone="warning"
          icon="info"
          text="We found an active policy for your vehicle {plate} with another company until {date}, so a new policy cannot be issued now."
          params={{ plate: policy.plateNumber, date: policy.expiryDate }}
        />
        <TranslatedText style={[styles.centerSub, { marginBottom: 16 }]}>
          We will remind you a month before your current insurance expires. If the policy is with Chaabi, you will find it in “My policies” and can renew it.
        </TranslatedText>
        <ActionButton
          name={reminded ? 'We will remind you' : 'Remind me before expiry'}
          disabled={reminded}
          onPress={() => setReminded(true)}
          style={{ width: '100%', borderRadius: 12 }}
        />
        <View style={[row, { width: '100%', marginTop: 10 }]}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={onExit}>
            <TranslatedText style={styles.secondaryBtnText}>Back to home</TranslatedText>
          </TouchableOpacity>
        </View>
      </View>
    </StepScaffold>
  );
};

/* ---------- A1 ---------- */

const VehicleSearchStep = ({ issuance, onExit }: { issuance: MotorIssuance; onExit: () => void }) => {
  const { state, update, goTo } = issuance;
  const { Colors, styles, row, align } = useIssuanceStyles();

  const [sending, setSending] = useState(false);
  const [nidError, setNidError] = useState<string>();
  const [vinError, setVinError] = useState<string>();
  const [vehicleError, setVehicleError] = useState<{ text: string; params?: Record<string, string> }>();
  const [activePolicy, setActivePolicy] = useState<ActivePolicy>();

  const [otpOpen, setOtpOpen] = useState(false);
  const [maskedPhone, setMaskedPhone] = useState('');
  const [code, setCode] = useState('');
  const [otpError, setOtpError] = useState<string>();
  const [attempts, setAttempts] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND);
  const [retrieving, setRetrieving] = useState(false);
  const [registryStage, setRegistryStage] = useState(0); // checks completed

  // Ticks the checks while the lookup runs. The last one only completes when
  // the API answers (it is the "already insured?" check).
  useEffect(() => {
    if (!retrieving) return;
    setRegistryStage(0);
    const t = setInterval(
      () => setRegistryStage(s => Math.min(s + 1, REGISTRY_CHECKS.length - 1)),
      600,
    );
    return () => clearInterval(t);
  }, [retrieving]);

  useEffect(() => {
    if (!otpOpen || secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [otpOpen, secondsLeft]);

  // Any change to the lookup invalidates the data already fetched for it.
  const setLookup = (patch: Partial<IssuanceState>) => {
    setVehicleError(undefined);
    update(
      state.vehicle
        ? { ...patch, vehicle: undefined, owner: undefined, registry: undefined, bankilyVerified: false, documents: {} }
        : patch,
    );
  };

  const lookup = {
    nationalId: state.nationalId,
    method: state.searchMethod,
    registrationNumber: state.registrationNumber.trim(),
    plateNumber: state.plateNumber.trim(),
    vin: state.vin,
  };

  const nidValid = state.nationalId.length === NNI_LENGTH;
  const vehicleValid =
    state.searchMethod === 'vin'
      ? state.vin.length === VIN_LENGTH
      : lookup.registrationNumber.length >= 4 && lookup.plateNumber.length >= 4;
  const canSend = nidValid && vehicleValid;
  const alreadyVerified = !!state.vehicle;

  const sendOtp = async () => {
    setNidError(undefined);
    setVehicleError(undefined);
    setSending(true);
    try {
      const res = await requestOwnerOtp(lookup);
      setMaskedPhone(res.maskedPhone);
      setSecondsLeft(res.resendSeconds);
      setCode('');
      setAttempts(0);
      setOtpError(undefined);
      setOtpOpen(true);
    } catch (e) {
      const c = (e as IssuanceError).code;
      if (c === 'NATIONAL_ID_NOT_FOUND') {
        setNidError("We couldn't find this national ID. Check it and try again.");
      } else if (c === 'NOT_OWNER') {
        setVehicleError({
          text: 'The vehicle {plate} is registered to someone else. It must be insured by the owner on the vehicle registration.',
          params: { plate: lookup.plateNumber || lookup.vin },
        });
      } else if (c === 'VEHICLE_NOT_FOUND') {
        setVehicleError({
          text: state.searchMethod === 'vin'
            ? 'No vehicle matches this chassis number. Check it against the vehicle registration.'
            : 'No vehicle matches these details. Check the registration and plate numbers.',
        });
      } else {
        setVehicleError({ text: 'Something went wrong. Please try again.' });
      }
    } finally {
      setSending(false);
    }
  };

  const closeOtp = () => {
    setOtpOpen(false);
    setCode('');
  };

  const verify = async () => {
    setVerifying(true);
    setOtpError(undefined);
    try {
      await verifyOwnerOtp(code);
    } catch {
      const used = attempts + 1;
      setAttempts(used);
      setCode('');
      setOtpError(
        used >= MAX_OTP_ATTEMPTS
          ? 'Too many incorrect attempts. Request a new code.'
          : 'Incorrect code. Check the SMS and try again.',
      );
      if (used >= MAX_OTP_ATTEMPTS) setSecondsLeft(0);
      setVerifying(false);
      return;
    }

    setVerifying(false);
    setOtpOpen(false);
    setRetrieving(true);
    try {
      const { vehicle, owner } = await fetchRegistryData(lookup);
      setRegistryStage(REGISTRY_CHECKS.length);
      await new Promise<void>(r => setTimeout(() => r(), 400)); // let the last tick show
      update({
        vehicle,
        owner,
        registry: { vehicle, owner },
        bankilyPhone: owner.phone,
        bankilyVerified: false,
      });
      goTo('review');
    } catch (e) {
      const err = e as IssuanceError;
      if (err.code === 'ACTIVE_POLICY') {
        setActivePolicy({
          expiryDate: err.details?.expiryDate ?? '',
          plateNumber: err.details?.plateNumber ?? lookup.plateNumber,
        });
      } else {
        setVehicleError({ text: "We couldn't reach the registries right now. Please try again in a moment." });
      }
    } finally {
      setRetrieving(false);
    }
  };

  if (activePolicy) return <AlreadyInsured policy={activePolicy} onExit={onExit} />;

  return (
    <StepScaffold
      bar={
        <SummaryBar
          cta={alreadyVerified ? 'Continue · Review details' : 'Verify the owner to continue'}
          disabled={!alreadyVerified}
          onPress={() => goTo('review')}
        />
      }
    >
      <PageTitle
        title="Search for your"
        accent="vehicle?"
        subtitle="By national ID and vehicle registration and plate, or by chassis number."
      />

      <Section title="Owner and vehicle" subtitle="Enter the owner's national ID with the vehicle details.">
        <Field
          label="Owner's national ID"
          icon="user_circle"
          keyboardType="number-pad"
          maxLength={NNI_LENGTH}
          value={state.nationalId}
          onChangeText={t => {
            setNidError(undefined);
            setLookup({ nationalId: t.replace(/\D/g, '') });
          }}
          onBlur={() => {
            if (state.nationalId && !nidValid) setNidError('The national ID must be 10 digits.');
          }}
          error={nidError}
          placeholder="2210547836"
        />

        <TranslatedText style={[styles.fieldLabel, align]}>Search method</TranslatedText>
        <Segmented<SearchMethod>
          value={state.searchMethod}
          onChange={m => {
            setVinError(undefined);
            setLookup({ searchMethod: m });
          }}
          options={[
            { value: 'plate', label: 'Registration + plate' },
            { value: 'vin', label: 'Chassis number (VIN)' },
          ]}
        />

        {state.searchMethod === 'plate' ? (
          <>
            <Field
              label="Vehicle registration number"
              icon="file_text"
              autoCapitalize="characters"
              autoCorrect={false}
              value={state.registrationNumber}
              onChangeText={t => setLookup({ registrationNumber: cleanRegistration(t) })}
              placeholder="NKC-2019-045812"
            />
            <Field
              label="Plate number"
              icon="car"
              autoCapitalize="characters"
              autoCorrect={false}
              value={state.plateNumber}
              onChangeText={t => setLookup({ plateNumber: cleanPlate(t) })}
              placeholder="0457 AA 00"
            />
          </>
        ) : (
          <Field
            label="Chassis number (VIN)"
            icon="car"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={VIN_LENGTH}
            value={state.vin}
            onChangeText={t => {
              setVinError(undefined);
              setLookup({ vin: cleanVin(t) });
            }}
            onBlur={() => {
              if (state.vin && state.vin.length !== VIN_LENGTH) setVinError('The chassis number must be 17 characters.');
            }}
            error={vinError}
            hint="17 characters · on the vehicle registration and the chassis"
            placeholder="MR0FZ29G801234567"
          />
        )}

        {!!vehicleError && <Banner tone="error" text={vehicleError.text} params={vehicleError.params} />}

        {alreadyVerified ? (
          <Banner tone="success" text="Owner verified and details fetched. Continue to review them." />
        ) : (
          <>
            <ActionButton
              name="Send verification code"
              onPress={sendOtp}
              disabled={!canSend}
              loading={sending}
              style={{ width: '100%', borderRadius: 12, marginBottom: 12 }}
            />
            <Banner tone="info" text="We will send a verification code to the phone registered for this national ID before showing the details." />
          </>
        )}
      </Section>

      {/* A2 · OTP */}
      <Modal visible={otpOpen} transparent animationType="slide" onRequestClose={closeOtp}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={[row, { alignItems: 'flex-start', gap: 10 }]}>
              <View style={styles.cardIcon}>
                <BrandIcon name="lock" size={18} color={Colors.secondary} />
              </View>
              <View style={styles.flex1}>
                <TranslatedText style={[styles.sheetTitle, align]}>Verify you are the owner</TranslatedText>
                <TranslatedText style={[styles.sheetSub, align]}>
                  We sent a 6-digit code to the phone registered for this national ID
                </TranslatedText>
                <Text style={[styles.sheetSub, align]}>{`${state.nationalId}: ${maskedPhone}`}</Text>
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={closeOtp}>
                <BrandIcon name="x_circle" size={18} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>

            <CodeInput
              value={code}
              onChange={t => {
                setOtpError(undefined);
                setCode(t);
              }}
              length={6}
              styles={otpError ? { ...styles, codeBox: [styles.codeBox, { borderColor: Colors.error }] } : styles}
            />
            {!!otpError && <Banner tone="error" text={otpError} />}

            <View style={[row, { justifyContent: 'space-between', marginBottom: 16 }]}>
              <TouchableOpacity onPress={closeOtp}>
                <TranslatedText style={styles.linkText}>Change national ID</TranslatedText>
              </TouchableOpacity>
              {secondsLeft > 0 ? (
                <View style={[row, { gap: 4 }]}>
                  <TranslatedText style={styles.mutedSmall}>Resend in</TranslatedText>
                  <Text style={styles.mutedSmall}>{fmt(secondsLeft)}</Text>
                </View>
              ) : (
                <TouchableOpacity onPress={sendOtp} disabled={sending}>
                  <TranslatedText style={styles.linkText}>Resend code</TranslatedText>
                </TouchableOpacity>
              )}
            </View>

            <ActionButton
              name="Verify and continue"
              onPress={verify}
              disabled={code.length !== 6 || attempts >= MAX_OTP_ATTEMPTS}
              loading={verifying}
              style={{ width: '100%', borderRadius: 12 }}
            />
          </View>
        </View>
      </Modal>

      {/* A3 · Retrieving */}
      <Modal visible={retrieving} transparent animationType="slide">
        <View style={styles.backdrop}>
          <View style={[styles.sheet, { alignItems: 'center' }]}>
            <View style={styles.sheetHandle} />
            <ActivityIndicator size="large" color={Colors.secondary} />
            <TranslatedText style={[styles.sheetTitle, { textAlign: 'center', marginTop: 12, marginBottom: 16 }]}>
              Retrieving your details
            </TranslatedText>
            {REGISTRY_CHECKS.map((label, i) => {
              const done = i < registryStage;
              return (
                <View key={label} style={[row, { alignSelf: 'stretch', alignItems: 'center', gap: 10, marginBottom: 14 }]}>
                  <BrandIcon
                    name={done ? 'check_circle' : 'clock'}
                    size={20}
                    color={done ? Colors.success : Colors.iconInactive}
                  />
                  <TranslatedText
                    style={[styles.docTitle, align, styles.flex1, !done && { color: Colors.iconInactive, fontWeight: '400' }]}
                  >
                    {label}
                  </TranslatedText>
                </View>
              );
            })}
          </View>
        </View>
      </Modal>
    </StepScaffold>
  );
};

export default VehicleSearchStep;
