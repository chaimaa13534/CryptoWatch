import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, FlatList, TouchableOpacity,
  ActivityIndicator, SafeAreaView, Alert, TextInput, Button
} from 'react-native';


import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';


const FAVORITES_KEY = '@my_favorites_ids';

export default function App() {

  const [users, setUsers] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  

  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [newUserName, setNewUserName] = useState('');

  
  useEffect(() => {
    loadData();
  }, []);

 
  const loadData = async () => {
    setIsLoading(true);
    try {
    
      const response = await axios.get('https://jsonplaceholder.typicode.com/users');
      setUsers(response.data);

 
      const storedFavs = await AsyncStorage.getItem(FAVORITES_KEY);
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs));
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de charger les données");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = async (userId) => {
    try {
      let newFavorites;
      if (favorites.includes(userId)) {
        newFavorites = favorites.filter(id => id !== userId);
      } else {
        newFavorites = [...favorites, userId];
      }

      setFavorites(newFavorites);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    } catch (error) {
      console.error("Erreur de sauvegarde", error);
    }
  };

 
  const clearFavorites = async () => {
    Alert.alert(
      "Confirmer",
      "Voulez-vous vraiment effacer tous vos favoris ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Effacer",
          style: "destructive",
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(FAVORITES_KEY);
              setFavorites([]);
              Alert.alert("Succès", "Liste de favoris vidée.");
            } catch (e) {
              Alert.alert("Erreur", "Impossible de vider le stockage");
            }
          }
        }
      ]
    );
  };

  const handleAddUser = async () => {
    if (!newUserName.trim()) {
      Alert.alert("Attention", "Le champ nom est vide.");
      return;
    }

    try {
    
      const response = await axios.post('https://jsonplaceholder.typicode.com/users', {
        name: newUserName,
        email: `${newUserName.toLowerCase().replace(' ')}@example.com` 
      });

      
      const newUser = { ...response.data, id: response.data.id || Date.now() }; 
      setUsers([...users, newUser]);
      
      setNewUserName(''); // Reset input
      Alert.alert("Succès", "Utilisateur ajouté !");
    } catch (error) {
      Alert.alert("Erreur", "Échec de l'ajout");
      console.error(error);
    }
  };

 
  const displayedUsers = showOnlyFavorites
    ? users.filter(user => favorites.includes(user.id))
    : users;

  const renderItem = ({ item }) => {
    const isFav = favorites.includes(item.id);

    return (
      <View style={styles.card}>
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.email}>{item.email}</Text>
        </View>

        <TouchableOpacity
          onPress={() => toggleFavorite(item.id)}
          style={[styles.favButton, isFav ? styles.favActive : styles.favInactive]}
        >
          <Text style={styles.favText}>{isFav ? "★" : "☆"}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      
  
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Mon Répertoire API</Text>
        
     
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nouvel utilisateur..."
            value={newUserName}
            onChangeText={setNewUserName}
          />
          <TouchableOpacity onPress={handleAddUser} style={styles.addButton}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>


        <View style={styles.controlsRow}>
          <TouchableOpacity 
            onPress={() => setShowOnlyFavorites(!showOnlyFavorites)}
            style={styles.controlButton}
          >
            <Text style={styles.controlText}>
              {showOnlyFavorites ? "Afficher Tout" : "Favoris Seulement"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={clearFavorites}
            style={[styles.controlButton, styles.dangerButton]}
          >
            <Text style={styles.controlText}>Effacer Favoris</Text>
          </TouchableOpacity>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text>Chargement des contacts...</Text>
        </View>
      ) : (
        <FlatList
          data={displayedUsers} // 🆕 Utilisation de la liste filtrée
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        
          ListEmptyComponent={<Text style={styles.emptyText}>Aucun contact à afficher.</Text>}
        />
      )}
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', paddingTop: 40 },
  

  headerContainer: { paddingHorizontal: 16, paddingBottom: 10 },
  header: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 15 },
  

  inputContainer: { flexDirection: 'row', marginBottom: 10 },
  input: { 
    flex: 1, 
    backgroundColor: 'white', 
    borderColor: '#ddd', 
    borderWidth: 1, 
    paddingHorizontal: 10, 
    borderRadius: 5, 
    height: 40 
  },
  addButton: { 
    backgroundColor: '#007bff', 
    justifyContent: 'center', 
    alignItems: 'center', 
    paddingHorizontal: 15, 
    marginLeft: 10, 
    borderRadius: 5 
  },
  addButtonText: { color: 'white', fontSize: 20, fontWeight: 'bold' },


  controlsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  controlButton: { 
    flex: 1, 
    backgroundColor: '#e0e0e0', 
    paddingVertical: 8, 
    borderRadius: 5, 
    alignItems: 'center', 
    marginHorizontal: 4 
  },
  dangerButton: { backgroundColor: '#ffcccc' },
  controlText: { fontSize: 12, fontWeight: '600', color: '#333' },


  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { paddingHorizontal: 16 },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#999', fontStyle: 'italic' },

  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  name: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  email: { fontSize: 14, color: '#666', marginTop: 4 },
  

  favButton: { padding: 10, borderRadius: 20 },
  favActive: { backgroundColor: '#fff3cd' },
  favInactive: { backgroundColor: '#f0f0f0' },
  favText: { fontSize: 24, color: '#f1c40f' },
});