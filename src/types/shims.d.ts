declare module 'firebase/app' {
  export function initializeApp(config: Record<string, unknown>): unknown;
}

declare module 'firebase/firestore' {
  export function getFirestore(app: unknown): unknown;
}

declare module 'react-native-gesture-handler' {
  export const GestureDetector: any;
  export const Gesture: any;
}

declare module 'react-native-reanimated' {
  const Animated: any;
  export default Animated;
  export const Extrapolate: any;
  export function interpolate(...args: any[]): any;
  export function runOnJS<T extends (...args: any[]) => any>(fn: T): T;
  export function useAnimatedStyle(...args: any[]): any;
  export function useSharedValue<T>(value: T): { value: T };
  export function withSpring(...args: any[]): any;
  export function withTiming(...args: any[]): any;
}
