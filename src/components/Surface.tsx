import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

const GRADIENTS = {
  default: 'linear-gradient(160deg, #29292b 0%, #131315 100%)',
  red: 'linear-gradient(160deg, #d81923 0%, #700d12 100%)',
  selected: 'linear-gradient(160deg, #86202a 0%, #291317 100%)',
};

function Surface({ red = false, selected = false }: { red?: boolean; selected?: boolean }) {
  const backgroundImage = selected ? GRADIENTS.selected : red ? GRADIENTS.red : GRADIENTS.default;
  const backgroundColor = selected ? '#3b151a' : red ? '#a4141d' : '#1b1b1e';
  return <View pointerEvents="none" style={[styles.fill, { backgroundColor, backgroundImage }]} />;
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', inset: 0, zIndex: -1 },
});

export default memo(Surface);
