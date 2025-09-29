import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  RefreshControl,
  ScrollView,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { PieChart } from "react-native-chart-kit";
import { getLeads, getCustomers, getCurrentUser } from '../utils/dataHelper';

const { width } = Dimensions.get("window");

const responsiveSize = (size) => {
  const scale = width / 375; 
  return Math.round(size * scale);
};

const DashboardScreen = ({ navigation }) => {
  const [dashboardData, setDashboardData] = useState({
    totalCustomers: 0,
    totalLeads: 0,
    myLeads: 0,
    convertedLeads: 0,
    leadsByStatus: {},
  });
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [leads, customers, user] = await Promise.all([
        getLeads(),
        getCustomers(),
        getCurrentUser()
      ]);

      setCurrentUser(user);

      const myLeads = leads.filter(lead => lead.assignedTo === user?.id);
      
      const statusCounts = {};
      leads.forEach(lead => {
        statusCounts[lead.status] = (statusCounts[lead.status] || 0) + 1;
      });

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const myDueToday = myLeads.filter(lead => {
        const dueDate = new Date(lead.nextDueDate);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate.getTime() === today.getTime();
      }).length;

      const myOverdue = myLeads.filter(lead => {
        const dueDate = new Date(lead.nextDueDate);
        return dueDate < today;
      }).length;

      const allDueToday = leads.filter(lead => {
        const dueDate = new Date(lead.nextDueDate);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate.getTime() === today.getTime();
      }).length;

      const allOverdue = leads.filter(lead => {
        const dueDate = new Date(lead.nextDueDate);
        return dueDate < today;
      }).length;

      setDashboardData({
        totalCustomers: customers.length,
        totalLeads: leads.length,
        myLeads: myLeads.length,
        convertedLeads: statusCounts['Converted'] || 0,
        leadsByStatus: statusCounts,
        myDueToday,
        myOverdue,
        allDueToday,
        allOverdue,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, count, backgroundColor, iconName, onPress }) => (
    <TouchableOpacity style={styles.cardWrapper} onPress={onPress}>
      <View style={[styles.card, { backgroundColor }]}>
        <View style={styles.cardContent}>
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons name={iconName} size={24} color="white" />
          </View>
          <Text style={styles.countText}>{count}</Text>
        </View>
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
    </TouchableOpacity>
  );

  const pieData = Object.keys(dashboardData.leadsByStatus).map((status, index) => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57', '#FF9FF3'];
    return {
      name: status,
      population: dashboardData.leadsByStatus[status],
      color: colors[index % colors.length],
      legendFontColor: "#333",
      legendFontSize: 12,
    };
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#E53E3E" barStyle="light-content" />

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadDashboardData} />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.welcomeText}>
              Welcome back {currentUser?.name || 'User'}
            </Text>

            <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
              <View style={styles.profilePicture}>
                <MaterialCommunityIcons
                  name="account-circle"
                  size={30}
                  color="#E53E3E"
                />
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.summaryContainer}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryCount}>{dashboardData.totalCustomers}</Text>
              <Text style={styles.summaryLabel}>Customers</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryCount}>{dashboardData.totalLeads}</Text>
              <Text style={styles.summaryLabel}>Total Leads</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryCount}>{dashboardData.myLeads}</Text>
              <Text style={styles.summaryLabel}>My Leads</Text>
            </View>
          </View>

          {pieData.length > 0 && (
            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>Leads by Status</Text>
              <PieChart
                data={pieData}
                width={width - 40}
                height={200}
                chartConfig={{
                  backgroundColor: "#F5F5F5",
                  backgroundGradientFrom: "#F5F5F5",
                  backgroundGradientTo: "#F5F5F5",
                  color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(255,255,255,${opacity})`,
                }}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
              />
              {/* <AnimatedPieChart
                data={pieData}
              /> */}
            </View>
          )}
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statsGrid}>
            <StatCard
              title="My Due Today"
              count={dashboardData.myDueToday}
              backgroundColor="#00BCD4"
              iconName="calendar-today"
              onPress={() => navigation.navigate('Leads', { filter: 'myDueToday' })}
            />

            <StatCard
              title="My Overdue"
              count={dashboardData.myOverdue}
              backgroundColor="#FF6B6B"
              iconName="clock-alert"
              onPress={() => navigation.navigate('Leads', { filter: 'myOverdue' })}
            />

            <StatCard
              title="Due Today"
              count={dashboardData.allDueToday}
              backgroundColor="#4CAF50"
              iconName="clipboard-check"
              onPress={() => navigation.navigate('Leads', { filter: 'dueToday' })}
            />

            <StatCard
              title="Overdue"
              count={dashboardData.allOverdue}
              backgroundColor="#FF8A65"
              iconName="alert-circle"
              onPress={() => navigation.navigate('Leads', { filter: 'overdue' })}
            />

            <StatCard
              title="Converted"
              count={dashboardData.convertedLeads}
              backgroundColor="#4ECDC4"
              iconName="check-circle"
              onPress={() => navigation.navigate('Leads', { filter: 'converted' })}
            />

            <StatCard
              title="All Customers"
              count={dashboardData.totalCustomers}
              backgroundColor="#9B59B6"
              iconName="account-group"
              onPress={() => navigation.navigate('CustomersScreen')}
            />
          </View>
        </View>

        <View style={styles.quickActionsContainer}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate("CustomersScreen")}
            >
              <MaterialCommunityIcons name="account-plus" size={24} color="#E53E3E" />
              <Text style={styles.quickActionText}>Add Customer</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('AddLead')}
            >
              <MaterialCommunityIcons name="plus-circle" size={24} color="#E53E3E" />
              <Text style={styles.quickActionText}>Add Lead</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('CustomersScreen')}
            >
              <MaterialCommunityIcons name="account-group" size={24} color="#E53E3E" />
              <Text style={styles.quickActionText}>View Customers</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('LeadsList')}
            >
              <MaterialCommunityIcons name="format-list-bulleted" size={24} color="#E53E3E" />
              <Text style={styles.quickActionText}>View Leads</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  header: {
    backgroundColor: "#E53E3E",
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  welcomeText: {
    color: "white",
    fontSize: responsiveSize(18),
    fontWeight: "500",
  },
  profilePicture: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingVertical: 15,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryCount: {
    color: 'white',
    fontSize: responsiveSize(24),
    fontWeight: 'bold',
  },
  summaryLabel: {
    color: 'white',
    fontSize: responsiveSize(12),
    opacity: 0.9,
  },
  chartContainer: {
    marginBottom: 10,
    alignItems: "center",
  },
  chartTitle: {
    color: 'white',
    fontSize: responsiveSize(16),
    fontWeight: 'bold',
    marginBottom: 10,
  },
  statsContainer: { flex: 1, padding: 20 },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  cardWrapper: { width: "48%", marginBottom: 15 },
  card: {
    borderRadius: 16,
    padding: 20,
    minHeight: 120,
    justifyContent: "space-between",
  },
  cardContent: { alignItems: "center", marginBottom: 10 },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  countText: { fontSize: responsiveSize(32), fontWeight: "bold", color: "white" },
  cardTitle: {
    fontSize: responsiveSize(14),
    fontWeight: "600",
    color: "white",
    textAlign: "center",
  },
  quickActionsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: responsiveSize(18),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 10,
    elevation: 2,
  },
  quickActionText: {
    marginTop: 8,
    fontSize: responsiveSize(12),
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
});

export default DashboardScreen;