import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
  Modal,
  RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { 
  getCustomers, 
  addCustomer, 
  updateCustomer, 
  deleteCustomer,
  getLocations 
} from '../utils/dataHelper';
import { Picker } from '@react-native-picker/picker';

export default function CustomersScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [customers, setCustomers] = useState([]);
  const [locations] = useState(getLocations());
  const [loading, setLoading] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [customerData, setCustomerData] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    company: '', 
    location: '' 
  });

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getCustomers();
      setCustomers(result);
    } catch (error) {
      Alert.alert('Error', 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.company.toLowerCase().includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingCustomer(null);
    setCustomerData({ name: '', email: '', phone: '', company: '', location: '' });
    setModalVisible(true);
  };

  const openEditModal = (customer) => {
    setEditingCustomer(customer);
    setCustomerData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      company: customer.company || '',
      location: customer.location || ''
    });
    setModalVisible(true);
  };

  const saveCustomer = async () => {
    if (!customerData.name || !customerData.email || !customerData.phone) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    try {
      let result;
      if (editingCustomer) {
        result = await updateCustomer(editingCustomer.id, customerData);
      } else {
        result = await addCustomer(customerData);
      }

      if (result.success) {
        setModalVisible(false);
        setCustomerData({ name: '', email: '', phone: '', company: '', location: '' });
        setEditingCustomer(null);
        loadCustomers(); 
        Alert.alert('Success', editingCustomer ? 'Customer updated' : 'Customer added');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Operation failed');
    }
  };

  const onDelete = async (customer) => {
    try {
      const result = await deleteCustomer(customer.id);
      if (result.success) {
        loadCustomers();
        Alert.alert('Success', 'Customer deleted');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Delete failed');
    }
  };

  const navigateToCustomerDetails = (customer) => {
    navigation.navigate('CustomerDetails', { customer });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Customers</Text>
        <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
          <MaterialCommunityIcons name="plus" size={24} color="white" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={24} color="#555" />
        <TextInput
          placeholder="Search customers..."
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList
        data={filteredCustomers}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadCustomers} />
        }
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.customerCard}
            onPress={() => navigateToCustomerDetails(item)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.company}>{item.company}</Text>
              <Text style={styles.email}>{item.email}</Text>
              <Text style={styles.phone}>{item.phone}</Text>
              <Text style={styles.location}>{item.location}</Text>
            </View>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: '#2196F3' }]}
                onPress={() => openEditModal(item)}
              >
                <MaterialCommunityIcons name="pencil" size={18} color="white" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: '#F44336' }]}
                onPress={() =>
                  Alert.alert(
                    'Delete Customer',
                    `Are you sure you want to delete ${item.name}?`,
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => onDelete(item) },
                    ]
                  )
                }
              >
                <MaterialCommunityIcons name="delete" size={18} color="white" />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {editingCustomer ? 'Edit Customer' : 'Add Customer'}
            </Text>

            <TextInput
              placeholder="Name *"
              style={styles.modalInput}
              value={customerData.name}
              onChangeText={(text) => setCustomerData({ ...customerData, name: text })}
            />
            <TextInput
              placeholder="Email *"
              style={styles.modalInput}
              value={customerData.email}
              onChangeText={(text) => setCustomerData({ ...customerData, email: text })}
              keyboardType="email-address"
            />
            <TextInput
              placeholder="Phone *"
              style={styles.modalInput}
              value={customerData.phone}
              onChangeText={(text) => setCustomerData({ ...customerData, phone: text })}
              keyboardType="phone-pad"
            />
            <TextInput
              placeholder="Company"
              style={styles.modalInput}
              value={customerData.company}
              onChangeText={(text) => setCustomerData({ ...customerData, company: text })}
            />
            
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={customerData.location}
                onValueChange={(itemValue) => setCustomerData({ ...customerData, location: itemValue })}
              >
                <Picker.Item label="Select Location" value="" />
                {locations.map((location) => (
                  <Picker.Item key={location} label={location} value={location} />
                ))}
              </Picker>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: '#2196F3' }]}
                onPress={saveCustomer}
              >
                <Text style={styles.modalButtonText}>{editingCustomer ? 'Save' : 'Add'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: '#F44336' }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFB', padding: 16, paddingTop: 50 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 16 
  },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: { color: 'white', fontWeight: 'bold', marginLeft: 4 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 12,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 16,
  },
  searchInput: { flex: 1, height: 42, marginLeft: 8, fontSize: 16 },
  customerCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    elevation: 3,
  },
  name: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  company: { fontSize: 14, color: '#007ACC', marginTop: 2, fontWeight: '500' },
  email: { fontSize: 14, color: '#666', marginTop: 4 },
  phone: { fontSize: 14, color: '#666', marginTop: 2 },
  location: { fontSize: 12, color: '#888', marginTop: 2 },
  buttonContainer: { flexDirection: 'row', marginLeft: 8 },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  modalBackground: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  modalContainer: { 
    width: '90%', 
    backgroundColor: 'white', 
    borderRadius: 12, 
    padding: 20,
    maxHeight: '80%'
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 16,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 12,
  },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  modalButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});