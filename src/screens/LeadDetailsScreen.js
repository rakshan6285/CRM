import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Linking,
  Modal,
  TextInput,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { 
  deleteLead, 
  updateLead,
  getLeadStatuses,
  addActivity,
  getActivitiesByLead
} from '../utils/dataHelper';

const LeadDetailsScreen = ({ route, navigation }) => {
  const { lead: initialLead, customer } = route.params;
  const [lead, setLead] = useState(initialLead);
  const [activities, setActivities] = useState([]);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [activityModalVisible, setActivityModalVisible] = useState(false);
  const [newActivity, setNewActivity] = useState('');
  const [statuses] = useState(getLeadStatuses());

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    try {
      const leadActivities = await getActivitiesByLead(lead.id);
      setActivities(leadActivities);
    } catch (error) {
      console.error('Failed to load activities:', error);
    }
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

  const handleCall = (phoneNumber) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleEmail = (email) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      const updatedLead = { ...lead, status: newStatus };
      const result = await updateLead(lead.id, updatedLead);
      
      if (result.success) {
        setLead(updatedLead);
        setStatusModalVisible(false);
        
        await addActivity({
          leadId: lead.id,
          type: 'status_change',
          description: `Status changed from ${lead.status} to ${newStatus}`,
          createdAt: new Date().toISOString()
        });
        
        loadActivities();
        Alert.alert('Success', 'Status updated successfully');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update status');
    }
  };

  const handleDeleteLead = () => {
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
                Alert.alert('Success', 'Lead deleted', [
                  { text: 'OK', onPress: () => navigation.goBack() }
                ]);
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

  const handleAddActivity = async () => {
    if (!newActivity.trim()) {
      Alert.alert('Error', 'Please enter activity description');
      return;
    }

    try {
      const result = await addActivity({
        leadId: lead.id,
        type: 'note',
        description: newActivity,
        createdAt: new Date().toISOString()
      });

      if (result.success) {
        setNewActivity('');
        setActivityModalVisible(false);
        loadActivities();
        Alert.alert('Success', 'Activity added');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add activity');
    }
  };

  const navigateToCustomer = () => {
    navigation.navigate('CustomerDetails', { customer });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lead Details</Text>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDeleteLead}
        >
          <MaterialCommunityIcons name="delete" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.leadCard}>
          <View style={styles.leadHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.leadTitle}>{lead.title}</Text>
              <TouchableOpacity
                style={[styles.statusBadge, { backgroundColor: getStatusColor(lead.status) }]}
                onPress={() => setStatusModalVisible(true)}
              >
                <Text style={styles.statusText}>{lead.status}</Text>
                <MaterialCommunityIcons name="chevron-down" size={16} color="white" />
              </TouchableOpacity>
            </View>
            <Text style={styles.leadValue}>₹{lead.value || '0'}</Text>
          </View>

          <View style={styles.contactActions}>
            <TouchableOpacity
              style={[styles.contactButton, { backgroundColor: '#4CAF50' }]}
              onPress={() => handleCall(lead.mobile)}
            >
              <MaterialCommunityIcons name="phone" size={20} color="white" />
              <Text style={styles.contactButtonText}>Call</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.contactButton, { backgroundColor: '#2196F3' }]}
              onPress={() => handleEmail(lead.email)}
            >
              <MaterialCommunityIcons name="email" size={20} color="white" />
              <Text style={styles.contactButtonText}>Email</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.customerCard} onPress={navigateToCustomer}>
          <View style={styles.customerHeader}>
            <MaterialCommunityIcons name="account" size={24} color="#E53E3E" />
            <Text style={styles.customerTitle}>Customer Information</Text>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#E53E3E" />
          </View>
          <Text style={styles.customerName}>{customer.name}</Text>
          <Text style={styles.customerCompany}>{customer.company}</Text>
          <Text style={styles.customerLocation}>{customer.location}</Text>
        </TouchableOpacity>

        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Lead Details</Text>
          
          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="email" size={20} color="#666" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Email</Text>
              <Text style={styles.detailText}>{lead.email}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="phone" size={20} color="#666" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Mobile</Text>
              <Text style={styles.detailText}>+91 {lead.mobile}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="office-building" size={20} color="#666" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Company</Text>
              <Text style={styles.detailText}>{lead.companyName || 'Not specified'}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="map-marker" size={20} color="#666" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Location</Text>
              <Text style={styles.detailText}>{lead.location || 'Not specified'}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="package-variant" size={20} color="#666" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Product/Service</Text>
              <Text style={styles.detailText}>{lead.product || 'Not specified'}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="calendar" size={20} color="#666" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Next Due Date</Text>
              <Text style={styles.detailText}>
                {new Date(lead.nextDueDate).toLocaleDateString()}
              </Text>
            </View>
          </View>

          {lead.remarks && (
            <View style={styles.detailRow}>
              <MaterialCommunityIcons name="note-text" size={20} color="#666" />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Remarks</Text>
                <Text style={styles.detailText}>{lead.remarks}</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.activitiesCard}>
          <View style={styles.activitiesHeader}>
            <Text style={styles.sectionTitle}>Activities ({activities.length})</Text>
            <TouchableOpacity
              style={styles.addActivityButton}
              onPress={() => setActivityModalVisible(true)}
            >
              <MaterialCommunityIcons name="plus" size={20} color="white" />
              <Text style={styles.addActivityText}>Add</Text>
            </TouchableOpacity>
          </View>

          {activities.length > 0 ? (
            activities.map((activity, index) => (
              <View key={index} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <MaterialCommunityIcons 
                    name={activity.type === 'status_change' ? 'swap-horizontal' : 'note'} 
                    size={16} 
                    color="#E53E3E" 
                  />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityDescription}>{activity.description}</Text>
                  <Text style={styles.activityTime}>
                    {new Date(activity.createdAt).toLocaleString()}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.noActivities}>
              <MaterialCommunityIcons name="clipboard-outline" size={40} color="#ccc" />
              <Text style={styles.noActivitiesText}>No activities yet</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={statusModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setStatusModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Update Status</Text>
            
            <View style={styles.statusOptions}>
              {statuses.map(status => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusOption,
                    { backgroundColor: getStatusColor(status) },
                    lead.status === status && styles.currentStatus
                  ]}
                  onPress={() => handleStatusUpdate(status)}
                >
                  <Text style={styles.statusOptionText}>{status}</Text>
                  {lead.status === status && (
                    <MaterialCommunityIcons name="check" size={20} color="white" />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setStatusModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={activityModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setActivityModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Add Activity</Text>
            
            <TextInput
              style={styles.activityInput}
              placeholder="Enter activity description..."
              value={newActivity}
              onChangeText={setNewActivity}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: '#E53E3E' }]}
                onPress={handleAddActivity}
              >
                <Text style={styles.modalButtonText}>Add Activity</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: '#999' }]}
                onPress={() => {
                  setActivityModalVisible(false);
                  setNewActivity('');
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  deleteButton: {
    marginLeft: 16,
  },
  scrollView: {
    flex: 1,
  },
  leadCard: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    elevation: 3,
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  leadTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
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
  leadValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#E53E3E',
  },
  contactActions: {
    flexDirection: 'row',
    gap: 12,
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  contactButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  customerCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    elevation: 3,
  },
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  customerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  customerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  customerCompany: {
    fontSize: 14,
    color: '#E53E3E',
    fontWeight: '500',
    marginBottom: 4,
  },
  customerLocation: {
    fontSize: 14,
    color: '#666',
  },
  detailsCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailContent: {
    flex: 1,
    marginLeft: 12,
  },
  detailLabel: {
    fontSize: 12,
    color: '#999',
    textTransform: 'uppercase',
    fontWeight: '500',
    marginBottom: 2,
  },
  detailText: {
    fontSize: 16,
    color: '#333',
  },
  activitiesCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    elevation: 3,
  },
  activitiesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addActivityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E53E3E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addActivityText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 4,
  },
  activityItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityDescription: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
  },
  noActivities: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  noActivitiesText: {
    fontSize: 16,
    color: '#999',
    marginTop: 8,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  statusOptions: {
    marginBottom: 20,
  },
  statusOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  currentStatus: {
    borderWidth: 2,
    borderColor: 'white',
  },
  statusOptionText: {
    color: 'white',
    fontWeight: 'bold',
  },
  cancelButton: {
    backgroundColor: '#999',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  activityInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    minHeight: 100,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default LeadDetailsScreen;