import React, { useState, useEffect, useContext } from 'react';
import DetailScreen from './detail';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  ScrollView, 
  Alert
} from 'react-native';
import { Image } from 'expo-image'; // Librería de Expo optimizada para imágenes con caché
import { useRouter, useNavigation} from 'expo-router'; // Para la navegación entre pantallas

import { getAllPokemon, getPokemonByType, getPokemonTypes } from '../services/pokeApi';
import { pokemonStockService } from '../services/pokemonStockService';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '@/context/AuthContext';

export default function CatalogScreen() {
  const router = useRouter();
  const navigation = useNavigation() as any;
  const { addItem } = useContext(CartContext) as any;
  const { logout } = useContext(AuthContext) as any;
  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(null);
  const [pokemons, setPokemons] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingList, setLoadingList] = useState<boolean>(false);
  

  // 1. Carga inicial: Cargar el stock de Firestore y los tipos de Pokémon
  useEffect(() => {
    const initCatalog = async () => {
      try {
        setLoading(true);
        // Carga en caché local los datos de stock de Firestore
        await pokemonStockService.loadPremiumPokemon();
        
        // Trae los tipos de Pokémon de la PokeAPI
        const fetchedTypes = await getPokemonTypes();
        setTypes([{ name: 'all' }, ...fetchedTypes]);

        // Carga la lista inicial de pokémon (primeros 20)
        const initialPokemons = await getAllPokemon(0, 20);
        setPokemons(initialPokemons);
      } catch (error) {
        console.error('Error al inicializar el catálogo:', error);
      } finally {
        setLoading(false);
      }
    };

    initCatalog();
  }, []);

    // ⚡ Recargar el stock y la UI cada vez que el usuario vuelve a esta pestaña
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', async () => {
      try {
        // 1. Traemos el stock actualizado de Firestore
        await pokemonStockService.loadPremiumPokemon();
        
        // 2. Re-filtramos para actualizar la lista en pantalla con el nuevo stock
        if (selectedType === 'all') {
          const data = await getAllPokemon(0, 20);
          setPokemons(data);
        } else {
          const data = await getPokemonByType(selectedType);
          setPokemons(data);
        }
      } catch (error) {
        console.error("Error al actualizar stock al enfocar pantalla:", error);
      }
    });

    return unsubscribe;
  }, [navigation, selectedType]);

  // 2. Filtrado por Tipo
  const handleTypeSelect = async (typeName: string) => {
    setSelectedType(typeName);
    setLoadingList(true);
    try {
      if (typeName === 'all') {
        const data = await getAllPokemon(0, 20);
        setPokemons(data);
      } else {
        const data = await getPokemonByType(typeName);
        setPokemons(data);
      }
    } catch (error) {
      console.error('Error al filtrar por tipo:', error);
    } finally {
      setLoadingList(false);
    }
  };

  // Renders de los items de la lista
    const renderPokemonItem = ({ item }: { item: any }) => {
    const isSellable = item.isSellable;

    return (
      <View style={styles.card}>
        {/* Zona táctil exclusiva para ir al detalle */}
        <TouchableOpacity 
          style={styles.detailTouchable}
          onPress={() => setSelectedPokemonId(item.id)
          }
        >
          <Image 
            source={{ uri: item.sprites.other['official-artwork'].front_default || item.sprites.front_default }} 
            style={styles.pokemonImage} 
          />
          <Text style={styles.pokemonName}>
            {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
          </Text>
          <Text style={styles.pokemonId}>#{String(item.id).padStart(3, '0')}</Text>
        </TouchableOpacity>

        <View style={styles.priceContainer}>
          {isSellable ? (
            <>
              <Text style={styles.price}>${item.price}</Text>
              <Text style={styles.stock}>Stock: {item.stock}</Text>
            </>
          ) : (
            <Text style={styles.notAvailable}>Fuera de catálogo</Text>
          )}
        </View>

        {isSellable && (
          /* Zona táctil exclusiva para agregar al carrito */
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => {
              addItem({
                id: item.id,
                name: item.name,
                price: item.price,
                image: item.sprites.other['official-artwork'].front_default || item.sprites.front_default,
                sprites: item.sprites
              }, 1);
               Alert.alert(
                '¡Agregado!', 
                `${item.name.charAt(0).toUpperCase() + item.name.slice(1)} se agregó al carrito.`
              );
            }}
          >
            <Text style={styles.addButtonText}>Agregar</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };


  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#F59E0B" />
        <Text style={styles.loaderText}>Cargando Pokémon y Stock...</Text>
      </View>
    );
  }
  if (selectedPokemonId !== null) {
    return (
      <DetailScreen 
        pokemonId={selectedPokemonId} 
        onClose={() => setSelectedPokemonId(null)} 
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>Catálogo Pokémon ⚡</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Salir 🚪</Text>
        </TouchableOpacity>
      </View>

      {/* Selector de Filtros Horizontal */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollTypes}>
          {types.map((type) => (
            <TouchableOpacity
              key={type.name}
              style={[
                styles.typeButton,
                selectedType === type.name && styles.typeButtonActive
              ]}
              onPress={() => handleTypeSelect(type.name)}
            >
              <Text style={[
                styles.typeButtonText,
                selectedType === type.name && styles.typeButtonTextActive
              ]}>
                {type.name.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Grilla de Pokémon */}
      {loadingList ? (
        <View style={styles.listLoader}>
          <ActivityIndicator size="large" color="#F59E0B" />
        </View>
      ) : (
        <FlatList
          data={pokemons}
          renderItem={renderPokemonItem}
          keyExtractor={(item) => String(item.id)}
          numColumns={2} // Grilla de dos columnas
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827', // Fondo gris muy oscuro
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F59E0B',
    textAlign: 'center',
    marginBottom: 16,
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
  filterContainer: {
    height: 50,
    marginBottom: 16,
  },
  scrollTypes: {
    paddingHorizontal: 16,
    gap: 8,
  },
  typeButton: {
    paddingHorizontal: 16,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#374151',
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#F59E0B',
  },
  typeButtonText: {
    color: '#D1D5DB',
    fontSize: 12,
    fontWeight: 'bold',
  },
  typeButtonTextActive: {
    color: '#111827',
  },
  listLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 8,
    paddingBottom: 24,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  card: {
    flex: 1,
    backgroundColor: '#1F2937',
    margin: 6,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3, // Sombra para Android
  },
  detailTouchable: {
    alignItems: 'center',
    width: '100%',
  },
  pokemonImage: {
    width: 100,
    height: 100,
    marginBottom: 8,
  },
  pokemonName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  pokemonId: {
    color: '#9CA3AF',
    fontSize: 12,
    marginBottom: 8,
  },
  priceContainer: {
    alignItems: 'center',
    marginBottom: 8,
    minHeight: 36, // Asegura que las tarjetas tengan alturas similares
  },
  price: {
    color: '#F59E0B',
    fontSize: 18,
    fontWeight: 'bold',
  },
  stock: {
    color: '#10B981',
    fontSize: 11,
  },
  notAvailable: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '500',
  },
  addButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 6,
    width: '100%',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#111827',
    fontWeight: 'bold',
    fontSize: 14,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  logoutButton: {
    backgroundColor: '#374151',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  logoutText: {
    color: '#EF4444',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
