import { Link, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function VerifyScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const email = (params?.email as string) || 'your@email.com';

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.iconCircle}>
        <Text style={styles.iconEnvelope}>✉️</Text>
      </View>
      <Text style={styles.title}>Verify Your Email</Text>
      <Text style={styles.subtitle}>We’ve sent a verification link to your email address.</Text>

      {/* Email Display Area */}
      <View style={styles.emailContainer}>
        <Text style={styles.emailLabel}>Verification email sent to:</Text>
        <Text style={styles.emailValue}>{email}</Text>
      </View>

      {/* Instructions Section */}
      <Text style={styles.instructions}>Please check your inbox and click the verification link.</Text>

      <View style={styles.stepsContainer}>
        <Text style={styles.stepsHeader}>Next steps:</Text>
        <Text style={styles.stepItem}>1. Open the email we sent you</Text>
        <Text style={styles.stepItem}>2. Tap the verification link</Text>
        <Text style={styles.stepItem}>3. Return here to log in</Text>
      </View>

      {/* Footer Section */}
      <Text style={styles.note}>Didn’t get the email? Check your spam folder.</Text>
      <Link href="/login" style={styles.backToLogin}>Back to Login</Link>
    </View>
  );
}

const BLUE = '#4285F4';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BLUE,
    marginBottom: 16,
  },
  iconEnvelope: {
    fontSize: 36,
    color: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  emailContainer: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#e8f1fe',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  emailLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  emailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: BLUE,
  },
  instructions: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 12,
  },
  stepsContainer: {
    width: '100%',
    maxWidth: 420,
    marginBottom: 18,
  },
  stepsHeader: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
    marginBottom: 6,
  },
  stepItem: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 4,
  },
  note: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 14,
    textAlign: 'center',
  },
  backToLogin: {
    color: BLUE,
    fontWeight: '600',
    fontSize: 16,
  },
});


