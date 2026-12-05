import { Link } from 'expo-router';
import Head from 'expo-router/head';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import Screen from '@/components/Screen';
import { colors, space, type } from '@/constants/theme';

export default function NotFound() {
  return (
    <Screen>
      <Head>
        <title>Page not found – Calories Tracker</title>
        <meta name="robots" content="noindex" />
      </Head>
      <Text accessibilityRole="header" style={[type.h1, styles.h]}>
        Page not found
      </Text>
      <Link href="/" style={styles.link}>
        Go to the scanner
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({ h: { marginBottom: space.md }, link: { ...type.body, color: colors.accent } });
