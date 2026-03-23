import React , {useEffect} from "react";
import { StyleSheet, Text, View ,Image} from "react-native";
import { colors } from "@/constants/theme"; // ✅ Import colors
import { useRouter } from "expo-router";

const index = () => {
    const router = useRouter();
    useEffect(()=>{
        setTimeout(() => {
            router.push('/auth/welcome');
        }, 2000);
    },[])
  return (
    <View style={styles.container}>
      <Image
         style={styles.logo}
         resizeMode="contain"
         source={require('../assets/images/logo.png')}
         />
    </View>
  );
};

export default index;

const styles = StyleSheet.create({
    container:{
        flex:1,
        justifyContent:"center",
        alignItems:'center',
        backgroundColor: colors.neutral900,
    },
    logo :{
        height : "20%",
        aspectRatio :1,
    }
});


export const options = {
  title: '', // removes "index"
  headerShown: false, // completely hides the header
};