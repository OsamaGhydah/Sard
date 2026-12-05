import React from 'react';
import { StyleSheet, View } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import {
  Badge,
  Card,
  DateField,
  Field,
  InfoNote,
  PrimaryAction,
  SectionTitle,
  ToggleRow,
  useRow,
} from '@/features/travel/components/TravelForm';
import type { TripDetailsLogic } from '../useTripDetailsStep';
import HolderOtpSheet from './HolderOtpSheet';

// Policy holder: NID + birth date -> OTP sheet -> verified (name from the
// national registry).
const HolderSection = ({
  logic,
  holderTravels,
}: {
  logic: TripDetailsLogic;
  holderTravels: boolean;
}) => {
  const row = useRow();
  const { holder, holderVerified, setHolder } = logic;
  const locked = holder.otpStatus !== 'idle';

  return (
    <>
      <SectionTitle
        title="Policy holder"
        aside={holderVerified ? <Badge text="Verified by OTP" /> : undefined}
      />
      <Card>
        {holderVerified && (
          <InfoNote
            tone="success"
            text="From your personal file · verified with the national ID"
            style={styles.noTop}
          />
        )}

        <View style={[row, styles.pair, holderVerified && styles.spaced]}>
          <Field
            label="National ID"
            icon="user_circle"
            keyboardType="number-pad"
            maxLength={10}
            editable={!locked}
            value={holder.nid}
            onChangeText={nid => setHolder({ nid })}
            style={styles.flex}
          />
          <DateField
            label="Date of birth"
            editable={!locked}
            value={holder.birthDate}
            maximumDate={new Date()}
            onChange={birthDate => setHolder({ birthDate })}
            style={styles.flex}
          />
        </View>

        {holderVerified && holder.person && (
          <Field label="Name" icon="person" editable={false} value={holder.person.fullName} />
        )}

        {!!logic.holderError && <InfoNote tone="error" text={logic.holderError} style={styles.noTop} />}

        <ToggleRow
          label="The policy holder is also a traveller"
          value={holderTravels}
          onChange={logic.setHolderTravels}
          disabled={!holderVerified}
        />

        {!holderVerified && (
          <>
            <PrimaryAction
              variant="navy"
              label="Send verification code"
              loading={holder.otpStatus === 'sending'}
              disabled={holder.nid.length !== 10 || !holder.birthDate}
              onPress={logic.sendOtp}
              style={styles.sendBtn}
            />
            <InfoNote
              icon="lock"
              text="For your security, we send a code to the phone number linked to your national ID before showing your data."
            />
          </>
        )}
      </Card>
      <HolderOtpSheet logic={logic} />
    </>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pair: { gap: widthPercentage(2.5), alignItems: 'flex-end' },
  spaced: { marginTop: heightPercentage(1.4) },
  noTop: { marginTop: 0 },
  sendBtn: { marginTop: heightPercentage(1.5) },
});

export default HolderSection;
