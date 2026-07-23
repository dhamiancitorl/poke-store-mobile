import React, { useState, useEffect, useContext } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  ScrollView, 
  TouchableOpacity, 
  Alert 
} from 'react-native';
import { Image } from 'expo-image';

import { getPokemonById } from '../services/pokeApi';
import { CartContext } from '../context/CartContext';

// 1. Definimos las propiedades (Props) que recibirá del Catálogo
interface DetailProps {
  pokemonId: number;
  onClose: () => void;
}

export default function DetailScreen({ pokemonId, onClose }: DetailProps) {
  const { addItem } = useContext(CartContext) as any;

  const [pokemon, setPokemon] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [quantity, setQuantity] = useState<number>(1);

  // 2. Traemos el Pokémon usando el 'pokemonId' que nos pasaron por props
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const data = await getPokemonById(pokemonId);
        setPokemon(data);
      } catch (error: any) {
        console.error('Error al obtener pokemon:', error);
        Alert.alert(
          'Pokémon no encontrado',
          'El Pokémon que buscas no existe o está fuera del límite de Kanto (1-151).',
          [{ text: 'Volver', onPress: onClose }]
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [pokemonId]);

  const handleAddToCart = () => {
    if (!pokemon) return;

    if (pokemon.stock <= 0) {
      Alert.alert('Sin stock', 'Este Pokémon no tiene stock disponible.');
      return;
    }

    if (quantity > pokemon.stock) {
      Alert.alert('Error', `Solo hay ${pokemon.stock} unidades disponibles.`);
      return;
    }

    addItem({
      id: pokemon.id,
      name: pokemon.name,
      price: pokemon.price,
      image: pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default,
      sprites: pokemon.sprites
    }, quantity);

    Alert.alert(
      '¡Agregado!',
      `${pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)} se agregó al carrito (${quantity} un.).`,
      [{ text: 'Aceptar' }]
    );
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#F59E0B" />
        <Text style={styles.loaderText}>Cargando detalles...</Text>
      </View>
    );
  }

  if (!pokemon) {
    return (
      <View style={styles.loaderContainer}>
        <Text style={styles.loaderText}>No se pudo cargar la información.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 3. Al presionar Volver, llamamos a la función onClose para cerrar */}
      <TouchableOpacity style={styles.backButton} onPress={onClose}>
        <Text style={styles.backButtonText}>← Volver</Text>
      </TouchableOpacity>

      <Image 
        source={{ uri: pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default }} 
        style={styles.pokemonImage} 
      />

      <Text style={styles.name}>
        {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
      </Text>
      <Text style={styles.pokemonId}>#{String(pokemon.id).padStart(3, '0')}</Text>

      <View style={[styles.rarityBadge, styles[`rarity-${pokemon.rarity}` as any] || styles.rarityDefault]}>
        <Text style={styles.rarityText}>{pokemon.rarity.toUpperCase()}</Text>
      </View>

      <View style={styles.typesContainer}>
        {pokemon.types.map((t: any) => (
          <View key={t.type.name} style={[styles.typeBadge, styles[`type-${t.type.name}` as any] || styles.typeDefault]}>
            <Text style={styles.typeText}>{t.type.name.toUpperCase()}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Estadísticas (Stats)</Text>
        {pokemon.stats.map((s: any) => (
          <View key={s.stat.name} style={styles.statRow}>
            <Text style={styles.statLabel}>
              {s.stat.name.replace('-', ' ').toUpperCase()}: {s.base_stat}
            </Text>
            <View style={styles.statBarBackground}>
              <View style={[styles.statBarFill, { width: `${Math.min(100, (s.base_stat / 255) * 100)}%` }]} />
            </View>
          </View>
        ))}
      </View>

      <View style={styles.priceSection}>
        <Text style={styles.priceLabel}>Precio</Text>
        <Text style={styles.price}>${pokemon.price}</Text>
        <Text style={styles.stock}>Stock disponible: {pokemon.stock}</Text>

        {pokemon.isSellable ? (
          <View style={styles.actionContainer}>
            <View style={styles.quantitySelector}>
              <TouchableOpacity 
                style={styles.quantityBtn} 
                onPress={() => setQuantity(q => Math.max(1, q - 1))}
              >
                <Text style={styles.quantityBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.quantityText}>{quantity}</Text>
              <TouchableOpacity 
                style={styles.quantityBtn} 
                onPress={() => setQuantity(q => Math.min(pokemon.stock, q + 1))}
              >
                <Text style={styles.quantityBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.buyButton} onPress={handleAddToCart}>
              <Text style={styles.buyButtonText}>Agregar al Carrito</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.outOfStockContainer}>
            <Text style={styles.outOfStockText}>No disponible para la venta</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create<any>({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  content: {
    padding: 20,
    alignItems: 'center',
    paddingBottom: 40,
    paddingTop: 50, // Agregado padding para emuladores con notch
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111827',
  },
  loaderText: {
    color: '#9CA3AF',
    marginTop: 12,
    fontSize: 16,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#374151',
    borderRadius: 8,
    marginBottom: 16,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  pokemonImage: {
    width: 200,
    height: 200,
    marginBottom: 16,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  pokemonId: {
    fontSize: 16,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  rarityBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  rarityText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  rarityDefault: { backgroundColor: '#4B5563' },
  'rarity-common': { backgroundColor: '#10B981' },
  'rarity-rare': { backgroundColor: '#3B82F6' },
  'rarity-legendary': { backgroundColor: '#F59E0B' },
  typesContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  typeDefault: { backgroundColor: '#6B7280' },
  'type-fire': { backgroundColor: '#EF4444' },
  'type-water': { backgroundColor: '#3B82F6' },
  'type-grass': { backgroundColor: '#10B981' },
  'type-electric': { backgroundColor: '#F59E0B' },
  section: {
    width: '100%',
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  statRow: {
    marginBottom: 10,
  },
  statLabel: {
    color: '#D1D5DB',
    fontSize: 12,
    marginBottom: 4,
  },
  statBarBackground: {
    height: 8,
    backgroundColor: '#374151',
    borderRadius: 4,
    overflow: 'hidden',
  },
  statBarFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
  },
  priceSection: {
    width: '100%',
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  priceLabel: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  price: {
    color: '#F59E0B',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  stock: {
    color: '#10B981',
    fontSize: 14,
    marginBottom: 16,
  },
  actionContainer: {
    width: '100%',
    gap: 12,
  },
  quantitySelector: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4B5563',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
  },
  quantityBtn: {
    backgroundColor: '#374151',
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityBtnText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  quantityText: {
    color: '#FFFFFF',
    width: 50,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buyButton: {
    backgroundColor: '#F59E0B',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buyButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: 'bold',
  },
  outOfStockContainer: {
    width: '100%',
    height: 48,
    backgroundColor: '#374151',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outOfStockText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
