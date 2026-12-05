import Head from 'expo-router/head';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import Screen from '@/components/Screen';
import { space, type } from '@/constants/theme';

export default function AboutScreen() {
  return (
    <Screen>
      <Head>
        <title>About and privacy – Calories Tracker</title>
        <meta name="description" content="How Calories Tracker estimates calories from food photos, what data is sent, what is stored, and its limits." />
      </Head>
      <Text accessibilityRole="header" style={[type.h1, styles.h]}>
        About
      </Text>

      <Text style={[type.h2, styles.h]}>How it works</Text>
      <Text style={[type.body, styles.p]}>
        Your photo is resized on your device and sent to this app’s server, which asks an AI vision model to list the food items and estimate calories for each portion. The total is added up by the server, not by the model.
      </Text>

      <Text style={[type.h2, styles.h]}>Privacy</Text>
      <Text style={[type.body, styles.p]}>
        There are no accounts. Photos are not saved by this app. They are forwarded to the AI provider (OpenRouter and the model vendor) only to produce the estimate. Saved meals contain food names and calories only, and live in your device’s local storage until you delete them.
      </Text>

      <Text style={[type.h2, styles.h]}>Limits</Text>
      <Text style={[type.body, styles.p]}>
        Estimates are approximate. Portion size, hidden ingredients and cooking oil are hard to judge from a photo. This is not medical or dietary advice.
      </Text>

      <Text style={[type.small, styles.p]}>Built by Anmol Patil. Source code: github.com/anmol6213/Calories-Tracker</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h: { marginTop: space.lg, marginBottom: space.sm },
  p: { marginBottom: space.sm },
});
