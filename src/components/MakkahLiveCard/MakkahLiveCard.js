import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, ImageBackground, StyleSheet } from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { styles } from './MakkahLiveCard.styles';

const MakkahLiveCard = () => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const [loading, setLoading] = useState(true);
  const [showVideo, setShowVideo] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
      <View style={[styles.header, isRTL && styles.headerRTL]}>
        <View style={[styles.titleRow, isRTL && styles.titleRowRTL]}>
          <View style={[styles.iconWrap, { backgroundColor: colors.primary + '20' }]}>
            <Ionicons name="videocam-outline" size={20} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            {t('makkahLive', { defaultValue: 'Makkah Live' })}
          </Text>
        </View>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>{t('liveBadge', { defaultValue: 'LIVE' })}</Text>
        </View>
      </View>

      <View 
        style={styles.videoContainer}
        onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      >
        {showVideo ? (
          <>
            {loading && (
              <View style={[styles.loadingOverlay, { backgroundColor: colors.surfaceElevated }]}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            )}
            {containerWidth > 0 && (
              <YoutubePlayer
                height={(containerWidth * 9) / 16}
                width={containerWidth}
                play={true}
                videoId={'fZvuHkHYaXk'}
                onReady={() => setLoading(false)}
                webViewProps={{
                  allowsInlineMediaPlayback: true,
                  allowsFullscreenVideo: true,
                }}
              />
            )}
          </>
        ) : (
          <ImageBackground 
            source={require('../../../assets/hero_bg.png')} 
            style={[styles.thumbnailWrap, { backgroundColor: isDark ? '#1C1C1E' : '#000' }]}
            imageStyle={{ opacity: 0.85 }}
          >
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.7)']}
              style={StyleSheet.absoluteFillObject}
            />
            <TouchableOpacity 
              style={styles.playButtonOverlay} 
              onPress={() => setShowVideo(true)}
              activeOpacity={0.8}
            >
              <BlurView intensity={30} tint="light" style={styles.playGlass}>
                <Ionicons name="play" size={38} color="#FFFFFF" style={{ marginLeft: 4 }} />
              </BlurView>
              <Text style={styles.tapToPlayText}>
                {t('tapToWatch', { defaultValue: 'Tap to watch Live Stream' })}
              </Text>
            </TouchableOpacity>
          </ImageBackground>
        )}
      </View>
    </View>
  );
};

export default MakkahLiveCard;
