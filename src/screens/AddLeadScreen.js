import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  addLead,
  getCustomers,
  getLocations,
  getProductsServices,
  getLeadStatuses,
  getTeamMembers
} from '../utils/dataHelper'



export default function AddLeadScreen({ navigation, route }) {
  const { customerId } = route.params || {}; 
  
  const [title, setTitle] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [location, setLocation] = useState("");
  const [product, setProduct] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [status, setStatus] = useState("New");
  const [value, setValue] = useState("");
  const [remarks, setRemarks] = useState("");
  const [date, setDate] = useState(new Date());
  const [showDate, setShowDate] = useState(false);

  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(customerId?.toString() || "");
  const [locations] = useState(getLocations());
  const [products] = useState(getProductsServices());
  const [statuses] = useState(getLeadStatuses());
  const [teamMembers, setTeamMembers] = useState([]);

  useEffect(() => {
    loadDropdownData();
    if (customerId) {
      loadCustomerData(customerId);
    }
  }, [customerId]);

  const loadDropdownData = async () => {
    try {
      const [customersData, teamData] = await Promise.all([
        getCustomers(),
        getTeamMembers()
      ]);
      setCustomers(customersData);
      setTeamMembers(teamData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load dropdown data');
    }
  };

  const loadCustomerData = async (custId) => {
    try {
      const customersData = await getCustomers();
      const customer = customersData.find(c => c.id === custId);
      if (customer) {
        setEmail(customer.email);
        setCompanyName(customer.company || "");
        setLocation(customer.location || "");
      }
    } catch (error) {
      console.error('Error loading customer data:', error);
    }
  };

  const handleSubmit = async () => {
    if (!title || !mobile || !email || !selectedCustomerId) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    const leadData = {
      customerId: parseInt(selectedCustomerId),
      title,
      mobile,
      email,
      companyName,
      location,
      product,
      assignedTo: assignedTo ? parseInt(assignedTo) : undefined,
      status,
      value,
      remarks,
      nextDueDate: date.toISOString(),
    };

    try {
      const result = await addLead(leadData);
      if (result.success) {
        Alert.alert('Success', 'Lead added successfully', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add lead');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Add Lead</Text>

      <TextInput
        style={styles.input}
        placeholder="Lead Title *"
        value={title}
        onChangeText={setTitle}
      />

      {!customerId && (
        <View style={styles.pickerBox}>
          <Picker 
            selectedValue={selectedCustomerId} 
            onValueChange={(val) => setSelectedCustomerId(val)}
          >
            <Picker.Item label="Select Customer *" value="" />
            {customers.map((customer) => (
              <Picker.Item 
                key={customer.id} 
                label={`${customer.name} - ${customer.company}`} 
                value={customer.id.toString()} 
              />
            ))}
          </Picker>
        </View>
      )}

      <View style={styles.row}>
        <TextInput
          style={[styles.input, { flex: 1, marginRight: 8 }]}
          placeholder="+91"
          editable={false}
        />
        <TextInput
          style={[styles.input, { flex: 3 }]}
          placeholder="Mobile No. *"
          keyboardType="phone-pad"
          value={mobile}
          onChangeText={setMobile}
        />
      </View>

      <TextInput
        style={styles.input}
        placeholder="Email *"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Company Name"
        value={companyName}
        onChangeText={setCompanyName}
      />

      <View style={styles.pickerBox}>
        <Picker selectedValue={location} onValueChange={(val) => setLocation(val)}>
          <Picker.Item label="Select Location" value="" />
          {locations.map((loc) => (
            <Picker.Item key={loc} label={loc} value={loc} />
          ))}
        </Picker>
      </View>

      <View style={styles.pickerBox}>
        <Picker selectedValue={product} onValueChange={(val) => setProduct(val)}>
          <Picker.Item label="Products & Services" value="" />
          {products.map((prod) => (
            <Picker.Item key={prod} label={prod} value={prod} />
          ))}
        </Picker>
      </View>

      <View style={styles.pickerBox}>
        <Picker selectedValue={assignedTo} onValueChange={(val) => setAssignedTo(val)}>
          <Picker.Item label="Assigned To" value="" />
          {teamMembers.map((member) => (
            <Picker.Item key={member.id} label={member.name} value={member.id.toString()} />
          ))}
        </Picker>
      </View>

      <View style={styles.pickerBox}>
        <Picker selectedValue={status} onValueChange={(val) => setStatus(val)}>
          {statuses.map((stat) => (
            <Picker.Item key={stat} label={stat} value={stat} />
          ))}
        </Picker>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Lead Value (₹)"
        keyboardType="numeric"
        value={value}
        onChangeText={setValue}
      />

      <TouchableOpacity
        style={styles.input}
        onPress={() => setShowDate(true)}
      >
        <Text style={styles.dateText}>
          Next Due On: {date.toDateString()}
        </Text>
      </TouchableOpacity>
      {showDate && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDate(false);
            if (selectedDate) setDate(selectedDate);
          }}
        />
      )}

      <TextInput
        style={[styles.input, { height: 100, textAlignVertical: "top" }]}
        placeholder="Lead/Customer Remarks"
        multiline
        value={remarks}
        onChangeText={setRemarks}
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>+ Add Lead</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 15,
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#e60000",
  },
  row: {
    flexDirection: "row",
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  pickerBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#e60000",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 30,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});