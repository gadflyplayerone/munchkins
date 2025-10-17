import { useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link } from 'expo-router';
import { NFTCard } from '@components/NFTCard';
import { useMarketplace, selectAuction } from '@hooks/useMarketplace';

const inputPlaceholderColor = '#a688d8';

export default function MarketplaceScreen() {
  const {
    nft,
    owner,
    listedPriceSol,
    status,
    listForSale,
    purchase,
    placeBid,
    endAuction,
    resetMarketplace,
    history,
  } = useMarketplace();
  const auction = useMarketplace(selectAuction);

  const [listPrice, setListPrice] = useState(String(listedPriceSol));
  const [seller, setSeller] = useState(owner);
  const [buyer, setBuyer] = useState('WalletBuyer');
  const [bidder, setBidder] = useState('BidderWallet');
  const [bidAmount, setBidAmount] = useState(
    String(Math.max(auction.highestBid + 0.05, listedPriceSol)),
  );

  useEffect(() => {
    setSeller(owner);
  }, [owner]);

  useEffect(() => {
    setListPrice(String(listedPriceSol));
  }, [listedPriceSol]);

  useEffect(() => {
    setBidAmount(String(Math.max(auction.highestBid + 0.05, listedPriceSol)));
  }, [auction.highestBid, listedPriceSol]);

  const formatPrice = (sol: number) => `${sol.toFixed(2)} ◎`;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <NFTCard nft={nft} owner={owner} priceLabel={`Current list: ${formatPrice(listedPriceSol)}`} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sell / List</Text>
          <View style={styles.row}>
            <TextInput
              placeholder="List price (SOL)"
              placeholderTextColor={inputPlaceholderColor}
              style={styles.input}
              keyboardType="numeric"
              value={listPrice}
              onChangeText={setListPrice}
            />
            <TextInput
              placeholder="Seller wallet"
              placeholderTextColor={inputPlaceholderColor}
              style={styles.input}
              value={seller}
              onChangeText={setSeller}
            />
          </View>
          <Pressable
            style={styles.button}
            onPress={() => listForSale(Number(listPrice || listedPriceSol), seller)}
          >
            <Text style={styles.buttonText}>
              {status === 'listed' ? 'Update Listing' : 'Create Listing'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Buy Instantly</Text>
          <View style={styles.row}>
            <TextInput
              placeholder="Buyer wallet"
              placeholderTextColor={inputPlaceholderColor}
              style={styles.input}
              value={buyer}
              onChangeText={setBuyer}
            />
          </View>
          <Pressable style={styles.button} onPress={() => purchase(buyer)}>
            <Text style={styles.buttonText}>Buy for {formatPrice(listedPriceSol)}</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Auction</Text>
          <View style={styles.row}>
            <TextInput
              placeholder="Bidder wallet"
              placeholderTextColor={inputPlaceholderColor}
              style={styles.input}
              value={bidder}
              onChangeText={setBidder}
            />
            <TextInput
              placeholder="Bid (SOL)"
              placeholderTextColor={inputPlaceholderColor}
              style={styles.input}
              keyboardType="numeric"
              value={bidAmount}
              onChangeText={setBidAmount}
            />
          </View>
          <Pressable style={styles.button} onPress={() => placeBid(bidder, Number(bidAmount))}>
            <Text style={styles.buttonText}>
              {auction.active ? 'Raise Bid' : 'Start Auction'} ({formatPrice(auction.highestBid)})
            </Text>
          </Pressable>
          {auction.active && (
            <Pressable style={[styles.button, styles.secondary]} onPress={endAuction}>
              <Text style={styles.buttonText}>End Auction</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chatbot</Text>
          <Link href={{ pathname: '/chat', params: { nftId: nft.id } }} asChild>
            <Pressable style={styles.button}>
              <Text style={styles.buttonText}>Open Memory Chat</Text>
            </Pressable>
          </Link>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Activity</Text>
          {history
            .slice()
            .reverse()
            .map((event) => (
              <View key={event.id} style={styles.event}>
                <Text style={styles.eventTitle}>{event.type.replace('_', ' ')}</Text>
                <Text style={styles.eventMeta}>{new Date(event.at).toLocaleString()}</Text>
                {event.payload && (
                  <Text style={styles.eventPayload}>
                    {JSON.stringify(event.payload, null, 2)}
                  </Text>
                )}
              </View>
            ))}
        </View>

        <Pressable style={[styles.button, styles.secondary]} onPress={resetMarketplace}>
          <Text style={styles.buttonText}>Reset Demo State</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#050505',
  },
  scroll: {
    padding: 20,
    gap: 24,
  },
  section: {
    backgroundColor: '#100620',
    borderRadius: 24,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.3)',
  },
  sectionTitle: {
    color: '#fdfdfd',
    fontSize: 18,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  input: {
    flexGrow: 1,
    minWidth: '48%',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(208,180,255,0.4)',
    color: '#fdfdfd',
    backgroundColor: 'rgba(15,6,28,0.9)',
  },
  button: {
    backgroundColor: '#7c3aed',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  secondary: {
    backgroundColor: '#312e81',
  },
  buttonText: {
    color: '#fdfdfd',
    fontWeight: '700',
    fontSize: 16,
  },
  event: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(124,58,237,0.3)',
    padding: 12,
    gap: 4,
  },
  eventTitle: {
    color: '#fdfdfd',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  eventMeta: {
    color: '#a688d8',
    fontSize: 12,
  },
  eventPayload: {
    color: '#e0dcff',
    fontFamily: 'Courier',
    fontSize: 12,
  },
});
