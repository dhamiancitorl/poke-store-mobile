import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Creamos el contexto
export const CartContext = createContext({ cart: [] });

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const loadStoredCart = async() => {
        try { 
        const storedCart = await AsyncStorage.getItem('@pokemon_cart_items');
        if (storedCart) {
          setCartItems(JSON.parse(storedCart));
        }
      } catch (error) {
        console.error("Error al cargar el carrito de AsyncStorage:", error);
      }
    };
    loadStoredCart();
    }, []);

const updateCart = async (newItems) => {
    setCartItems(newItems);
    try {
      await AsyncStorage.setItem('@pokemon_cart_items', JSON.stringify(newItems));
    } catch (error) {
      console.error("Error al guardar el carrito en AsyncStorage:", error);
    }
  };


  // Agregar item al carrito
  function addItem(item, quantity) {
    // Clonamos de forma 100% compatible con React Native
    const newCartItems = JSON.parse(JSON.stringify(cartItems))
    const itemExists = newCartItems.find((prod) => prod.id === item.id);

    if (itemExists) {
      itemExists.quantity += quantity;
    } else {
      newCartItems.push({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        sprites: item.sprites,
        quantity,
      });
    }

    updateCart(newCartItems);
  }

  // Eliminar un item específico
  function removeItem(id) {
    const newCartItems = cartItems.filter((item) => item.id !== id);
    updateCart(newCartItems);
  }

  // Vaciar carrito
  function clearCart() {
    updateCart([]);
  }

  // Contar cantidad total de productos
  function countItemsInCart() {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  // Calcular precio total
  function getTotalPrice() {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  return (
    <CartContext.Provider
      value={{
        cart: cartItems,
        addItem,
        removeItem,
        clearCart,
        countItemsInCart,
        getTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
