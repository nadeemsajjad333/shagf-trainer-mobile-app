import React, { useContext, useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Linking,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import moment from "moment";
import Modal from "react-native-modal";
import tailwind from "twrnc";
import UpdateStatusModal from "../modals/UpdateStatusModal";
import ParqModal from "../modals/ParqModal";
import GoalsModal from "../modals/GoalsModal";
import { LanguageContext } from "../context/LanguageContext";
import { useNavigation } from "@react-navigation/native";
import { useKeepAwake } from "expo-keep-awake";

const SessionCard = ({
  sessionData,
  sessionStatus,
  setSessionStatus,
  showEnrouteNote,
}) => {
  const { language, translations, tr } = useContext(LanguageContext);
  const nav = useNavigation();
  const [isModalVisible, setModalVisible] = useState(false);
  const [isModalVisible2, setModalVisible2] = useState(false);
  const [isModalVisible3, setModalVisible3] = useState(false);

  // Keep screen awake when en route for seamless tracking
  useKeepAwake(showEnrouteNote ? "session-tracking" : false);

  const sessionDateTime = `${sessionData?.date}T${sessionData?.time}`;

  const toggleModal = () => setModalVisible(!isModalVisible);
  const toggleModal2 = () => setModalVisible2(!isModalVisible2);
  const toggleModal3 = () => setModalVisible3(!isModalVisible3);

  const calculateTimeDifference = (dateTime) => {
    const sessionDate = moment(dateTime);
    const currentTime = moment();
    return sessionDate.diff(currentTime, "hours");
  };

  const openGoogleMaps = () => {
    const { latitude, longitude } = sessionData?.user_address || {};
    if (latitude && longitude) {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
      );
    }
  };

  const handleCall = () => {
    const diff = calculateTimeDifference(sessionDateTime);
    if (diff <= sessionData.limit) {
      const phone = sessionData?.order?.mobile?.replace(/\s/g, "");
      Linking.openURL(`tel:${phone}`);
    } else {
      Alert.alert(
        translations[language]?.page32?.translations?.alert6 || "Error",
        translations[language]?.page32?.translations?.alert61 ||
          "You can contact the customer within 24 hours of session.",
      );
    }
  };

  const handleChat = () => {
    const diff = calculateTimeDifference(sessionDateTime);
    const msg =
      `${translations[language]?.page32?.translations?.label12 || "Session:"} ${sessionData?.order?.orderitems[0]?.product?.title}\n` +
      `${translations[language]?.page32?.translations?.label13 || "Customer:"} ${sessionData?.order?.name}\n` +
      `${translations[language]?.page32?.translations?.label14 || "Date:"} ${sessionData.date}\n` +
      `${translations[language]?.page32?.translations?.label15 || "Time:"} ${moment(sessionData.time, "HH:mm:ss").format("hh:mm A")}`;
    const uri = encodeURIComponent(msg);
    const phone = sessionData?.order?.mobile?.replace(/\s/g, "");

    if (diff <= sessionData.limit) {
      Linking.openURL(`https://wa.me/${phone}?text=${uri}`);
    } else {
      Alert.alert(
        translations[language]?.page32?.translations?.alert6 || "Error",
        translations[language]?.page32?.translations?.alert61 ||
          "You can contact the customer within 24 hours of session.",
      );
    }
  };

  return (
    <View style={styles.cardContainer}>
      {/* Header */}
      <View style={[styles.headerRow]}>
        <Text style={[styles.sessionTitle]}>
          {language === "ar"
            ? sessionData?.order?.orderitems[0]?.product?.title_ar
            : sessionData?.order?.orderitems[0]?.product?.title}
        </Text>

        {/* {(sessionData?.order?.package_id === 384 ||
          sessionData?.order?.orderitems[0]?.product_id === 384) && ( */}
        <TouchableOpacity
          style={[styles.fitnessBtn]}
          onPress={() =>
            nav.navigate("RecordFitness", { id: sessionData?.order?.user_id })
          }
        >
          <Text
            style={[
              styles.fitnessBtnText,
              { fontSize: language === "ar" ? 14 : 16 },
            ]}
          >
            {tr[language].btn}
          </Text>
        </TouchableOpacity>
        {/* )} */}
      </View>

      {/* User Info */}
      <View style={styles.rowBetween}>
        <View style={{ flex: 1, alignItems: "flex-start" }}>
          <Text style={[styles.label]}>
            {translations[language]?.page32?.translations?.label3 ||
              "Customer Name"}
          </Text>
          {sessionData && sessionData?.order?.name && (
            <Text style={styles.value}>{sessionData?.order?.name}</Text>
          )}

          <View style={styles.linkRow}>
            <TouchableOpacity onPress={toggleModal2}>
              <Text style={styles.link}>
                {translations[language]?.page32?.translations?.link2 || "PARQ"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={toggleModal3}>
              <Text style={styles.link}>
                {translations[language]?.page32?.translations?.link3 || "Goals"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.label}>
            {translations[language]?.page32?.translations?.label2 || "Gender"}
          </Text>
          <Text style={styles.value}>
            {sessionData?.order?.user?.userprofile?.gender}
          </Text>
          {sessionData?.order?.user?.userprofile?.dob ? (
            <>
              <Text style={[styles.label, { marginTop: 6 }]}>
                {language === "ar" ? "العمر" : "Age"}
              </Text>
              <Text style={styles.value}>
                {moment().diff(
                  moment(sessionData.order.user.userprofile.dob),
                  "years"
                )}
              </Text>
            </>
          ) : null}
        </View>
      </View>

      {/* Date & Time */}
      <View style={styles.rowBetween}>
        <View>
          <Text style={styles.label}>
            {" "}
            {translations[language]?.page32?.translations?.label5 || "Date"}
          </Text>
          <Text style={styles.value}>{sessionData?.date}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.label}>
            {" "}
            {translations[language]?.page32?.translations?.label4 || "Time:"}
          </Text>
          <Text style={styles.value}>
            {moment(sessionData?.time, "HH:mm:ss").format("hh:mm A")}
          </Text>
        </View>
      </View>

      {/* Location */}
      <TouchableOpacity onPress={openGoogleMaps}>
        <View style={styles.locationBox}>
          <Feather name="map-pin" size={18} color="#A8C3DC" />
          <View style={{ flex: 1 }}>
            <Text numberOfLines={2} style={styles.locationText}>
              {sessionData?.user_address?.address}
            </Text>
          </View>
          <Feather name="external-link" size={16} color="#A8C3DC" />
        </View>
      </TouchableOpacity>

      {/* Status + Update */}
      <View style={styles.rowBetween}>
        <View style={{ justifyContent: "center" }}>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>{sessionStatus}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.updateBtn} onPress={toggleModal}>
          <Text style={styles.updateBtnText}>
            {translations[language]?.page32?.translations?.button1 ||
              "Update Status"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Enroute Note */}
      {showEnrouteNote && (
        <View
          style={[
            styles.enrouteNote,
            {
              backgroundColor: "rgba(7, 42, 68, 0.6)",
              borderWidth: 1,
              borderColor: "rgba(14, 106, 173, 0.4)",
              borderLeftColor: "rgba(56, 189, 248, 0.6)",
            },
          ]}
        >
          <Feather
            name="info"
            size={16}
            color="rgba(56, 189, 248, 0.7)"
            style={styles.noteIcon}
          />
          <Text style={styles.noteText}>
            {translations[language]?.page32?.translations?.text1 ||
              "You are en route. Keep the app in foreground for seamless live tracking."}
          </Text>
        </View>
      )}

      {/* Chat & Call Buttons */}
      <View style={styles.footerRow}>
        <TouchableOpacity style={styles.footerBtn} onPress={handleChat}>
          <Feather
            name="message-circle"
            size={16}
            color="#fff"
            style={{ marginRight: 4 }}
          />
          <Text style={styles.footerBtnText}>
            {translations[language]?.page32?.translations?.button3 || "Chat"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerBtn} onPress={handleCall}>
          <Feather
            name="phone"
            size={16}
            color="#fff"
            style={{ marginRight: 6 }}
          />
          <Text style={styles.footerBtnText}>
            {" "}
            {translations[language]?.page32?.translations?.button2 || "Call"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}

      <View
        style={
          {
            // backgroundColor: "#06223D",
            // padding: 20,
            // borderTopLeftRadius: 25,
            // borderTopRightRadius: 25,
          }
        }
      >
        <Modal
          isVisible={isModalVisible2}
          onBackdropPress={toggleModal2}
          style={{ margin: 0, justifyContent: "flex-end" }}
          animationIn="slideInUp"
          animationOut="slideOutDown"
        >
          <ParqModal tModal={toggleModal2} parq={sessionData?.order?.parq} />
        </Modal>

        <Modal
          isVisible={isModalVisible3}
          onBackdropPress={toggleModal3}
          style={{ margin: 0, justifyContent: "flex-end" }}
          animationIn="slideInUp"
          animationOut="slideOutDown"
        >
          <GoalsModal
            tModal={toggleModal3}
            goals={sessionData?.order?.user?.user_goals}
            custom_goal={sessionData?.order?.user?.userprofile?.custom_goal}
          />
        </Modal>

        <Modal
          isVisible={isModalVisible}
          onBackdropPress={toggleModal}
          style={{ margin: 0, justifyContent: "flex-end" }}
          animationIn="slideInUp"
          animationOut="slideOutDown"
        >
          <UpdateStatusModal
            sessionId={sessionData?.id}
            setSessionStatus={setSessionStatus}
            tModal={toggleModal}
            sessionData={sessionData}
            sessionStatus={sessionStatus}
          />
        </Modal>
      </View>
    </View>
  );
};

