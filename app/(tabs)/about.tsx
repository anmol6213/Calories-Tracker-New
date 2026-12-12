import Head from 'expo-router/head';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import Screen from '@/components/Screen';
import Card from '@/components/Card';
import { colors, space, type } from '@/constants/theme';

export default function AboutScreen() {
  return (
    <Screen maxWidth={720}>
      <Head>
        <title>About and privacy – Calories Tracker</title>
        <meta name="description" content="How Calories Tracker estimates calories from food photos, what data is sent, what is stored, and its limits." />
      </Head>
      <Text accessibilityRole="header" style={[type.h1, styles.h]}>
        About
      </Text>

      <Card style={styles.card}>
        <Text style={type.h2}>How it works</Text>
        <Text style={[type.body, styles.p]}>
          Your photo is resized on your device and sent to this app’s server, which asks an AI vision model to list the food items and estimate calories and macros for each portion. Totals are added up by the server, not by the model. Use the portion buttons to correct the size.
        </Text>
      </Card>
      <Card style={styles.card}>
        <Text style={type.h2}>Privacy</Text>
        <Text style={[type.body, styles.p]}>
          There are no accounts. Photos are not saved by this app. They are forwarded to the AI provider (OpenRouter and the model vendor) only to produce the estimate. Saved meals and your daily goal contain no photos and live in your device’s local storage until you delete them.
        </Text>
      </Card>
      <Card style={styles.card}>
        <Text style={type.h2}>Limits</Text>
        <Text style={[type.body, styles.p]}>
          Estimates are approximate. Portion size, hidden ingredients and cooking oil are hard to judge from a photo, and macros are rougher than calories. This is not medical or dietary advice.
        </Text>
      </Card>

      <Text style={[type.small, styles.p]}>Built by Anmol Patil. Source code: github.com/anmol6213/Calories-Tracker</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h: { marginBottom: space.md },
  card: { marginBottom: space.md },
  p: { marginTop: space.sm, color: colors.muted },
});
