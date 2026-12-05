import { ImageSourcePropType } from 'react-native';

// Text values are translation keys (see TranslatedText).
export type OnboardingStep = {
  image: ImageSourcePropType;
  title: string;
  highlight: string;
  description: string;
};

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    image: require('@/assets/images/onboarding/onboarding-1.jpg'),
    title: 'Your insurance is clear,',
    highlight: 'and your step is reassured.',
    description:
      'Request a quote for your car, travel or health, and review the coverages before you decide.',
  },
  {
    image: require('@/assets/images/onboarding/onboarding-2.png'),
    title: 'We are with you',
    highlight: 'at the accident.',
    description:
      'Report the accident from your phone and follow your claim step by step until settlement.',
  },
  {
    image: require('@/assets/images/onboarding/onboarding-3.jpg'),
    title: 'All your policies',
    highlight: 'in one place.',
    description:
      'Track your insurance policies, request an endorsement and download your insurance certificate anytime.',
  },
];
