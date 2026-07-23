import React, { useContext, useState } from 'react';
import { pokemonStockService } from '@/services/pokemonStockService';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  TextInput, 
  Alert, 
  ScrollView 
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';

import { CartContext } from '../context/CartContext';
import { createBuyOrder } from '../data/FirestoreServices';

export default function CartScreen() {
  const router = useRouter();
  const { cart, addItem, removeItem, clearCart, getTotalPrice } = useContext(CartContext) as any;

  // Estados del formulario de checkout
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modificar cantidades de forma segura
  const handleIncrease = (item: any) => {
    // Si tiene stock suficiente, permitimos agregar uno más
    addItem(item, 1);
  };

  const handleDecrease = (item: any) => {
    if (item.quantity === 1) {
      // Si tiene solo 1, al restar lo eliminamos del carrito
      removeItem(item.id);
    } else {
      addItem(item, -1);
    }
  };

  // Finalizar Compra y registrar en Firestore
  const handleCheckout = async () => {
    if (!name || !email || !phone) {
      Alert.alert('Campos incompletos', 'Por favor completa tus datos para finalizar la compra.');
      return;
    }

    try {
      setIsSubmitting(true);

      // Armamos el objeto de orden idéntico a tu versión web
      const orderData = {
        buyer: { name, email, phone },
        items: cart.map((item: any) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        total: getTotalPrice(),
        date: new Date().toISOString(),
      };

      // Guardamos en Firebase Firestore usando el servicio importado
      const docRef = await createBuyOrder(orderData);

      // Restamos el stock
      for (const item of cart) {
        await pokemonStockService.decreaseStock(item.id, item.quantity);
      }

      // Limpiamos el carrito local
      clearCart();
      
      // Limpiamos el formulario
      setName('');
      setEmail('');
      setPhone('');

      Alert.alert(
        '¡Compra Exitosa! 🎉',
        `Tu orden ha sido registrada con el ID:\n${docRef.id}\n\n¡Gracias por tu compra!`
      );
    } catch (error) {
      console.error('Error al registrar la orden:', error);
      Alert.alert('Error', 'No se pudo procesar tu compra. Revisa tu conexión.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderCartItem = ({ item }: { item: any }) => (
    <View style={styles.itemCard}>
      <Image source={{ uri: item.image }} style={styles.itemImage} />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>
          {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
        </Text>
        <Text style={styles.itemPrice}>${item.price} x {item.quantity}</Text>
        <Text style={styles.itemSubtotal}>Subtotal: ${item.price * item.quantity}</Text>
      </View>

      {/* Controladores de cantidad */}
      <View style={styles.quantityContainer}>
        <TouchableOpacity style={styles.quantityBtn} onPress={() => handleDecrease(item)}>
          <Text style={styles.quantityBtnText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.quantityText}>{item.quantity}</Text>
        <TouchableOpacity style={styles.quantityBtn} onPress={() => handleIncrease(item)}>
          <Text style={styles.quantityBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Botón eliminar */}
      <TouchableOpacity style={styles.removeBtn} onPress={() => removeItem(item.id)}>
        <Text style={styles.removeBtnText}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );

  // Si el carrito está vacío, mostramos pantalla vacía
  if (cart.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Tu carrito está vacío 🛒</Text>
        <Text style={styles.emptySubtitle}>¡Ve al catálogo y elige a tus Pokémon!</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.headerTitle}>Tu Carrito 🛒</Text>

      {/* Lista de productos (usamos FlatList con scroll inhabilitado porque está dentro de ScrollView) */}
      <FlatList
        data={cart}
        renderItem={renderCartItem}
        keyExtractor={(item) => String(item.id)}
        scrollEnabled={false}
        contentContainerStyle={styles.listContainer}
      />

      {/* Total */}
      <View style={styles.totalContainer}>
        <Text style={styles.totalLabel}>Total a Pagar:</Text>
        <Text style={styles.totalPrice}>${getTotalPrice()}</Text>
      </View>

      {/* Formulario de Checkout */}
      <View style={styles.checkoutForm}>
        <Text style={styles.formTitle}>Datos del Comprador</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Nombre completo"
          placeholderTextColor="#a0a0a0"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#a0a0a0"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Teléfono"
          placeholderTextColor="#a0a0a0"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        <TouchableOpacity 
          style={styles.buyButton} 
          onPress={handleCheckout}
          disabled={isSubmitting}
        >
          <Text style={styles.buyButtonText}>
            {isSubmitting ? 'Procesando...' : 'Finalizar Compra'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.clearButton} onPress={clearCart}>
          <Text style={styles.clearButtonText}>Vaciar Carrito</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 50,
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F59E0B',
    textAlign: 'center',
    marginBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111827',
    padding: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  listContainer: {
    gap: 12,
    marginBottom: 20,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  itemImage: {
    width: 60,
    height: 60,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 10,
  },
  itemName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemPrice: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  itemSubtotal: {
    color: '#F59E0B',
    fontSize: 14,
    fontWeight: '500',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4B5563',
    borderRadius: 6,
    marginRight: 10,
  },
  quantityBtn: {
    backgroundColor: '#374151',
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  quantityText: {
    color: '#FFFFFF',
    width: 30,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  removeBtn: {
    padding: 8,
  },
  removeBtnText: {
    fontSize: 18,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#1F2937',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  totalLabel: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalPrice: {
    color: '#F59E0B',
    fontSize: 20,
    fontWeight: 'bold',
  },
  checkoutForm: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    gap: 16,
  },
  formTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  input: {
    width: '100%',
    height: 48,
    backgroundColor: '#374151',
    borderRadius: 8,
    paddingHorizontal: 16,
    color: '#FFFFFF',
    fontSize: 16,
  },
  buyButton: {
    backgroundColor: '#F59E0B',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  buyButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: 'bold',
  },
  clearButton: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  clearButtonText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '500',
  },
});
