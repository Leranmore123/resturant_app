import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { adminAPI } from "../../api/admin";
import Button from "../../components/Button";

export default function UsersScreen() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.getUsers();
      setUsers(data);
    } catch (error) {
      Alert.alert("Error", "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      await adminAPI.updateUserRole(userId, newRole);
      Alert.alert("Success", "User role updated successfully");
      setModalVisible(false);
      loadUsers();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to update role");
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return COLORS.error;
      case "kitchen":
        return COLORS.warning;
      case "waiter":
        return COLORS.success;
      default:
        return COLORS.info;
    }
  };

  const renderUserItem = ({ item }) => (
    <View style={[styles.userCard, SHADOWS.light]}>
      <View style={styles.userHeader}>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>
            {item.first_name} {item.last_name}
          </Text>
          <Text style={styles.userEmail}>{item.email}</Text>
        </View>
        <View
          style={[
            styles.roleBadge,
            { backgroundColor: getRoleColor(item.role) + "20" },
          ]}
        >
          <Text style={[styles.roleText, { color: getRoleColor(item.role) }]}>
            {item.role.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.userDetails}>
        <Text style={styles.userPhone}>📞 {item.phone}</Text>
        <Text style={styles.userJoined}>
          Joined: {new Date(item.date_joined).toLocaleDateString()}
        </Text>
      </View>

      <View style={styles.userFooter}>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: item.is_active
                ? COLORS.success + "20"
                : COLORS.error + "20",
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: item.is_active ? COLORS.success : COLORS.error },
            ]}
          >
            {item.is_active ? "Active" : "Inactive"}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => {
            setSelectedUser(item);
            setModalVisible(true);
          }}
        >
          <Icon name="pencil" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const RoleModal = () => (
    <Modal visible={modalVisible} animationType="slide" transparent={true}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Change User Role</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Icon name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {selectedUser && (
            <>
              <Text style={styles.modalUserInfo}>
                {selectedUser.first_name} {selectedUser.last_name}
              </Text>
              <Text style={styles.modalUserEmail}>{selectedUser.email}</Text>

              <View style={styles.roleOptions}>
                {["admin", "kitchen", "waiter", "customer"].map((role) => (
                  <TouchableOpacity
                    key={role}
                    style={[
                      styles.roleOption,
                      selectedUser.role === role && styles.roleOptionSelected,
                    ]}
                    onPress={() => updateUserRole(selectedUser.id, role)}
                  >
                    <Text
                      style={[
                        styles.roleOptionText,
                        selectedUser.role === role &&
                          styles.roleOptionTextSelected,
                      ]}
                    >
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <Button
            title="Cancel"
            variant="outline"
            onPress={() => setModalVisible(false)}
            style={styles.modalButton}
          />
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>User Management</Text>
        <TouchableOpacity onPress={loadUsers}>
          <Icon name="refresh" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Users List */}
      <FlatList
        data={users}
        renderItem={renderUserItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={loadUsers}
      />

      <RoleModal />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  listContent: {
    padding: SIZES.medium,
  },
  userCard: {
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.medium,
  },
  userHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  userEmail: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  roleBadge: {
    paddingHorizontal: SIZES.small,
    paddingVertical: 4,
    borderRadius: SIZES.base,
  },
  roleText: {
    fontSize: 10,
    fontFamily: FONTS.medium,
  },
  userDetails: {
    marginBottom: SIZES.small,
  },
  userPhone: {
    fontSize: SIZES.font,
    color: COLORS.text,
    marginBottom: 2,
  },
  userJoined: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  userFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
    paddingTop: SIZES.small,
  },
  statusBadge: {
    paddingHorizontal: SIZES.small,
    paddingVertical: 4,
    borderRadius: SIZES.base,
  },
  statusText: {
    fontSize: 10,
    fontFamily: FONTS.medium,
  },
  editButton: {
    padding: SIZES.small,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: SIZES.base * 3,
    borderTopRightRadius: SIZES.base * 3,
    padding: SIZES.medium,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.medium,
  },
  modalTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  modalUserInfo: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    textAlign: "center",
  },
  modalUserEmail: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
    textAlign: "center",
    marginBottom: SIZES.medium,
  },
  roleOptions: {
    gap: SIZES.small,
    marginBottom: SIZES.medium,
  },
  roleOption: {
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    backgroundColor: COLORS.surface,
    alignItems: "center",
  },
  roleOptionSelected: {
    backgroundColor: COLORS.primary,
  },
  roleOptionText: {
    fontSize: SIZES.font,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  roleOptionTextSelected: {
    color: COLORS.white,
  },
  modalButton: {
    marginTop: SIZES.small,
  },
});
