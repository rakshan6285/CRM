import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { 
  getLeads, 
  deleteLead, 
  updateLead,
  getLeadStatuses,
  getCustomers
} from '../utils/dataHelper';

export default function LeadsListScreen({ navigation }) {
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [statuses] = useState(getLeadStatuses());

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [leadsData, customersData] = await Promise.all([
        getLeads(),
        getCustomers()
      ]);

      
      const ids = leadsData.map(lead => lead.id);
      const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
      if (duplicates.length > 0) {
        console.warn('Duplicate lead IDs found:', duplicates);
      }
      
      setLeads(leadsData);
      setCustomers(customersData);
      
      const customerMap = {};
      customersData.forEach(customer => {
        customerMap[customer.id] = customer;
      });

      const leadsWithCustomer = leadsData.map(lead => ({
        ...lead,
        customer: customerMap[lead.customerId] || { name: 'Unknown Customer', company: '' }
      }));

      setFilteredLeads(leadsWithCustomer);
    } catch (error) {
      Alert.alert('Error', 'Failed to load leads');
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    let filtered = leads.map(lead => {
      const customer = customers.find(c => c.id === lead.customerId) || 
                     { name: 'Unknown Customer', company: '' };
      return { ...lead, customer };
    });

    if (search) {
      filtered = filtered.filter(lead =>
        lead.title.toLowerCase().includes(search.toLowerCase()) ||
        lead.customer.name.toLowerCase().includes(search.toLowerCase()) ||
        lead.customer.company.toLowerCase().includes(search.toLowerCase()) ||
        lead.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (statusFilter) {
      filtered = filtered.filter(lead => lead.status === statusFilter);
    }

    setFilteredLeads(filtered);
  }, [leads, customers, search, statusFilter]);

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

  const navigateToLeadDetails = (lead) => {
    navigation.navigate('LeadDetails', { lead, customer: lead.customer });
  };

  const navigateToAddLead = () => {
    navigation.navigate('AddLead');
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
                loadData();
                Alert.alert('Success', 'Lead deleted');
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete lead');
              console.error('Delete lead error:', error);
            }
          }
        }
      ]
    );
  };

  const quickUpdateStatus = async (lead, newStatus) => {
    try {
      const result = await updateLead(lead.id, { ...lead, status: newStatus });
      if (result.success) {
        loadData(); 
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update status');
      console.error('Update status error:', error);
    }
  };

  const getStatusCounts = () => {
    const counts = {};
    statuses.forEach(status => {
      counts[status] = leads.filter(lead => lead.status === status).length;
    });
    return counts;
  };

  const statusCounts = getStatusCounts();

  const LeadCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.leadCard}
      onPress={() => navigateToLeadDetails(item)}
    >
      <View style={styles.leadHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.leadTitle}>{item.title}</Text>
          <Text style={styles.customerName}>
            {item.customer.name} - {item.customer.company}
          </Text>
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

      <View style={styles.statusRow}>
        <TouchableOpacity
          style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}
          onPress={() => {
            Alert.alert(
              'Update Status',
              'Select new status:',
              statuses.map(status => ({
                text: status,
                onPress: () => quickUpdateStatus(item, status)
              }))
            );
          }}
        >
          <Text style={styles.statusText}>{item.status}</Text>
          <MaterialCommunityIcons name="chevron-down" size={16} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.leadDetails}>
        <View style={styles.leadDetailRow}>
          <MaterialCommunityIcons name="currency-inr" size={16} color="#666" />
          <Text style={styles.leadDetailText}>₹{item.value || '0'}</Text>
        </View>
        <View style={styles.leadDetailRow}>
          <MaterialCommunityIcons name="calendar" size={16} color="#666" />
          <Text style={styles.leadDetailText}>
            Due: {new Date(item.nextDueDate).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.leadDetailRow}>
          <MaterialCommunityIcons name="email" size={16} color="#666" />
          <Text style={styles.leadDetailText}>{item.email}</Text>
        </View>
        {item.product && (
          <View style={styles.leadDetailRow}>
            <MaterialCommunityIcons name="package-variant" size={16} color="#666" />
            <Text style={styles.leadDetailText}>{item.product}</Text>
          </View>
        )}
      </View>

      {item.remarks && (
        <Text style={styles.leadRemarks} numberOfLines={2}>
          {item.remarks}
        </Text>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>All Leads ({filteredLeads.length})</Text>
        <TouchableOpacity style={styles.addButton} onPress={navigateToAddLead}>
          <MaterialCommunityIcons name="plus" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.statusSummary}>
        <Text style={styles.summaryTitle}>Status Overview</Text>
        <View style={styles.statusChips}>
          {statuses.map(status => (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusChip,
                { backgroundColor: getStatusColor(status) },
                statusFilter === status && styles.selectedChip
              ]}
              onPress={() => setStatusFilter(statusFilter === status ? '' : status)}
            >
              <Text style={styles.statusChipText}>
                {status} ({statusCounts[status] || 0})
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={24} color="#555" />
        <TextInput
          placeholder="Search leads, customers..."
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
        />
        {(search || statusFilter) && (
          <TouchableOpacity
            onPress={() => {
              setSearch('');
              setStatusFilter('');
            }}
          >
            <MaterialCommunityIcons name="close-circle" size={24} color="#555" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredLeads}
        keyExtractor={(item, index) => item.id ? `lead-${item.id}-${index}` : `temp-${index}`}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadData} />
        }
        renderItem={({ item }) => <LeadCard item={item} />}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="clipboard-text-outline" size={80} color="#ccc" />
            <Text style={styles.emptyText}>No leads found</Text>
            <Text style={styles.emptySubText}>
              {search || statusFilter 
                ? 'Try adjusting your filters'
                : 'Add your first lead to get started'
              }
            </Text>
            {!search && !statusFilter && (
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={navigateToAddLead}
              >
                <Text style={styles.emptyButtonText}>Add First Lead</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#E53E3E',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  addButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusSummary: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  statusChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 8,
  },
  selectedChip: {
    borderWidth: 2,
    borderColor: 'white',
  },
  statusChipText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    height: 48,
    marginLeft: 8,
    fontSize: 16,
  },
  leadCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    elevation: 3,
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  leadTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  customerName: {
    fontSize: 14,
    color: '#E53E3E',
    fontWeight: '500',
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
  statusRow: {
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 4,
  },
  leadDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  leadDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    marginBottom: 6,
  },
  leadDetailText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#666',
  },
  leadRemarks: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    color: '#666',
    fontWeight: '500',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 40,
  },
  emptyButton: {
    backgroundColor: '#E53E3E',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  emptyButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});