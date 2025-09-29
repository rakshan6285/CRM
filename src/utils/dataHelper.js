import AsyncStorage from '@react-native-async-storage/async-storage';
import initialData from '../data/data.json';

const STORAGE_KEYS = {
  USERS: '@users',
  CUSTOMERS: '@customers',
  LEADS: '@leads',
  CURRENT_USER: '@current_user',
  INITIALIZED: '@initialized'
};

// Initialize data from JSON
export const initializeData = async () => {
  try {
    const initialized = await AsyncStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (!initialized) {
      await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initialData.users));
      await AsyncStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(initialData.customers));
      await AsyncStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(initialData.leads));
      await AsyncStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      console.log('✅ Data initialized');
    }
  } catch (error) {
    console.error('Error initializing data:', error);
  }
};

// Get users
export const getUsers = async () => {
  const users = await AsyncStorage.getItem(STORAGE_KEYS.USERS);
  return users ? JSON.parse(users) : [];
};

// Get current user
export const getCurrentUser = async () => {
  const user = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
};

// LOGIN
export const login = async (email, password) => {
  try {
    const users = await getUsers();
    console.log('Users in storage:', users);
    console.log('Trying login with:', email, password);

    const user = users.find(
      u =>
        u.email.toLowerCase().trim() === email.toLowerCase().trim() &&
        u.password.trim() === password.trim()
    );

    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userWithoutPassword));
      return { success: true, user: userWithoutPassword };
    }
    return { success: false, message: 'Invalid email or password' };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, message: 'Login failed' };
  }
};

// REGISTER
export const register = async (userData) => {
  try {
    const users = await getUsers();

    if (users.find(u => u.email === userData.email)) {
      return { success: false, message: 'Email already exists' };
    }

    if (users.find(u => u.phone === userData.phone)) {
      return { success: false, message: 'Phone already exists' };
    }

    const newUser = {
      id: users.length + 1,
      name: userData.name,
      email: userData.email,
      password: userData.password,
      phone: userData.phone,
      role: 'user',
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    const { password: _, ...userWithoutPassword } = newUser;
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userWithoutPassword));

    return { success: true, user: userWithoutPassword };
  } catch (error) {
    return { success: false, message: 'Registration failed' };
  }
};

// LOGOUT
export const logout = async () => {
  await AsyncStorage.clear();
};

// ==================== CUSTOMER FUNCTIONS ====================

// Get customers
export const getCustomers = async () => {
  const customers = await AsyncStorage.getItem(STORAGE_KEYS.CUSTOMERS);
  return customers ? JSON.parse(customers) : [];
};

// Add customer
export const addCustomer = async (customerData) => {
  const customers = await getCustomers();
  const currentUser = await getCurrentUser();

  const newCustomer = {
    id: customers.length + 1,
    ...customerData,
    assignedTo: currentUser?.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  customers.push(newCustomer);
  await AsyncStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  return { success: true, customer: newCustomer };
};

// Update customer
export const updateCustomer = async (customerId, customerData) => {
  try {
    const customers = await getCustomers();
    const index = customers.findIndex(c => c.id === customerId);
    
    if (index !== -1) {
      customers[index] = {
        ...customers[index],
        ...customerData,
        updatedAt: new Date().toISOString()
      };
      await AsyncStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
      return { success: true, customer: customers[index] };
    }
    return { success: false, message: 'Customer not found' };
  } catch (error) {
    return { success: false, message: 'Update failed' };
  }
};

// Delete customer
export const deleteCustomer = async (customerId) => {
  try {
    const customers = await getCustomers();
    const filtered = customers.filter(c => c.id !== customerId);
    await AsyncStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(filtered));
    return { success: true };
  } catch (error) {
    return { success: false, message: 'Delete failed' };
  }
};

// ==================== LEAD FUNCTIONS ====================

// Get all leads
export const getLeads = async () => {
  const leads = await AsyncStorage.getItem(STORAGE_KEYS.LEADS);
  return leads ? JSON.parse(leads) : [];
};

// Get leads by customer
export const getLeadsByCustomer = async (customerId) => {
  const leads = await getLeads();
  return leads.filter(lead => lead.customerId === customerId);
};

// Add lead
export const addLead = async (leadData) => {
  try {
    const leads = await getLeads();
    const currentUser = await getCurrentUser();

    const newLead = {
      id: leads.length + 1,
      ...leadData,
      status: leadData.status || 'New',
      assignedTo: leadData.assignedTo || currentUser?.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    leads.push(newLead);
    await AsyncStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(leads));
    return { success: true, lead: newLead };
  } catch (error) {
    console.error('Add lead error:', error);
    return { success: false, message: 'Failed to add lead' };
  }
};

// Update lead
export const updateLead = async (leadId, leadData) => {
  try {
    const leads = await getLeads();
    const index = leads.findIndex(l => l.id === leadId);
    
    if (index !== -1) {
      leads[index] = {
        ...leads[index],
        ...leadData,
        updatedAt: new Date().toISOString()
      };
      await AsyncStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(leads));
      return { success: true, lead: leads[index] };
    }
    return { success: false, message: 'Lead not found' };
  } catch (error) {
    return { success: false, message: 'Update failed' };
  }
};

// Delete lead
export const deleteLead = async (leadId) => {
  try {
    const leads = await getLeads();
    const filtered = leads.filter(l => l.id !== leadId);
    await AsyncStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(filtered));
    return { success: true };
  } catch (error) {
    return { success: false, message: 'Delete failed' };
  }
};

// ==================== DROPDOWN DATA ====================

// Get dropdown data
export const getLocations = () => initialData?.locations || [
  'New York', 'Mumbai', 'London', 'Singapore', 'Dubai', 'Tokyo'
];

export const getProductsServices = () => initialData?.productsServices || [
  'Web Development', 'Mobile App', 'Digital Marketing', 'Cloud Services', 'Consulting'
];

export const getLeadStatuses = () => initialData?.leadStatuses || [
  'New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Converted', 'Lost'
];

export const getTeamMembers = async () => {
  const users = await getUsers();
  return users.map(u => ({ id: u.id, name: u.name, email: u.email }));
};