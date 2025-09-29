import React, { useState } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Modal, TextInput } from "react-native";
import { MaterialIcons, FontAwesome5, Ionicons, Feather } from "@expo/vector-icons";
import { logout } from "../utils/dataHelper";
import { useNavigation } from "@react-navigation/native";

export default function AccountScreen() {
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [profile, setProfile] = useState({
    name: "Raqshan",
    avatar: "https://cdn-icons-png.flaticon.com/512/219/219970.png",
  });

  const saveProfile = () => {
    if (!profile.name) {
      return alert("Name cannot be empty");
    }
    setModalVisible(false);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileCard}>
        <Image source={{ uri: profile.avatar }} style={styles.avatar} />
        <Text style={styles.name}>{profile.name}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoText}>Role</Text>
          <Text style={styles.infoText}>Company Id</Text>
          <Text style={styles.infoText}>Valid Till</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoValue}>Admin</Text>
          <Text style={styles.infoValue}>DEMO</Text>
          <Text style={styles.infoValue}>02/01/2026</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.option} onPress={() => setModalVisible(true)}>
        <MaterialIcons name="edit" size={22} color="#000" />
        <Text style={styles.optionText}>Edit Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.option}>
        <MaterialIcons name="vpn-key" size={22} color="#000" />
        <Text style={styles.optionText}>Change Password</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.option}>
        <Ionicons name="shield-checkmark-outline" size={22} color="#000" />
        <Text style={styles.optionText}>Privacy Policy</Text>
        <Feather name="chevron-right" size={22} color="#000" style={{ marginLeft: "auto" }} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.option}>
        <FontAwesome5 name="globe" size={22} color="#000" />
        <Text style={styles.optionText}>About Us</Text>
        <Feather name="chevron-right" size={22} color="#000" style={{ marginLeft: "auto" }} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.option}>
        <FontAwesome5 name="share-alt" size={22} color="#000" />
        <Text style={styles.optionText}>Share Application</Text>
        <Text style={styles.linkText}>COPY LINK</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.option} onPress={()=>{
        logout();
        navigation.navigate("Login");
      }}>
        <MaterialIcons name="logout" size={22} color="red" />
        <Text style={[styles.optionText, { color: "red" }]}>Logout</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Edit Profile</Text>

            <TextInput
              placeholder="Name"
              style={styles.modalInput}
              value={profile.name}
              onChangeText={(text) => setProfile({ ...profile, name: text })}
            />
            <TextInput
              placeholder="Avatar URL"
              style={styles.modalInput}
              value={profile.avatar}
              onChangeText={(text) => setProfile({ ...profile, avatar: text })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#2196F3" }]}
                onPress={saveProfile}
              >
                <Text style={styles.modalButtonText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#F44336" }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  profileCard: {
    backgroundColor: "#f2f2f2",
    margin: 15,
    borderRadius: 12,
    alignItems: "center",
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  avatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 10 },
  name: { fontSize: 18, fontWeight: "bold", color: "red", marginBottom: 15 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginVertical: 3 },
  infoText: { flex: 1, fontSize: 14, fontWeight: "600", textAlign: "center" },
  infoValue: { flex: 1, fontSize: 14, textAlign: "center", color: "#444" },
  option: { flexDirection: "row", alignItems: "center", padding: 15, borderBottomColor: "#ddd", borderBottomWidth: 1 },
  optionText: { fontSize: 16, marginLeft: 10 },
  linkText: { fontSize: 14, color: "gray", marginLeft: "auto" },

  modalBackground: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" },
  modalContainer: { width: "90%", backgroundColor: "white", borderRadius: 12, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 12 },
  modalInput: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 12, fontSize: 16 },
  modalButtons: { flexDirection: "row", justifyContent: "space-between" },
  modalButton: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: "center", marginHorizontal: 4 },
  modalButtonText: { color: "white", fontWeight: "bold", fontSize: 16 },
});
