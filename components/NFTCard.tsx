import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { Nft } from '@lib/nft';

type Props = {
  nft: Nft;
  owner: string;
  priceLabel: string;
};

export function NFTCard({ nft, owner, priceLabel }: Props) {
  return (
    <LinearGradient colors={['#40135c', '#0b0416']} style={styles.container}>
      <View style={styles.imageWrapper}>
        <Image source={nft.image} style={styles.image} resizeMode="cover" />
      </View>
      <View style={styles.meta}>
        <Text style={styles.name}>{nft.name}</Text>
        <Text style={styles.owner}>Owned by {owner}</Text>
        <Text style={styles.description}>{nft.description}</Text>
        <View style={styles.traitGrid}>
          {nft.attributes.map((trait) => (
            <View key={trait.type} style={styles.traitPill}>
              <Text style={styles.traitType}>{trait.type}:</Text>
              <Text style={styles.traitValue}>{trait.value}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.price}>{priceLabel}</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 28,
    overflow: 'hidden',
    marginBottom: 24,
  },
  imageWrapper: {
    height: 260,
    backgroundColor: '#230836',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  meta: {
    padding: 16,
    gap: 8,
  },
  name: {
    color: '#fdfdfd',
    fontWeight: '700',
    fontSize: 20,
  },
  owner: {
    color: '#c9a6ff',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
  },
  description: {
    color: '#dfd8f7',
    fontSize: 14,
  },
  traitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  traitPill: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    gap: 4,
    borderColor: '#8b5cf6',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'rgba(139,92,246,0.2)',
  },
  traitType: {
    color: '#f4e9ff',
    fontWeight: '600',
    fontSize: 12,
  },
  traitValue: {
    color: '#f4e9ff',
    fontSize: 12,
  },
  price: {
    color: '#fdfdfd',
    fontSize: 18,
    fontWeight: '600',
  },
});
