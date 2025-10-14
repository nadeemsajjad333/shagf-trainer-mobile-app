import { StyleSheet, Text, View, TouchableOpacity, Linking, Alert, Pressable } from 'react-native'
import React, { useContext, useState } from 'react'
import tailwind from 'twrnc'
import { Feather } from '@expo/vector-icons';
import moment from 'moment';
import UpdateStatusModal from '../modals/UpdateStatusModal';
import Modal from 'react-native-modal';
import ParqModal from '../modals/ParqModal';
import GoalsModal from '../modals/GoalsModal';
import { LanguageContext } from '../context/LanguageContext';
import { useNavigation } from '@react-navigation/native';

const SessionCard = ({ sessionData, sessionStatus, setSessionStatus, }) => {
  const { language, translations,tr } = useContext(LanguageContext);
  const nav = useNavigation();
  
  const [isModalVisible, setModalVisible] = useState(false);
  const [isModalVisible2, setModalVisible2] = useState(false);
  const [isModalVisible3, setModalVisible3] = useState(false);
  const [showCallButton, setShowCallButton] = useState(false);

  const sessionDateTime = sessionData?.date + 'T' + sessionData?.time;

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  const toggleModal2 = () => {
    setModalVisible2(!isModalVisible2);
  };

  const toggleModal3 = () => {
    setModalVisible3(!isModalVisible3);
  };
  

  const openGoogleMaps = () => {
    const latitude = sessionData?.user_address?.latitude; // Using optional chaining
    const longitude = sessionData?.user_address?.longitude; // Using optional chaining
    if (latitude && longitude) {
      const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
      Linking.openURL(url).catch(err => console.error("Couldn't load page", err));
    } else {
      console.error("Latitude or longitude is missing");
    }
  };

  const handleCall = () => {
    const differenceInHours = calculateTimeDifference(sessionDateTime);

    if (differenceInHours <= sessionData.limit) {
      const phoneNumberWithoutSpaces = sessionData?.order?.mobile?.replace(/\s/g, ''); // Using optional chaining
      if (phoneNumberWithoutSpaces) {
        const phoneUrl = `tel:${phoneNumberWithoutSpaces}`;
        Linking.openURL(phoneUrl);
      } else {
        console.error("Phone number is missing");
      }
    } else {
      Alert.alert(
        translations[language]?.page31?.translations?.alert3 || 'Error',
        translations[language]?.page32?.translations?.error5 || 'You can contact customer within 24 hours of session.',
        [{
          text: translations[language]?.page31?.translations?.alert1 || 'Ok',
        },
        ]
      );
    }
  };

  const handleChat = () => {
    const differenceInHours = calculateTimeDifference(sessionDateTime);
    const whatsappMessage = 'Session Name :' + sessionData?.order?.orderitems[0]?.product?.title + ' \n'
      + 'Customer Name: ' + sessionData?.order?.name + ' \n'
      + 'Date: ' + sessionData.date + ' \n'
      + 'Time: ' + moment(sessionData.time, 'HH:mm:ss').format('hh:mm A') + ' \n';
    const whatsappMessageUri = encodeURIComponent(whatsappMessage);

    if (differenceInHours <= sessionData.limit) {
      const phoneNumberWithoutSpaces = sessionData?.order?.mobile?.replace(/\s/g, ''); // Using optional chaining
      if (phoneNumberWithoutSpaces) {
        const phoneUrl = `https://wa.me/${phoneNumberWithoutSpaces}?text=` + whatsappMessageUri;
        Linking.openURL(phoneUrl).catch(err => console.error("Couldn't load page", err));
      } else {
        console.error("Phone number is missing");
      }
    } else {
      Alert.alert(
        translations[language]?.page31?.translations?.alert3 || 'Error',
        translations[language]?.page32?.translations?.error5 || 'You can contact customer within 24 hours of session.',
        [{
          text: translations[language]?.page31?.translations?.alert1 || 'Ok',
        },
        ]
      );
    }
  };

  
  const calculateTimeDifference = (sessionDateTime) => {
    const sessionDate = moment(sessionDateTime);
    const currentTime = moment();
    const differenceInHours = sessionDate.diff(currentTime, 'hours');
    return differenceInHours;
  };

  return (
    <View style={[tailwind`m-5 p-5 rounded-md`, { backgroundColor: '#041F37' }]}>
    <View style={[tailwind`flex-row justify-between`, ]}>

     {sessionData && sessionData?.order?.orderitems[0]?.product?.title && ( // Check if sessionData is not null and product title is available
        <Text style={tailwind`text-l text-white`}>{language === 'ar' ? sessionData?.order?.orderitems[0]?.product.title_ar : sessionData?.order?.orderitems[0]?.product.title}</Text>
        )}
        { sessionData?.order?.package_id=== 384 &&
        <TouchableOpacity style={tailwind`text-l text-white px-4 py-2 rounded-md bg-[#114567]`} onPress={()=> nav.navigate('RecordFitness', {id:sessionData?.order.user_id})}>
          <Text style={tailwind`text-l text-white`}>{tr[language].btn}</Text>
        </TouchableOpacity>
        }

      </View>

      <View style={tailwind`flex-row justify-between`}>
        <View>
        <Text style={[tailwind`text-white mt-5`, styles.label]}>{translations[language]?.page32?.translations?.label3 || 'Customer Name'}</Text>
          {sessionData && sessionData?.order?.name && ( // Check if sessionData is not null and name is available
            <Text style={[tailwind`text-white mt-1 text-l font-bold`, { alignSelf: language === 'ar' ? 'flex-start' : 'flex-start' }]}>{sessionData?.order?.name}</Text>
            )}
          <View style={tailwind`flex-row justify-between`}>
          <TouchableOpacity
              onPress={toggleModal2}
            >
              <Text style={[tailwind`text-white m-1`, styles.link]}>{translations[language]?.page32?.translations?.link2 || 'PARQ'}</Text>
            </TouchableOpacity>
            <Modal
              isVisible={isModalVisible2}
              onBackdropPress={toggleModal2}
              style={tailwind`m-0 justify-end`}
              animationIn="slideInUp"
              animationOut="slideOutDown"
            ><ParqModal tModal={toggleModal2} parq={sessionData?.order?.parq} /></Modal>


            <TouchableOpacity onPress={toggleModal3}>
               <Text style={[tailwind`text-white m-1`, styles.link]}>{translations[language]?.page32?.translations?.link3 || 'Goals'}</Text>
            </TouchableOpacity>
            <Modal
              isVisible={isModalVisible3}
              onBackdropPress={toggleModal3}
              style={tailwind`m-0 justify-end`}
              animationIn="slideInUp"
              animationOut="slideOutDown"
            ><GoalsModal tModal={toggleModal3} goals={sessionData?.order?.user?.user_goals} custom_goal={sessionData?.order?.user?.userprofile?.custom_goal} /></Modal>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[tailwind`text-white mt-5`, styles.label]}>{translations[language]?.page32?.translations?.label2 || 'Gender'}</Text>
          {sessionData && sessionData?.order?.user?.userprofile?.gender && ( // Check if sessionData is not null and gender is available
            <Text style={tailwind`text-white mt-1 text-l font-bold capitalize`}>{sessionData?.order?.user?.userprofile?.gender}</Text>
          )}
        </View>
      </View>

      <View style={tailwind`flex-row justify-between`}>
      <View>
          <Text style={[tailwind`text-white mt-5`, styles.label]}>{translations[language]?.page32?.translations?.label5 || 'Date'}</Text>
          {sessionData && sessionData.date && ( // Check if sessionData is not null and date is available
            <Text style={tailwind`text-white mt-1 text-l font-bold`}>{sessionData.date}</Text>
          )}
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[tailwind`text-white mt-5`, styles.label]}>{translations[language]?.page32?.translations?.label4 || 'Time'}</Text>
          {sessionData && sessionData.time && ( // Check if sessionData is not null and time is available
            <Text style={tailwind`text-white mt-1 text-l font-bold`}>{moment(sessionData.time, 'HH:mm:ss').format('hh:mm A')}</Text>
          )}
        </View>
      </View>

      <TouchableOpacity onPress={openGoogleMaps}>
        <View style={[tailwind`flex-row justify-between p-2 rounded-md mt-5`, styles.card]}>
          <Feather name="map" size={15} color="#D2D2D2" style={[tailwind`p-2 rounded-md`]} />
          {sessionData && sessionData.user_address?.address && ( // Check if sessionData is not null and address is available
            <Text style={[tailwind`text-white flex-wrap`, styles.label]}>{sessionData.user_address.address}</Text>
          )}

          <Feather name="compass" size={15} color="#D2D2D2" style={[tailwind`p-2 rounded-md`]} />

        </View>
      </TouchableOpacity>

      <View style={tailwind`flex-row justify-between items-center mt-5`}>
      <Text style={[tailwind`text-white capitalize`, styles.status]}>{sessionStatus}</Text>
      <View style={{ alignSelf: 'flex-end' }}>
          <TouchableOpacity
            style={tailwind`px-2 py-2 rounded-md border-2 border-white`}
            onPress={toggleModal}
          >
             <Text style={tailwind`text-white text-center`}>{translations[language]?.page32?.translations?.button1 || 'Update Status'}</Text>
          </TouchableOpacity>
        </View>
        <Modal
          isVisible={isModalVisible}
          onBackdropPress={toggleModal}
          style={tailwind`m-0 justify-end`}
          animationIn="slideInUp"
          animationOut="slideOutDown"
        ><UpdateStatusModal
            sessionId={sessionData?.id}
            setSessionStatus={setSessionStatus}
            tModal={toggleModal}
            sessionData={sessionData}
            sessionStatus={sessionStatus}
          />
        </Modal>

      </View>

       <View style={tailwind`flex-row justify-between items-center mt-5 p-5 border-t border-black`}>
        <TouchableOpacity onPress={handleChat} style={[tailwind`border-black border-1 rounded-md w-16 p-2 pl-2`, styles.card]}>
          <Text style={tailwind`text-white font-bold text-center`}>{translations[language]?.page32?.translations?.button3 || 'Chat'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleCall} style={[tailwind`border-black border-1 rounded-md w-16 p-2 pl-2`, styles.card]}>
          <Text style={tailwind`text-white font-bold text-center`}>{translations[language]?.page32?.translations?.button2 || 'Call'}</Text>
        </TouchableOpacity>
      </View>

    </View>
  )
}

export default SessionCard

const styles = StyleSheet.create({
  link: {
    color: '#359EFF',
    textDecorationLine: 'underline',
  },
  label: {
    color: '#B3B3B3',
    flexShrink: 1,
    maxWidth: '100%',
  },
  card: {
    backgroundColor: '#0A3356'
  },
  status: {
    color: 'rgba(51, 185, 120, 0.65)'
  }
})
