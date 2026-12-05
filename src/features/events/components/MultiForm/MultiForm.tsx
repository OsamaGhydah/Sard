import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {Formik, FieldArray} from 'formik';
import * as Yup from 'yup';

/** Define the shape of each attendee's data. */
export interface Attendee {
  userName: string;
  companyName: string;
  jobTitle: string;
  sector: string;
  phoneNumber: string;
  email: string;
}

/** Props for our AttendeesForm component. */
interface AttendeesAccordionFormProps {
  /** The initial array of attendees to display (length = quantity). */
  initialAttendees: Attendee[];

  /** Called when the user taps "Submit". Receives the final array of attendees. */
  onSubmit: (attendees: Attendee[]) => void;

  /** Called when the user taps "Cancel". (Optional) */
  onCancel?: () => void;
}

/** Validation for a single attendee. */
const singleAttendeeSchema = Yup.object().shape({
  userName: Yup.string().required('User Name is required'),
  companyName: Yup.string().required('Company Name is required'),
  jobTitle: Yup.string().required('Job Title is required'),
  sector: Yup.string().required('Sector is required'),
  phoneNumber: Yup.string().required('Phone Number is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
});

/**
 * Accordion-style form for multiple attendees.
 * By default, only the first attendee is expanded.
 */
const AttendeesAccordionForm: React.FC<AttendeesAccordionFormProps> = ({
  initialAttendees,
  onSubmit,
  onCancel,
}) => {
  // We track which attendees are expanded (true) or collapsed (false).
  // By default, only the first is expanded.
  const [openIndices, setOpenIndices] = useState<boolean[]>(
    initialAttendees.map((_, i) => i === 0),
  );

  // If initialAttendees changes in length, reset openIndices
  useEffect(() => {
    setOpenIndices(initialAttendees.map((_, i) => i === 0));
  }, [initialAttendees]);

  // Build a Yup validation schema for the array of attendees
  const validationSchema = Yup.object().shape({
    attendees: Yup.array().of(singleAttendeeSchema),
  });

  // Toggle a single attendee’s expanded state

  // Multi-Tab open
  // const toggleAttendee = (index: number) => {
  //   setOpenIndices(prev => {
  //     const updated = [...prev];
  //     updated[index] = !updated[index];
  //     return updated;
  //   });
  // };

  // Only one attendee can be open at a time
  const toggleAttendee = (index: number) => {
    setOpenIndices(prev => {
      const wasOpen = prev[index];
      // Close all tabs by default
      const updated = prev.map(() => false);
      // Toggle only the tapped index
      updated[index] = !wasOpen;
      return updated;
    });
  };

  // Expand the *next* attendee (e.g., when user taps "Fill Next Attendee")
  const expandNextAttendee = (index: number) => {
    if (index + 1 < openIndices.length) {
      // setOpenIndices(prev => {
      //   const updated = [...prev];
      //   updated[index + 1] = true; // expand the next
      //   return updated;
      // });
      toggleAttendee(index + 1);
    }
  };

  return (
    <Formik
      initialValues={{attendees: initialAttendees}}
      validationSchema={validationSchema}
      onSubmit={values => {
        onSubmit(values.attendees);
      }}>
      {({handleSubmit, values, errors, touched, setFieldValue}) => (
        <View style={styles.container}>
          <FieldArray name="attendees">
            {() => (
              <View>
                {values.attendees.map((attendee, index) => {
                  const attendeeErrors: any = errors.attendees?.[index];
                  const attendeeTouched: any = touched.attendees?.[index];
                  const isOpen = openIndices[index];
                  const hasError =
                    attendeeErrors &&
                    Object.keys(attendeeErrors).length > 0 &&
                    attendeeTouched &&
                    Object.keys(attendeeTouched).length > 0;

                  return (
                    <View key={index} style={styles.attendeeCard}>
                      {/* Header row */}
                      <TouchableOpacity
                        style={styles.headerRow}
                        onPress={() => toggleAttendee(index)}>
                        <Text style={styles.attendeeTitle}>
                          Attendee {index + 1}
                        </Text>
                        {hasError && !isOpen && (
                          <Text style={styles.errorIndicator}> !</Text>
                        )}

                        {/* "Reset" only shows if open */}
                        {isOpen && (
                          <TouchableOpacity
                            onPress={() => {
                              setFieldValue(`attendees[${index}]`, {
                                userName: '',
                                companyName: '',
                                jobTitle: '',
                                sector: '',
                                phoneNumber: '',
                                email: '',
                              });
                            }}>
                            <Text style={styles.resetText}>Reset</Text>
                          </TouchableOpacity>
                        )}
                      </TouchableOpacity>

                      {/* If collapsed, show a small hint (like in your second screenshot) */}
                      {!isOpen && (
                        <View style={styles.collapsedView}>
                          <Text style={styles.collapsedText}>
                            (Tap to fill this attendee)
                          </Text>
                        </View>
                      )}

                      {/* Expanded form fields */}
                      {isOpen && (
                        <View style={styles.fieldsContainer}>
                          {/* User Name */}
                          <View style={styles.field}>
                            <Text style={styles.label}>User Name</Text>
                            <TextInput
                              style={styles.input}
                              value={attendee.userName}
                              onChangeText={text =>
                                setFieldValue(
                                  `attendees[${index}].userName`,
                                  text,
                                )
                              }
                            />
                            {attendeeErrors?.userName &&
                              attendeeTouched?.userName && (
                                <Text style={styles.errorText}>
                                  {attendeeErrors.userName}
                                </Text>
                              )}
                          </View>

                          {/* Company Name */}
                          <View style={styles.field}>
                            <Text style={styles.label}>Company Name</Text>
                            <TextInput
                              style={styles.input}
                              value={attendee.companyName}
                              onChangeText={text =>
                                setFieldValue(
                                  `attendees[${index}].companyName`,
                                  text,
                                )
                              }
                            />
                            {attendeeErrors?.companyName &&
                              attendeeTouched?.companyName && (
                                <Text style={styles.errorText}>
                                  {attendeeErrors.companyName}
                                </Text>
                              )}
                          </View>

                          {/* Job Title */}
                          <View style={styles.field}>
                            <Text style={styles.label}>Job Title</Text>
                            <TextInput
                              style={styles.input}
                              value={attendee.jobTitle}
                              onChangeText={text =>
                                setFieldValue(
                                  `attendees[${index}].jobTitle`,
                                  text,
                                )
                              }
                            />
                            {attendeeErrors?.jobTitle &&
                              attendeeTouched?.jobTitle && (
                                <Text style={styles.errorText}>
                                  {attendeeErrors.jobTitle}
                                </Text>
                              )}
                          </View>

                          {/* Sector */}
                          <View style={styles.field}>
                            <Text style={styles.label}>Sector</Text>
                            <TextInput
                              style={styles.input}
                              value={attendee.sector}
                              onChangeText={text =>
                                setFieldValue(
                                  `attendees[${index}].sector`,
                                  text,
                                )
                              }
                            />
                            {attendeeErrors?.sector &&
                              attendeeTouched?.sector && (
                                <Text style={styles.errorText}>
                                  {attendeeErrors.sector}
                                </Text>
                              )}
                          </View>

                          {/* Phone Number */}
                          <View style={styles.field}>
                            <Text style={styles.label}>Phone Number</Text>
                            <TextInput
                              style={styles.input}
                              value={attendee.phoneNumber}
                              onChangeText={text =>
                                setFieldValue(
                                  `attendees[${index}].phoneNumber`,
                                  text,
                                )
                              }
                            />
                            {attendeeErrors?.phoneNumber &&
                              attendeeTouched?.phoneNumber && (
                                <Text style={styles.errorText}>
                                  {attendeeErrors.phoneNumber}
                                </Text>
                              )}
                          </View>

                          {/* Email */}
                          <View style={styles.field}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                              style={styles.input}
                              value={attendee.email}
                              onChangeText={text =>
                                setFieldValue(`attendees[${index}].email`, text)
                              }
                            />
                            {attendeeErrors?.email &&
                              attendeeTouched?.email && (
                                <Text style={styles.errorText}>
                                  {attendeeErrors.email}
                                </Text>
                              )}
                          </View>

                          {/* "Fill Next Attendee" if there's another attendee after this */}
                          {index < values.attendees.length - 1 && (
                            <TouchableOpacity
                              style={styles.fillNextContainer}
                              onPress={() => expandNextAttendee(index)}>
                              <Text style={styles.fillNextText}>
                                + Fill Next Attendee
                              </Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </FieldArray>

          {/* Footer: Cancel and Submit */}
          <View style={styles.footerButtons}>
            {onCancel && (
              <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.submitButton}
              onPress={() => handleSubmit()}>
              <Text style={styles.submitButtonText}>Submit</Text>
            </TouchableOpacity>
          </View>

          
        </View>
      )}
    </Formik>
  );
};

export default AttendeesAccordionForm;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  attendeeCard: {
    backgroundColor: '#fff',
    marginBottom: 16,
    borderRadius: 8,
    // Add shadow or elevation if you want
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
  attendeeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  resetText: {
    fontSize: 14,
    color: 'red',
  },
  collapsedView: {
    padding: 12,
  },
  collapsedText: {
    fontSize: 14,
    color: '#777',
    fontStyle: 'italic',
  },
  fieldsContainer: {
    padding: 12,
  },
  field: {
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    marginBottom: 4,
    color: '#000',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    borderRadius: 4,
    color: '#000',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 2,
  },
  fillNextContainer: {
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  fillNextText: {
    fontSize: 14,
    color: '#007AFF',
    textDecorationLine: 'underline',
  },
  footerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  cancelButton: {
    backgroundColor: '#999',
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
    flex: 1,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
  },
  submitButton: {
    backgroundColor: 'green',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
    marginLeft: 8,
  },
  submitButtonText: {
    color: '#fff',
  },
  errorIndicator: {
    color: 'red',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
