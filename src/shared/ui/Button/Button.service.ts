


export function increases (currentValue:number,onPress:any,onClick?:any){
    onPress(currentValue*1+1)
    
    if(onClick){
         return onClick(currentValue*1+1)
    }
   
}


export function decreases (currentValue:number,onPress:any,onClick?:any){
    if(currentValue>1){
        
        onPress(currentValue*1-1)

        if(onClick){
            return onClick(currentValue*1-1)
       }
    }
}