export default SessionCard;

const styles = StyleSheet.create({
  cardContainer: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
    backgroundColor: "rgba(10, 31, 61, 0.8)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sessionTitle: {
    textAlign: "left",
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
    flexWrap: "wrap",
  },
  fitnessBtn: {
    backgroundColor: "#00BFFF",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginLeft: 2,
  },
  fitnessBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    // alignItems: "center,
    width: "100%",
    marginTop: 16,
  },
  label: {
    color: "#9FB3C8",
    fontSize: 13,
  },
  value: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "500",
    marginTop: 4,
  },
  linkRow: {
    flexDirection: "row",
    gap: 10,
    // marginTop: 8,
  },
  link: {
    color: "#4DA6FF",
    fontSize: 13,
    textDecorationLine: "underline",
  },
  locationBox: {
    backgroundColor: "#0A3356",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 10,
    padding: 10,
    marginTop: 16,
  },
  locationText: {
    color: "#E0EAF3",
    flex: 1,
    fontSize: 13,
    flexShrink: 1, // ✅ VERY IMPORTANT
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
    backgroundColor: "rgba(51,185,120,0.15)",
  },
  statusText: {
    color: "#33B978",
    fontWeight: "600",
    fontSize: 13,
    textTransform: "capitalize",
  },
  updateBtn: {
    backgroundColor: "linear-gradient(90deg, #1E90FF, #00BFFF)",
    backgroundColor: "#0078D7",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  updateBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
    paddingTop: 16,
  },
  footerBtn: {
    flexDirection: "row",
    alignItems: "center", // ✅ vertical center
    justifyContent: "center", // ✅ horizontal center
    backgroundColor: "#0E6AAD",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  footerBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  enrouteNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 10,
    borderRadius: 8,
    marginTop: 16,
  },
  noteIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  noteText: {
    color: "rgba(214, 234, 248, 0.95)",
    fontSize: 13,
    lineHeight: 18,
    flex: 1,
  },
});
