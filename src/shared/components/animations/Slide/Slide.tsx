import { useEffect, useState } from "react";
import { Animated } from "react-native";
import { Colors } from "@/shared/theme/colors";

export type PropsType={
    children?:any,
    slidIn:boolean,
    duration:number
}

const Slide=(props:PropsType)=>{

    const [Anim] = useState(new Animated.Value(0));

    useEffect(()=>{
        if(props.slidIn){
          slidIn();
        }else{
          slidOut();
        }
    },[props.slidIn])


  const slidIn = () => {

    Animated.timing(Anim, {
      toValue: 0,
      duration: props.duration,
      useNativeDriver: true, 
    }).start();
  };

  const slidOut=()=>{
      Animated.timing(Anim, {
        toValue:-150,
        duration:props.duration,
        useNativeDriver: true, 
      }).start();
    
  }
  
  return (
    <Animated.View style={[{position:"absolute",backgroundColor:Colors.white,zIndex:200},{  transform: [{translateY: Anim}] }]}>
    { props.children}
  </Animated.View>
  )
}

export default Slide;