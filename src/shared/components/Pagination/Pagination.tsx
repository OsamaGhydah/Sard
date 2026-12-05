import React, { Animated } from 'react-native';
import { createStyles } from '@/shared/components/Pagination/Pagination.styles';
import { CustomRowView } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { useMemo } from 'react';

export type PropsType = {
    data: any,
    index: any,
    color?: any,
    containerSyle?: any,

}
export default function Pagination({ data, index, color, containerSyle }: PropsType) {
    
  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);



    return (
        <CustomRowView style={[styles.container,containerSyle]}>
            {data?.map((e: any, i: number) => {
                return <Animated.View
                    key={i.toString()}
                    style={
                        [styles.dot, color && { borderColor: color },
                        i === index && styles.dotActive, i === index && color && {
                            backgroundColor: color,
                        },
                        ]}
                />;
            })
            }
        </CustomRowView>
    );
}

