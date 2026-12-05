import React from 'react';
import { View } from 'react-native';
import styles from '@/shared/ui/Card/Card.styles';
type PropsType = {
    children?:any,
    style?:Object
} 

const Card = (props:PropsType) => {

  return <View style={[styles.card, props.style]}>{props.children}</View>;
};


export default Card;