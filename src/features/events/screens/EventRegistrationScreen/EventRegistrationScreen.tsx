import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { insideMargin, mainpadding, textSize } from '@/shared/theme/globalStyles';
import MainLayout from '@/shared/layout/MainLayout/MainLayout';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import { Button, PrimaryButton } from '@/shared/ui';
import AttendeesAccordionForm from '@/features/events/components/MultiForm/MultiForm';
import { devLog } from '@/shared/utils/logger';

const EventRegisterationScreen = (props: any) => {
  const initialData: any[] = [
    {
      userName: '',
      companyName: '',
      jobTitle: '',
      sector: '',
      phoneNumber: '',
      email: '',
    },
    {
      userName: '',
      companyName: '',
      jobTitle: '',
      sector: '',
      phoneNumber: '',
      email: '',
    },
  ];

  const navigation: any = props.navigation;

  const [quantity, setQuantity] = useState<number>(1);

  const [tempStep, setTempStep] = useState(1);

  useEffect(() => {}, []);

  const onNext = (e: any) => {
    devLog('Next Function');
    // ...
    if (tempStep === 1) {
      setTempStep(prev => prev + 1);
      return;
    }
    devLog('Form Submitted');
  };

  const onPrevious = (e: any) => {
    devLog('Prev..');
    if (tempStep === 2) {
      setTempStep(prev => prev - 1);
      return;
    } else {
      navigation?.goBack();
    }
    // -- Go Back.
  };

  return (
    <MainLayout
      screenContentStyle={styles.container}
      headerText="Event Registration"
      showHeaderAfterScroll={false}>
      {/* <View style={styles.mainContainer}></View> */}

      {/* EVENT_SUMMARY */}
      {tempStep === 1 && (
        <View style={styles.cardViwe}>
          <View style={styles.row}>
            <Text style={styles.detailText}>Event Name</Text>
            <Text style={styles.aboutText}>
              short desc short desc short desc short desc short desc short desc
            </Text>
          </View>

          <View
            style={{
              width: '100%',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
            }}>
            <Text style={{textAlign: 'center', fontSize: textSize * 1.2}}>
              Ticket Price
            </Text>
            <View style={{flexDirection: 'row', gap: wp(2)}}>
              <Text
                style={{
                  fontSize: textSize * 1.4,
                  color: Colors.primary,
                  alignSelf: 'flex-end',
                }}>
                150 JD
              </Text>
              <Text style={{alignSelf: 'center', color: Colors.darkTernary}}>
                Per/Attendee
              </Text>
            </View>
          </View>

          <View style={styles.devider}></View>

          <View
            style={{
              flexDirection: 'row',
              width: '100%',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: mainpadding * 2,
            }}>
            <Text style={{color: Colors.ternary}}>Number of attendees</Text>
            <Button
              inputContainerStyle={{}}
              buttonContainerWidth={{width: '30%'}}
              currentValue={quantity}
              onPress={(q: any) => {
                setQuantity(() => q);
              }}
            />
          </View>

          <View style={styles.devider}></View>
        </View>
      )}
      {/* #EVENT_SUMMARY */}

      {/* ATTENDEES_COMP */}
      {tempStep === 2 && (
        <View style={styles.cardViwe}>
          <View style={styles.row}>
            <Text style={styles.detailText}>
              Please Fill out attendees information
            </Text>
          </View>
          {/* <View style={{marginVertical: hp(2)}}>
            {Array.from({length: quantity}).map((el, index) => {
              return (
                <AccordionItem
                  title={(index + 1).toString()}
                  isOpen={true}
                  key={String(index)}
                />
              );
            })}
          </View> */}
          <View style={{flex: 1}}>
            <AttendeesAccordionForm
              initialAttendees={Array.from({length: quantity}).map(() => ({
                userName: '',
                companyName: '',
                jobTitle: '',
                sector: '',
                phoneNumber: '',
                email: '',
              }))}
              onSubmit={allAttendees => {
                devLog('All Attendees =>', allAttendees);
                // Possibly go to next step or finalize
              }}
              onCancel={() => {
                devLog('Canceled');
                // navigation?.goBack() or any cancel logic
              }}
            />
          </View>
        </View>
      )}
      {/* #ATTENDEES_COMP */}

      {/* BTNS */}
      <View
        style={[
          {
            flexDirection: 'row',
            width: '100%',
            padding: mainpadding,
            justifyContent: 'space-between',
          },
        ]}>
        <PrimaryButton
          style={{
            backgroundColor: Colors.darkTernary,
            width: '30%',
            borderRadius: 20,
          }}
          name={tempStep === 1 ? 'Cancel' : 'Back'}
          onPress={onPrevious}
        />
        <PrimaryButton
          style={{
            backgroundColor: Colors.primary,
            width: '30%',
            borderRadius: 20,
          }}
          name={'Next'}
          onPress={onNext}
        />
      </View>
      {/* #BTNS */}
    </MainLayout>
  );
};

export default EventRegisterationScreen;

const styles = StyleSheet.create({
  row: {
    gap: hp(1.25),
  },
  mainContainer: {
    alignSelf: 'center',
    width: wp(100),
    overflow: 'hidden',
    height: hp(30),
    marginTop: hp(8),
  },
  iconContainer: {
    alignSelf: 'center',
    marginTop: hp(3),
  },
  container: {
    flex: 1,
    minHeight: hp(100),
  },
  aboutText: {
    fontSize: wp(3.8),
    color: Colors.ternary,
    lineHeight: hp(2.5),
    marginBottom: hp(3),
    textAlign: 'justify',
    flexWrap: 'wrap',
  },
  detailsContainer: {
    marginBottom: hp(3),
    alignItems: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(1.5),
  },
  detailText: {
    fontSize: wp(3.5),
    color: Colors.primary,
    // marginLeft: wp(2),
  },
  btnContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  registerButton: {
    backgroundColor: Colors.secondary,
    paddingVertical: hp(1.5),
    borderRadius: wp(15),
    alignItems: 'center',
    marginBottom: hp(4),
    width: '65%',
    height: '60%',
  },
  registerButtonText: {
    color: Colors.white,
    fontSize: wp(4),
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: wp(4),
    fontWeight: 'bold',
    color: Colors.primary,
    marginVertical: hp(2),
  },
  speakersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp(4),
  },
  speakerCard: {
    width: wp(42),
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: wp(2),
    padding: hp(2),
    // elevation: 3,
    // shadowColor: '#000',
    // shadowOpacity: 0.1,
    // shadowRadius: 5,
  },
  speakerImage: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(10),
    marginBottom: hp(1),
  },
  speakerName: {
    fontSize: wp(3.5),
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: hp(0.5),
  },
  speakerDescription: {
    fontSize: wp(3.2),
    color: Colors.darkTernary,
    textAlign: 'center',
  },
  locationContainer: {
    marginBottom: hp(4),
  },
  locationImage: {
    width: '100%',
    height: hp(22),
    borderRadius: wp(2),
    marginBottom: hp(1.5),
  },
  locationText: {
    fontSize: wp(3.5),
    color: Colors.darkTernary,
    textAlign: 'center',
  },
  devider: {
    borderWidth: 0.5,
    borderColor: Colors.primary,
    margin: insideMargin,
    marginVertical: insideMargin * 1.5,
  },
  cardViwe: {
    padding: mainpadding,
    // marginTop: outsideMargin,
    marginTop: hp(8),
  },
});
