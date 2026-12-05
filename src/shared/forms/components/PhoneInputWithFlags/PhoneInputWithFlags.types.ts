export type Country = {
  name: string;
  code: string;
  dial_code: string;
  number_of_digits?: number;
  flag?: string;
};

export type PhoneChangeResult = {
  phoneNumber: string;
  fullNumber: string;
  country: Country;
};

export type PhoneInputWithFlagsProps = {
  countries: Country[];
  value?: string;
  defaultCountry?: string;
  placeholder?: string;
  disabled?: boolean;
  selectorDisabled?: boolean;
  onChange?: (data: PhoneChangeResult) => void;
  onBlur?: () => void;
  onFocus?: () => void;
};
