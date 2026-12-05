import React from 'react';
import Login from '@/features/auth/components/Login/Login';

// Login renders its own CustomLayout (brand variant), since the header (title, back)
// changes with the login step.
const LoginScreen = () => <Login />;

export default LoginScreen;
