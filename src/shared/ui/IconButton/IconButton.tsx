import { TouchableOpacity } from "react-native";

export type PropsType = {
    onPress?:any,
    name?:any,
    style?:object,
    disabled?:boolean
    }
export default function IconButton ({onPress,name,style,disabled}:PropsType){

    return (
    <TouchableOpacity disabled={disabled} style={style} onPress={onPress}>
       {name}
    </TouchableOpacity>
    )
}
