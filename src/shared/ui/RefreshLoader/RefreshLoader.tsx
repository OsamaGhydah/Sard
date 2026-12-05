import { View, ActivityIndicator } from 'react-native'
import React, { useCallback } from 'react'
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions'
import Style from '@/shared/ui/RefreshLoader/RefreshLoader.styles';
import { Colors } from '@/shared/theme/colors';
type Props = {
  loading: boolean,
  color?: string
}

const RefreshLoader = (props: Props) => {


  const renderRefreshLoaderCB = useCallback(() => {
    if (props.loading) {
      return (<View
        style={Style.container}>
        <ActivityIndicator
          size={heightPercentage(4) + widthPercentage(4)}
          color={props.color|| Colors.primary}
        />
      </View>)
    } else {
      return <></>
    }
  }, [props.loading])


  return (
    <>
      {renderRefreshLoaderCB()}
    </>
  )
}

export default RefreshLoader