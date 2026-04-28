import React, { useCallback } from 'react';
import { StyleSheet, Text } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import StatusCard from './StatusCard';
import { CardState } from '../types/index';

const SWIPE_THRESHOLD = 80;
const INDICATOR_THRESHOLD = 40;

type SwipeableCardProps = {
  card: CardState;
  viewShotRef: React.RefObject<any>;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  disabled: boolean;
};

export default function SwipeableCard({
  card,
  viewShotRef,
  onSwipeLeft,
  onSwipeRight,
  disabled,
}: SwipeableCardProps) {
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  const triggerLeft = useCallback(() => {
    onSwipeLeft();
  }, [onSwipeLeft]);

  const triggerRight = useCallback(() => {
    onSwipeRight();
  }, [onSwipeRight]);

  const resetCard = useCallback(() => {
    opacity.value = 1;
    translateX.value = withSpring(0, { damping: 15, stiffness: 200 });
  }, [opacity, translateX]);

  const pan = Gesture.Pan()
    .onStart((_e: any) => {
      // startX tracked via translateX.value directly
    })
    .onUpdate((e: any) => {
      if (disabled) return;
      translateX.value = e.translationX;
    })
    .onEnd((e: any) => {
      if (disabled) {
        translateX.value = withSpring(0, { damping: 15 });
        return;
      }

      if (e.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withTiming(-500, { duration: 250 });
        opacity.value = withTiming(0, { duration: 200 }, () => {
          runOnJS(triggerLeft)();
          runOnJS(resetCard)();
        });
      } else if (e.translationX > SWIPE_THRESHOLD) {
        translateX.value = withTiming(500, { duration: 250 });
        opacity.value = withTiming(0, { duration: 200 }, () => {
          runOnJS(triggerRight)();
          runOnJS(resetCard)();
        });
      } else {
        translateX.value = withSpring(0, { damping: 15, stiffness: 200 });
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(translateX.value, [-200, 0, 200], [-8, 0, 8]);
    return {
      transform: [
        { translateX: translateX.value },
        { rotate: `${rotate}deg` },
      ],
      opacity: opacity.value,
    };
  });

  const leftIndicatorStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, -INDICATOR_THRESHOLD, 0],
      [1, 0.5, 0],
      'clamp'
    ),
  }));

  const rightIndicatorStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [0, INDICATOR_THRESHOLD, SWIPE_THRESHOLD],
      [0, 0.5, 1],
      'clamp'
    ),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.wrapper, cardStyle]}>
        {/* Swipe left indicator — top right */}
        <Animated.View style={[styles.indicatorRight, leftIndicatorStyle]}>
          <Text style={styles.indicatorRightText}>కొత్తది 🔄</Text>
        </Animated.View>

        {/* Swipe right indicator — top left */}
        <Animated.View style={[styles.indicatorLeft, rightIndicatorStyle]}>
          <Text style={styles.indicatorLeftText}>షేర్ 📤</Text>
        </Animated.View>

        <StatusCard ref={viewShotRef} card={card} />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  indicatorRight: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  indicatorRightText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  indicatorLeft: {
    position: 'absolute',
    top: 12,
    left: 12,
    zIndex: 10,
    backgroundColor: 'rgba(255,215,0,0.3)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  indicatorLeftText: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: '700',
  },
});
