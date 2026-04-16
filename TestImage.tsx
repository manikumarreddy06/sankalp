import React, { useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { Image } from 'expo-image';

const TEST_URL = 'https://raw.githubusercontent.com/manikumarreddy06/telugu-bhakti-assets/main/images/krishna.jpg';

export default function TestImage() {
  const [show, setShow] = useState(false);

  return (
    <View style={styles.container}>
      <Button title="Load Image" onPress={() => setShow(true)} />
      {show && (
        <Image
          source={{ uri: TEST_URL }}
          style={styles.image}
          contentFit="cover"
          onLoad={() => console.log('LOADED')}
          onError={(e) => console.log('ERROR', e)}
        />
      )}
      <Text style={styles.text}>{show ? 'Loading...' : 'Press button'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  image: { width: 300, height: 400 },
  text: { color: 'white', marginTop: 20 },
});