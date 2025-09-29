import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  FlatList,
  Linking,
  RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  getLeadsByCustomer, 
  deleteCustomer, 
  deleteLead,
  updateLead 
} from '../utils/dataHelper';

const CustomerDetailsScreen = ({ route, navigation }) => {
  const { customer } = route.params;
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadCustomerLeads = useCallback(async () => {
    setLoading(true);
    try {
      const customerLeads = await getLeadsByCustomer(customer.id);
      setLeads(customerLeads);
    } catch (error) {
      Alert.alert('Error', 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, [customer.id]);

  useEffect(() => {
    loadCustomerLeads();
  }, [loadCustomerLeads]);

  const handleCall = (phoneNumber) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleEmail = (email) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleDeleteCustomer = () => {
    Alert.alert(
      'Delete Customer',
      `Are you sure you want to delete ${customer.name}? This will also delete all associated leads.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await deleteCustomer(customer.id);
              if (result.success) {
                Alert.alert('Success', 'Customer deleted', [
                  { text: 'OK', onPress: () => navigation.goBack() }
                ]);
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete customer');
            }
          }
        }
      ]
    );
  };

  const handleDeleteLead = (lead) => {
    Alert.alert(
      'Delete Lead',
      `Are you sure you want to delete "${lead.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await deleteLead(lead.id);
              if (result.success) {
                loadCustomerLeads(); 
                Alert.alert('Success', 'Lead deleted');
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete lead');
            }
          }
        }
      ]
    );
  };

  const navigateToEditCustomer = () => {
    navigation.navigate('Customers', { editCustomer: customer });
  };

  const navigateToAddLead = () => {
    navigation.navigate('AddLead', { customerId: customer.id });
  };

  const navigateToLeadDetails = (lead) => {
    navigation.navigate('LeadDetails', { lead, customer });
  };

  const getStatusColor = (status) => {
    const colors = {
      'New': '#4CAF50',
      'Contacted': '#2196F3',
      'Qualified': '#FF9800',
      'Proposal Sent': '#9C27B0',
      'Negotiation': '#FF5722',
      'Converted': '#4CAF50',
      'Lost': '#F44336'
    };
    return colors[status] || '#757575';
  };

  const LeadCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.leadCard}
      onPress={() => navigateToLeadDetails(item)}
    >
      <View style={styles.leadHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.leadTitle}>{item.title}</Text>
          <View style={styles.statusContainer}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>
        </View>
        <View style={styles.leadActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#F44336' }]}
            onPress={() => handleDeleteLead(item)}
          >
            <MaterialCommunityIcons name="delete" size={16} color="white" />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.leadDetails}>
        <View style={styles.leadDetailRow}>
          <MaterialCommunityIcons name="currency-inr" size={16} color="#666" />
          <Text style={styles.leadDetailText}>₹{item.value || '0'}</Text>
        </View>
        <View style={styles.leadDetailRow}>
          <MaterialCommunityIcons name="calendar" size={16} color="#666" />
          <Text style={styles.leadDetailText}>
            {new Date(item.nextDueDate).toLocaleDateString()}
          </Text>
        </View>
        {item.product && (
          <View style={styles.leadDetailRow}>
            <MaterialCommunityIcons name="package-variant" size={16} color="#666" />
            <Text style={styles.leadDetailText}>{item.product}</Text>
          </View>
        )}
      </View>
      
      {item.remarks && (
        <Text style={styles.leadRemarks} numberOfLines={2}>{item.remarks}</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Customer Details</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerActionButton}
            onPress={navigateToEditCustomer}
          >
            <MaterialCommunityIcons name="pencil" size={24} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerActionButton}
            onPress={handleDeleteCustomer}
          >
            <MaterialCommunityIcons name="delete" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadCustomerLeads} />
        }
      >
        <View style={styles.customerCard}>
          <View style={styles.customerHeader}>
            <View style={styles.customerAvatar}>
              <MaterialCommunityIcons name="account" size={40} color="#E53E3E" />
            </View>
            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>{customer.name}</Text>
              <Text style={styles.customerCompany}>{customer.company}</Text>
              <Text style={styles.customerLocation}>{customer.location}</Text>
            </View>
          </View>
          
          <View style={styles.contactActions}>
            <TouchableOpacity
              style={[styles.contactButton, { backgroundColor: '#4CAF50' }]}
              onPress={() => handleCall(customer.phone)}
            >
              <MaterialCommunityIcons name="phone" size={20} color="white" />
              <Text style={styles.contactButtonText}>Call</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.contactButton, { backgroundColor: '#2196F3' }]}
              onPress={() => handleEmail(customer.email)}
            >
              <MaterialCommunityIcons name="email" size={20} color="white" />
              <Text style={styles.contactButtonText}>Email</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.customerDetails}>
            <View style={styles.detailRow}>
              <MaterialCommunityIcons name="email" size={20} color="#666" />
              <Text style={styles.detailText}>{customer.email}</Text>
            </View>
            <View style={styles.detailRow}>
              <MaterialCommunityIcons name="phone" size={20} color="#666" />
              <Text style={styles.detailText}>{customer.phone}</Text>
            </View>
            <View style={styles.detailRow}>
              <MaterialCommunityIcons name="map-marker" size={20} color="#666" />
              <Text style={styles.detailText}>{customer.location}</Text>
            </View>
            <View style={styles.detailRow}>
              <MaterialCommunityIcons name="calendar" size={20} color="#666" />
              <Text style={styles.detailText}>
                Created: {new Date(customer.createdAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.leadsSection}>
          <View style={styles.leadsHeader}>
            <Text style={styles.sectionTitle}>
              Leads ({leads.length})
            </Text>
            <TouchableOpacity
              style={styles.addLeadButton}
              onPress={navigateToAddLead}
            >
              <MaterialCommunityIcons name="plus" size={20} color="white" />
              <Text style={styles.addLeadButtonText}>Add Lead</Text>
            </TouchableOpacity>
          </View>
          
          {leads.length > 0 ? (
            <FlatList
              data={leads}
              keyExtractor={(item) => item.id.toString()}
              renderItem={LeadCard}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.noLeadsContainer}>
              <MaterialCommunityIcons name="clipboard-outline" size={60} color="#ccc" />
              <Text style={styles.noLeadsText}>No leads found</Text>
              <Text style={styles.noLeadsSubText}>Add a lead to get started</Text>
              <TouchableOpacity
                style={styles.emptyStateButton}
                onPress={navigateToAddLead}
              >
                <Text style={styles.emptyStateButtonText}>Add First Lead</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#E53E3E',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    flex: 1,
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
  },
  headerActionButton: {
    marginLeft: 16,
  },
  scrollView: {
    flex: 1,
  },
  customerCard: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    elevation: 3,
  },
  customerHeader: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  customerAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  customerInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  customerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  customerCompany: {
    fontSize: 16,
    color: '#E53E3E',
    fontWeight: '500',
    marginBottom: 4,
  },
  customerLocation: {
    fontSize: 14,
    color: '#666',
  },
  contactActions: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  contactButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  customerDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  leadsSection: {
    margin: 16,
  },
  leadsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  addLeadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E53E3E',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addLeadButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 4,
  },
  leadCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  leadTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  leadActions: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  leadDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  leadDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  leadDetailText: {
    marginLeft: 4,
    fontSize: 14,
    color: '#666',
  },
  leadRemarks: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  noLeadsContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    elevation: 2,
  },
  noLeadsText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    fontWeight: '500',
  },
  noLeadsSubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  emptyStateButton: {
    backgroundColor: '#E53E3E',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  emptyStateButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default CustomerDetailsScreen;