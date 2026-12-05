import { initializeSslPinning } from 'react-native-ssl-public-key-pinning';

// All Solidarity hosts (prod + UAT) serve the same certificate
// (CN=solidarity.com.jo, issued by Sectigo).
// Pin 1 is the leaf key; pin 2 is the Sectigo intermediate CA, which survives a normal
// leaf renewal. TrustKit refuses to initialize with fewer than 2 distinct pins.
const SOLIDARITY_PINS = [
  '6q92QDoIkqShhoDxGRvuK5y583B9t4ktUGw4zkLDlNs=', // leaf: CN=solidarity.com.jo
  'KqkYYX5LYAYP7XGemqzbtPPIA8x7BS/BbOIcAXf3j2k=', // intermediate: Sectigo Public Server Authentication CA OV R36
];

export const setupSslPinning = async () => {
  await initializeSslPinning({
    'solidarity.com.jo': {
      includeSubdomains: true, // covers www. and dcmstest611. (UAT)
      publicKeyHashes: SOLIDARITY_PINS,
    },
  });
};
