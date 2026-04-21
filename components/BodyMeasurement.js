import { useState, useRef, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Animated,
  Dimensions,
  Modal,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import tailwind from "twrnc";
import { LanguageContext } from "../context/LanguageContext";

const { width, height } = Dimensions.get("window");

const BodyMeasurementInput = ({ onSave }) => {
  const [measurements, setMeasurements] = useState([
    {
      id: "A",
      label: "Right Arm",
      labelAr: "محيط الذراع اليمين",
      x: 75,
      y: 25,
      value: "",
    },
    {
      id: "B",
      label: "Left Arm",
      labelAr: "محيط الذراع اليسار",
      x: 25,
      y: 25,
      value: "",
    },
    { id: "C", label: "Chest", labelAr: "محيط الصدر", x: 15, y: 35, value: "" },
    { id: "D", label: "Waist", labelAr: "محيط الخصر", x: 15, y: 45, value: "" },
    { id: "E", label: "Belly", labelAr: "محيط البطن", x: 15, y: 55, value: "" },
    {
      id: "F",
      label: "Hips",
      labelAr: "محيط الورك أو الحوض",
      x: 75,
      y: 65,
      value: "",
    },
    {
      id: "G",
      label: "Left Thigh",
      labelAr: "محيط الفخذ اليمين",
      x: 25,
      y: 75,
      value: "",
    },
    {
      id: "H",
      label: "Right Thigh",
      labelAr: "محيط الفخذ اليمين",
      x: 75,
      y: 75,
      value: "",
    },
  ]);

  const [selectedPoint, setSelectedPoint] = useState(null);
  const [showInputModal, setShowInputModal] = useState(false);
  const [tempValue, setTempValue] = useState("");
  const { language, tr } = useContext(LanguageContext);

  const pulseAnimations = useRef(
    measurements.reduce((acc, point) => {
      acc[point.id] = new Animated.Value(1);
      return acc;
    }, {}),
  ).current;

  const startPulseAnimation = (pointId) => {
    const animation = pulseAnimations[pointId];
    Animated.loop(
      Animated.sequence([
        Animated.timing(animation, {
          toValue: 1.3,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(animation, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  };

  const stopPulseAnimation = (pointId) => {
    pulseAnimations[pointId].stopAnimation();
    pulseAnimations[pointId].setValue(1);
  };

  const handlePointPress = (point) => {
    setSelectedPoint(point.id);
    setTempValue(point.value);
    setShowInputModal(true);
    startPulseAnimation(point.id);
  };

  const handleSaveMeasurement = () => {
    if (selectedPoint && tempValue.trim()) {
      setMeasurements((prev) =>
        prev.map((point) =>
          point.id === selectedPoint
            ? { ...point, value: tempValue.trim() }
            : point,
        ),
      );
      stopPulseAnimation(selectedPoint);
      setShowInputModal(false);
      setSelectedPoint(null);
      setTempValue("");
    }
  };

  const handleCancel = () => {
    if (selectedPoint) {
      stopPulseAnimation(selectedPoint);
    }
    setShowInputModal(false);
    setSelectedPoint(null);
    setTempValue("");
  };

  const getCompletedCount = () => {
    return measurements.filter((m) => m.value.trim() !== "").length;
  };

  const handleSaveAll = () => {
    const completedMeasurements = measurements.filter(
      (m) => m.value.trim() !== "",
    );
    if (completedMeasurements.length === 0) {
      Alert.alert("Error", "Please add at least one measurement");
      return;
    }
    onSave(measurements);
  };

  const selectedMeasurement = measurements.find((m) => m.id === selectedPoint);

  return (
    <View style={tailwind`flex-1`}>
      {/* Progress Header */}
      <View
        style={tailwind`bg-white/10 rounded-xl mx-4 mb-4 p-4 border border-white/20`}
      >
        <View style={tailwind`flex-row justify-between items-center mb-2`}>
          <Text style={tailwind`text-white text-lg font-semibold`}>
            {" "}
            {tr[language]?.body_measurements || "Body Measurements"}{" "}
          </Text>
          <Text style={tailwind`text-blue-200 text-sm`}>
            {getCompletedCount()}/{measurements.length}
          </Text>
        </View>
        <View style={tailwind`bg-white/20 rounded-full h-2`}>
          <View
            style={[
              tailwind`bg-blue-300 rounded-full h-2`,
              {
                width: `${(getCompletedCount() / measurements.length) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      {/* Body Diagram Container */}
      <View style={tailwind`flex-1 items-center justify-center px-4`}>
        <View
          style={[
            tailwind`relative`,
            { width: width * 0.8, height: height * 0.6 },
          ]}
        >
          {/* Body Diagram Image */}
          <Image
            source={require("../assets/images/body-diagram.png")}
            style={tailwind`w-full h-full`}
            resizeMode="contain"
          />

          {/* Measurement Points */}
          {measurements.map((point) => (
            <Animated.View
              key={point.id}
              style={[
                tailwind`absolute`,
                {
                  left: `${point.x}%`,
                  top: `${point.y}%`,
                  transform: [
                    { translateX: -20 },
                    { translateY: -20 },
                    { scale: pulseAnimations[point.id] },
                  ],
                },
              ]}
            >
              <TouchableOpacity
                onPress={() => handlePointPress(point)}
                style={[
                  tailwind`w-10 h-10 rounded-full items-center justify-center border-2`,
                  {
                    backgroundColor: point.value ? "#114567" : "#001A3D",
                    borderColor: point.value ? "#2563EB" : "#114567",
                    shadowColor: point.value ? "#114567" : "#001A3D",
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.8,
                    shadowRadius: 8,
                    elevation: 8,
                  },
                ]}
              >
                {point.value ? (
                  <Text
                    style={tailwind`text-white font-bold text-xs`}
                    numberOfLines={1}
                  >
                    {point.value}
                  </Text>
                ) : (
                  <Text style={tailwind`text-white font-bold text-sm`}>
                    {point.id}
                  </Text>
                )}
              </TouchableOpacity>

              {point.value && (
                <View
                  style={tailwind`absolute -bottom-6 left-1/2 transform -translate-x-1/2`}
                >
                  <Text
                    style={tailwind`text-blue-200 text-xs font-semibold text-center`}
                  >
                    {point.id}
                  </Text>
                </View>
              )}
            </Animated.View>
          ))}
        </View>
      </View>

      {/* Completed Measurements List */}
      {/* {getCompletedCount() > 0 && (
        <View style={tailwind`bg-white/10 rounded-xl mx-4 mb-4 p-4 max-h-32 border border-white/20`}>
          <Text style={tailwind`text-white text-sm font-semibold mb-2`}>{tr[language]?.recorded_measurements}: </Text>
          <View style={tailwind`flex-row flex-wrap`}>
            {measurements
              .filter((m) => m.value.trim() !== "")
              .map((point) => (
                <View
                  key={point.id}
                  style={tailwind`bg-blue-500/20 rounded-lg px-3 py-1 mr-2 mb-2 border border-blue-400/30`}
                >
                  <Text style={tailwind`text-blue-200 text-xs`}>
                    {point.id}: {point.value} cm
                  </Text>
                </View>
              ))}
          </View>
        </View>
      )} */}

      {/* Save Button */}
      <View style={tailwind`px-4 pb-4`}>
        <TouchableOpacity
          onPress={handleSaveAll}
          disabled={getCompletedCount() === 0}
          style={[
            tailwind`rounded-xl py-4 items-center border`,
            getCompletedCount() > 0
              ? [tailwind`border-blue-400/50`, { backgroundColor: "#114567" }]
              : tailwind`bg-gray-600 border-gray-500`,
          ]}
        >
          <Text style={tailwind`text-white text-lg font-semibold`}>
            {tr[language]?.save_measurements || "Save Measurements"} (
            {getCompletedCount()})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Input Modal */}
      <Modal
        visible={showInputModal}
        transparent
        animationType="slide"
        onRequestClose={handleCancel}
      >
        <View style={tailwind`flex-1 bg-black/50 justify-end`}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={tailwind`flex-shrink-0`}
          >
            <LinearGradient
              colors={["#114567", "#001A3D"]}
              style={tailwind`rounded-t-3xl p-6 border-t border-white/20`}
            >
              <View style={tailwind`items-center mb-4`}>
                <View
                  style={tailwind`w-12 h-1 bg-white/30 rounded-full mb-4`}
                />
                {language === "en" && (
                  <Text style={tailwind`text-white text-xl font-bold`}>
                    {selectedMeasurement?.label}
                  </Text>
                )}
                {language === "ar" && (
                  <Text style={tailwind`text-blue-200 text-sm mt-1`}>
                    {selectedMeasurement?.labelAr}
                  </Text>
                )}
              </View>

              <View
                style={tailwind`bg-white/10 rounded-xl p-4 mb-6 border border-white/20`}
              >
                <Text style={tailwind`text-white text-sm mb-2`}>
                  {tr[language]?.enter_measurement}:{" "}
                </Text>
                <TextInput
                  value={tempValue}
                  onChangeText={setTempValue}
                  // placeholder="e.g., 85"
                  placeholder={tr[language]?.tt}
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  style={tailwind`bg-white rounded-lg px-4 py-3 text-lg font-semibold`}
                  autoFocus
                />
              </View>

              <View style={tailwind`flex-row gap-3`}>
                <TouchableOpacity
                  onPress={handleCancel}
                  style={tailwind`flex-1 bg-white/20 rounded-xl py-3 items-center border border-white/30`}
                >
                  <Text style={tailwind`text-white text-lg font-semibold`}>
                    {tr[language].cancel}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSaveMeasurement}
                  style={tailwind`flex-1 bg-white rounded-xl py-3 items-center`}
                >
                  <Text
                    style={[
                      tailwind`text-lg font-semibold`,
                      { color: "#114567" },
                    ]}
                  >
                    {tr[language].save}
                  </Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
};

export default BodyMeasurementInput;
