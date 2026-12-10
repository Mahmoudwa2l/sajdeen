import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import SurahScreen from '../../src/screens/SurahScreen/SurahScreen';

export default function SurahRoute() {
  const { id, ayah } = useLocalSearchParams();
  const router = useRouter();

  return (
    <SurahScreen
      surahNumber={parseInt(id, 10)}
      initialAyahNumber={ayah ? parseInt(ayah, 10) : null}
      onClose={() => router.back()}
    />
  );
}
