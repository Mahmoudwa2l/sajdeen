import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from './PrayerTimesRow.styles';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import PrayerInfoModal from '../PrayerInfoModal';
import { PRAYER_KEYS, PRAYER_META, getPrayerStatus, FALLBACK_TIMES } from '../../utils/prayerUtils';
import { formatNumber } from '../../utils/formatUtils';
import useTimeFormat from '../../utils/useTimeFormat';

const PrayerTimesRow = ({ prayerTimes }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const { formatPrayerTime } = useTimeFormat();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [selectedPrayer, setSelectedPrayer] = useState(null);

  const times = prayerTimes || FALLBACK_TIMES;
  const status = getPrayerStatus(times);

  return (
    <>
      <View style={[styles.container, isRTL && styles.rowRTL]}>
        {PRAYER_KEYS.map((key, i) => {
          const isCurrent = i === status.currentIdx;

          return (
            <TouchableOpacity
              key={key}
              style={[
                styles.prayerItem,
                isCurrent && styles.currentItem,
              ]}
              onPress={() => setSelectedPrayer(key)}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                name={PRAYER_META[key].icon || 'clock-outline'}
                size={26}
                color="#FFFFFF"
                style={styles.icon}
              />
              <Text style={[styles.name, isCurrent && styles.activeText]}>
                {t(key)}
              </Text>
              <Text style={[styles.time, isCurrent && styles.activeText]}>
                {formatNumber(formatPrayerTime(times[key] || '--:--'), isRTL)}
              </Text>
              {isCurrent && <View style={styles.currentIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Prayer Info Modal */}
      <PrayerInfoModal
        visible={!!selectedPrayer}
        prayerKey={selectedPrayer}
        prayerTimes={times}
        onClose={() => setSelectedPrayer(null)}
      />
    </>
  );
};


export default PrayerTimesRow;
