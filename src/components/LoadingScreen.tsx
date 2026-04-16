import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

const CHANTS = [
  'ఓం నమః శివాయ 🙏',
  'జయ శ్రీ కృష్ణ 🙏',
  'గణపతి బప్పా మోరియా 🙏',
  'జయ్ హనుమాన్ 🙏',
  'ఓం నమో నారాయణాయ 🙏',
  'శరణం గచ్ఛామి 🙏',
];

export default function LoadingScreen() {
  const omScale = useRef(new Animated.Value(1)).current;
  const chantOpacity = useRef(new Animated.Value(1)).current;
  const dot1Opacity = useRef(new Animated.Value(0.2)).current;
  const dot2Opacity = useRef(new Animated.Value(0.2)).current;
  const dot3Opacity = useRef(new Animated.Value(0.2)).current;

  const [chantIndex, setChantIndex] = useState(0);

  // Om pulse animation — loops forever
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(omScale, {
          toValue: 1.15,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(omScale, {
          toValue: 1.0,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [omScale]);

  // Chant rotation — fade out → change text → fade in every 1500ms
  useEffect(() => {
    let index = 0;
    const cycle = () => {
      Animated.timing(chantOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        index = (index + 1) % CHANTS.length;
        setChantIndex(index);
        Animated.timing(chantOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    };
    const timer = setInterval(cycle, 1500);
    return () => clearInterval(timer);
  }, [chantOpacity]);

  // Wave dots — each dot pulsates with staggered delay
  useEffect(() => {
    const animateDot = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.2,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.delay(800 - delay),
        ])
      ).start();

    animateDot(dot1Opacity, 0);
    animateDot(dot2Opacity, 200);
    animateDot(dot3Opacity, 400);
  }, [dot1Opacity, dot2Opacity, dot3Opacity]);

  return (
    <View style={styles.container}>
      {/* Om symbol — pulsing */}
      <Animated.Text style={[styles.om, { transform: [{ scale: omScale }] }]}>
        ॐ
      </Animated.Text>

      {/* Rotating chant text */}
      <Animated.Text style={[styles.chant, { opacity: chantOpacity }]}>
        {CHANTS[chantIndex]}
      </Animated.Text>

      {/* Bottom label */}
      <Text style={styles.label}>మీ భక్తి కార్డ్ తయారవుతోంది...</Text>

      {/* Wave dots */}
      <View style={styles.dotsRow}>
        <Animated.Text style={[styles.dot, { opacity: dot1Opacity }]}>●</Animated.Text>
        <Animated.Text style={[styles.dot, { opacity: dot2Opacity }]}>●</Animated.Text>
        <Animated.Text style={[styles.dot, { opacity: dot3Opacity }]}>●</Animated.Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  om: {
    fontSize: 80,
    color: '#FFD700',
    marginBottom: 32,
  },
  chant: {
    fontSize: 20,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginBottom: 8,
    minHeight: 30,
  },
  label: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 16,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dot: {
    color: '#FFD700',
    fontSize: 14,
  },
});
